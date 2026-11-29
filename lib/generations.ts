import type { Prisma } from "@prisma/client"
import { downloadUrl } from "@/lib/r2"

//

export const generationSelect = {
    id: true,
    prompt: true,
    status: true,
    error: true,
    glbKey: true,
    fbxKey: true,
    createdAt: true,
    character: { select: { id: true, name: true } }
} satisfies Prisma.GenerationSelect

type Row = Prisma.GenerationGetPayload<{ select: typeof generationSelect }>

//

// Swaps storage keys for short-lived download links.
export async function withUrls({ glbKey, fbxKey, ...generation }: Row) {
    return {
        ...generation,
        glbUrl: await downloadUrl(glbKey),
        fbxUrl: await downloadUrl(fbxKey)
    }
}
