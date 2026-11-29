import { NextResponse } from "next/server"
import { randomUUID } from "crypto"
import { PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { r2, bucket } from "@/lib/r2"
import { uploadSchema } from "@/lib/validation"
import { spendCredits, uploadCost } from "@/lib/credits"

//

export async function POST(request: Request) {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const parsed = uploadSchema.safeParse(await request.json().catch(() => null))

    if (!parsed.success) {
        return NextResponse.json({ error: "Only FBX and GLB files are supported." }, { status: 400 })
    }


    const { filename } = parsed.data
    const extension = filename.split(".").pop()!.toLowerCase()
    const fileKey = `characters/${userId}/${randomUUID()}.${extension}`

    const uploadUrl = await getSignedUrl(
        r2,
        new PutObjectCommand({ Bucket: bucket, Key: fileKey }),
        { expiresIn: 600 }
    )

    const character = await db.$transaction(async (tx) => {
        if (!(await spendCredits(tx, userId, uploadCost))) {
            return null
        }


        return tx.character.create({
            data: { name: filename, fileKey, userId },
            select: { id: true, name: true, createdAt: true }
        })
    })

    if (!character) {
        return NextResponse.json({ error: `Uploading a rig costs ${uploadCost} credits.` }, { status: 402 })
    }


    return NextResponse.json({ uploadUrl, character })
}
