import { DeleteObjectsCommand, GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

//

export const bucket = process.env.R2_BUCKET_NAME!

export const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!
    }
})

//

export async function downloadUrl(key: string | null) {
    if (!key) {
        return null
    }


    return getSignedUrl(
        r2,
        new GetObjectCommand({
            Bucket: bucket,
            Key: key,
            ResponseContentDisposition: "attachment"
        }),
        { expiresIn: 3600 }
    )
}

// The GPU worker caches each character's preprocessed rig under this prefix.
export async function deleteRigCache(fileKey: string) {
    const { Contents = [] } = await r2.send(
        new ListObjectsV2Command({ Bucket: bucket, Prefix: `rigs/${fileKey}/` })
    )

    if (Contents.length === 0) {
        return
    }


    await r2.send(
        new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: { Objects: Contents.map(({ Key }) => ({ Key })) }
        })
    )
}
