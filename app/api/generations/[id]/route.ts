import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { getJob } from "@/lib/runpod"
import { isFinished } from "@/lib/status"
import { generationSelect, withUrls } from "@/lib/generations"

//

// RunPod sends handler exceptions as a JSON string with the traceback included.
function errorMessage(error: unknown) {
    try {
        return JSON.parse(String(error)).error_message ?? String(error)
    }
    catch {
        return String(error)
    }
}

//

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const { id } = await params

    const generation = await db.generation.findFirst({
        where: { id, userId },
        select: { ...generationSelect, runpodJobId: true }
    })

    if (!generation) {
        return NextResponse.json({ error: "Generation not found" }, { status: 404 })
    }


    const { runpodJobId, ...row } = generation

    if (!runpodJobId || isFinished(row.status)) {
        return NextResponse.json(await withUrls(row))
    }


    try {
        const job = await getJob(runpodJobId)

        const updated = await db.generation.update({
            where: { id },
            data: {
                status: job.status,
                glbKey: job.output?.glb_files?.[0]?.key,
                fbxKey: job.output?.fbx_files?.[0]?.key,
                error: job.error ? errorMessage(job.error) : undefined
            },
            select: generationSelect
        })

        return NextResponse.json(await withUrls(updated))
    }
    catch {
        return NextResponse.json({ error: "Unable to retrieve status" }, { status: 502 })
    }
}
