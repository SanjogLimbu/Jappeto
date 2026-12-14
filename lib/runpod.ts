const baseUrl = `https://api.runpod.ai/v2/${process.env.RUNPOD_ENDPOINT_ID}`

const headers = {
    Authorization: `Bearer ${process.env.RUNPOD_API_KEY}`,
    "Content-Type": "application/json"
}

//

type OutputFile = {
    key: string
}

export type RunpodJob = {
    id: string
    status: string
    error?: unknown
    output?: {
        glb_files?: OutputFile[]
        fbx_files?: OutputFile[]
    }
}

//

export async function submitGeneration(prompt: string, characterKey: string, loop: boolean, inPlace: boolean, fps: number, style: string): Promise<RunpodJob> {
    const response = await fetch(`${baseUrl}/run`, {
        method: "POST",
        headers,
        body: JSON.stringify({
            // null leaves the style open so the model picks one
            input: { prompt, character_key: characterKey, loop, in_place: inPlace, fps, style: style === "auto" ? null : style }
        }),
        cache: "no-store"
    })

    if (!response.ok) {
        throw new Error(`RunPod submit failed with ${response.status}`)
    }


    return response.json()
}

export async function getJob(jobId: string): Promise<RunpodJob> {
    const response = await fetch(`${baseUrl}/status/${encodeURIComponent(jobId)}`, {
        headers,
        cache: "no-store"
    })

    if (!response.ok) {
        throw new Error(`RunPod status failed with ${response.status}`)
    }


    return response.json()
}
