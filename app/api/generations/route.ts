import { NextResponse } from "next/server"
import { HeadObjectCommand } from "@aws-sdk/client-s3"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { r2, bucket } from "@/lib/r2"
import { submitGeneration } from "@/lib/runpod"
import { generationSelect, withUrls } from "@/lib/generations"
import { generationSchema } from "@/lib/validation"
import { promptCost, spendCredits } from "@/lib/credits"

//

const maxCharacterBytes = 50 * 1024 * 1024

//

export async function GET() {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const generations = await db.generation.findMany({
        where: { userId },
        select: generationSelect,
        orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(await Promise.all(generations.map(withUrls)))
}

export async function POST(request: Request) {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const parsed = generationSchema.safeParse(await request.json().catch(() => null))

    if (!parsed.success) {
        return NextResponse.json({ error: "Enter a prompt of up to 1000 characters." }, { status: 400 })
    }


    const { prompt, characterId, loop, inPlace, fps, style } = parsed.data

    const character = await db.character.findFirst({
        where: { id: characterId, userId }
    })

    if (!character) {
        return NextResponse.json({ error: "Character not found." }, { status: 404 })
    }


    const size = await r2
        .send(new HeadObjectCommand({ Bucket: bucket, Key: character.fileKey }))
        .then((object) => object.ContentLength ?? 0)
        .catch(() => 0)

    if (size === 0) {
        return NextResponse.json({ error: "This rig's file is missing. Upload it again." }, { status: 400 })
    }


    if (size > maxCharacterBytes) {
        return NextResponse.json({ error: "Rigs must be 50 MB or smaller." }, { status: 400 })
    }


    const generation = await db.$transaction(async (tx) => {
        if (!(await spendCredits(tx, userId, promptCost))) {
            return null
        }


        return tx.generation.create({
            data: { prompt, characterId, userId }
        })
    })

    if (!generation) {
        return NextResponse.json({ error: `Each prompt costs ${promptCost} credits.` }, { status: 402 })
    }


    try {
        const job = await submitGeneration(prompt, character.fileKey, loop, inPlace, fps, style)

        const updated = await db.generation.update({
            where: { id: generation.id },
            data: { runpodJobId: job.id, status: job.status ?? "IN_QUEUE" },
            select: generationSelect
        })

        return NextResponse.json(await withUrls(updated), { status: 201 })
    }
    catch {
        // The job never started, so the prompt is refunded.
        await db.$transaction([
            db.generation.update({
                where: { id: generation.id },
                data: { status: "FAILED", error: "Job submission failed" }
            }),
            db.user.update({
                where: { id: userId },
                data: { credits: { increment: promptCost } }
            })
        ])

        return NextResponse.json({ error: "Couldn't start the generation. Try again." }, { status: 502 })
    }
}
