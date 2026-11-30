import { NextResponse } from "next/server"
import { DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { r2, bucket, deleteRigCache, downloadUrl } from "@/lib/r2"
import { uploadCost } from "@/lib/credits"

//

// A short-lived link to the uploaded rig, so the replay can show it in its rest pose.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const { id } = await params

    const character = await db.character.findFirst({
        where: { id, userId },
        select: { fileKey: true }
    })

    if (!character) {
        return NextResponse.json({ error: "Character not found" }, { status: 404 })
    }


    return NextResponse.json({ url: await downloadUrl(character.fileKey) })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const { id } = await params

    const character = await db.character.findFirst({
        where: { id, userId }
    })

    if (!character) {
        return NextResponse.json({ error: "Character not found" }, { status: 404 })
    }


    // A rig whose file never reached storage was a failed upload, so its credits come back.
    const uploaded = await r2
        .send(new HeadObjectCommand({ Bucket: bucket, Key: character.fileKey }))
        .then(() => true)
        .catch((error) => error?.name !== "NotFound")

    // Generations reference the character, so they go with it.
    await db.$transaction([
        db.generation.deleteMany({ where: { characterId: id } }),
        db.character.delete({ where: { id } }),
        ...(uploaded ? [] : [db.user.update({ where: { id: userId }, data: { credits: { increment: uploadCost } } })])
    ])

    await r2.send(new DeleteObjectCommand({ Bucket: bucket, Key: character.fileKey })).catch(() => {})
    await deleteRigCache(character.fileKey).catch(() => {})

    return new NextResponse(null, { status: 204 })
}
