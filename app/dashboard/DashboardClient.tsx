"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Download, Film, PersonStanding, Sparkles } from "lucide-react"
import { isFinished } from "@/lib/status"
import { promptCost, uploadCost } from "@/lib/credits"
import { useCredits } from "@/components/credits"

//

// three.js is large, so it only loads once there's something to replay.
const ReplayViewer = dynamic(() => import("@/components/replayViewer"), { ssr: false })

type Rig = {
    id: string
    name: string
    createdAt: string
}

type Generation = {
    id: string
    prompt: string
    status: string
    error: string | null
    createdAt: string
    character: { id: string, name: string }
    glbUrl: string | null
    fbxUrl: string | null
}

//

const rigFormats = [".fbx", ".glb"]
const maxRigBytes = 50 * 1024 * 1024
const pollInterval = 4000

const statusLabels: Record<string, string> = {
    PENDING: "Queued",
    IN_QUEUE: "Queued",
    IN_PROGRESS: "Generating",
    COMPLETED: "Ready",
    FAILED: "Failed",
    CANCELLED: "Cancelled",
    TIMED_OUT: "Timed out"
}

// On phones only one view shows at a time; the bottom bar switches between them.
// The animation list sits under the replay in the same view.
const views = [
    { id: "rigs", label: "Rigs", icon: PersonStanding },
    { id: "create", label: "Create", icon: Sparkles },
    { id: "replay", label: "Replay", icon: Film }
] as const

type View = (typeof views)[number]["id"]

//

async function request<T>(url: string, init?: RequestInit): Promise<T> {
    const response = await fetch(url, init)
    const body = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(body?.error ?? "Something went wrong.")
    }


    return body
}

function post<T>(url: string, data: unknown) {
    return request<T>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
}

function formatDate(value: string) {
    return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
}

//

export default function DashboardClient() {
    const [credits, setCredits] = useCredits()
    const [loaded, setLoaded] = useState(false)
    const [loadError, setLoadError] = useState("")

    const [rigs, setRigs] = useState<Rig[]>([])
    const [selectedRigId, setSelectedRigId] = useState("")
    const [dragging, setDragging] = useState(false)
    const [uploading, setUploading] = useState("")
    const [uploadError, setUploadError] = useState("")

    const [prompt, setPrompt] = useState("")
    const [loop, setLoop] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState("")

    const [generations, setGenerations] = useState<Generation[]>([])
    const [selectedGenerationId, setSelectedGenerationId] = useState("")

    const [view, setView] = useState<View>("create")

    const selectedRig = rigs.find((rig) => rig.id === selectedRigId)
    const selectedGeneration = generations.find((generation) => generation.id === selectedGenerationId)
    const canGenerate = selectedRig !== undefined && prompt.trim().length > 0 && !submitting && credits >= promptCost
    const canUpload = !uploading && credits >= uploadCost

    // Joined into a string so the polling effect only restarts when the set changes.
    const pendingIds = generations
        .filter((generation) => !isFinished(generation.status))
        .map((generation) => generation.id)
        .join(",")

    useEffect(() => {
        Promise.all([request<Rig[]>("/api/characters"), request<Generation[]>("/api/generations")])
            .then(([rigs, generations]) => {
                setRigs(rigs)
                setGenerations(generations)
                setSelectedRigId(rigs[0]?.id ?? "")
                setSelectedGenerationId(generations.find((generation) => generation.glbUrl)?.id ?? "")

                if (rigs.length === 0) {
                    setView("rigs")
                }
            })
            .catch((error) => setLoadError(error.message))
            .finally(() => setLoaded(true))
    }, [])

    useEffect(() => {
        if (!pendingIds) {
            return
        }


        const timer = setInterval(async () => {
            const updates = await Promise.all(
                pendingIds.split(",").map((id) => request<Generation>(`/api/generations/${id}`).catch(() => null))
            )

            setGenerations((current) => current.map((generation) => updates.find((update) => update?.id === generation.id) ?? generation))
        }, pollInterval)

        return () => clearInterval(timer)
    }, [pendingIds])

    async function addRigs(files: File[]) {
        setUploadError("")

        for (const file of files) {
            if (!rigFormats.some((format) => file.name.toLowerCase().endsWith(format))) {
                setUploadError("Only FBX and GLB files are supported.")
                continue
            }


            if (file.size > maxRigBytes) {
                setUploadError(`${file.name} is larger than 50 MB.`)
                continue
            }


            setUploading(file.name)

            try {
                const { uploadUrl, character } = await post<{ uploadUrl: string, character: Rig }>(
                    "/api/characters/upload",
                    { filename: file.name }
                )

                setCredits((current) => current - uploadCost)

                const stored = await fetch(uploadUrl, { method: "PUT", body: file }).then((response) => response.ok).catch(() => false)

                if (!stored) {
                    // The server refunds rigs whose file never arrived.
                    await request(`/api/characters/${character.id}`, { method: "DELETE" })
                        .then(() => setCredits((current) => current + uploadCost))
                        .catch(() => {})
                    throw new Error(`Couldn't upload ${file.name}.`)
                }


                setRigs((current) => [character, ...current])
                setSelectedRigId(character.id)
            }
            catch (error) {
                setUploadError(error instanceof Error ? error.message : "Upload failed.")
            }
        }


        setUploading("")
    }


    function uploadRigs(event: React.ChangeEvent<HTMLInputElement>) {
        addRigs(Array.from(event.target.files ?? []))
        event.target.value = ""
    }


    function dropRigs(event: React.DragEvent<HTMLLabelElement>) {
        event.preventDefault()
        setDragging(false)

        if (canUpload) {
            addRigs(Array.from(event.dataTransfer.files))
        }
    }


    async function removeRig(rig: Rig) {
        const count = generations.filter((generation) => generation.character.id === rig.id).length

        if (count > 0 && !window.confirm(`Removing ${rig.name} also deletes its ${count} animation${count === 1 ? "" : "s"}.`)) {
            return
        }


        try {
            await request(`/api/characters/${rig.id}`, { method: "DELETE" })
        }
        catch (error) {
            setUploadError(error instanceof Error ? error.message : "Couldn't remove the rig.")
            return
        }


        setRigs((current) => current.filter((item) => item.id !== rig.id))
        setGenerations((current) => current.filter((generation) => generation.character.id !== rig.id))

        if (selectedRigId === rig.id) {
            setSelectedRigId("")
        }
    }


    async function generate(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (!selectedRig) {
            return
        }


        setSubmitting(true)
        setFormError("")

        try {
            const generation = await post<Generation>("/api/generations", {
                prompt: prompt.trim(),
                characterId: selectedRig.id,
                loop
            })

            setCredits((current) => current - promptCost)
            setGenerations((current) => [generation, ...current])
            setSelectedGenerationId(generation.id)
            setView("replay")
            setPrompt("")
        }
        catch (error) {
            setFormError(error instanceof Error ? error.message : "Couldn't start the generation.")
        }
        finally {
            setSubmitting(false)
        }
    }


    if (!loaded) {
        return <p className="empty">Loading your studio…</p>
    }


    if (loadError) {
        return (
            <p role="alert" className="error">
                {loadError}
            </p>
        )
    }


    const panel = (id: string, activeOn: View, extra = "") => `panel view-${id}${view === activeOn ? " active" : ""}${extra}`

    return (
        <div className="dashboard">
            <section className={panel("rigs", "rigs")}>
                <h2>Rigs</h2>

                <label
                    className={dragging ? "dropzone dragging" : "dropzone"}
                    onDragOver={(event) => {
                        event.preventDefault()
                        setDragging(true)
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={dropRigs}
                >
                    <input type="file" accept={rigFormats.join(",")} multiple onChange={uploadRigs} disabled={!canUpload} />

                    <span>{uploading ? `Uploading ${uploading}…` : "Upload a rig"}</span>

                    <span className="hint">
                        {credits >= uploadCost
                            ? `Drop or choose an FBX or GLB file up to 50 MB · ${uploadCost} credits`
                            : <>You need {uploadCost} credits to upload a rig. <a href="/credits">Buy credits</a></>}
                    </span>
                </label>

                {uploadError && (
                    <p role="alert" className="error upload-error">
                        {uploadError}
                    </p>
                )}

                {rigs.length === 0 ? (
                    <p className="empty">No rigs uploaded yet.</p>
                ) : (
                    <ul className="rig-list">
                        {rigs.map((rig) => (
                            <li key={rig.id} className={rig.id === selectedRigId ? "selected" : ""}>
                                <button
                                    type="button"
                                    className="rig-button"
                                    onClick={() => {
                                        setSelectedRigId(rig.id)
                                        setView("create")
                                    }}
                                    aria-pressed={rig.id === selectedRigId}
                                >
                                    <span className="rig-name">{rig.name}</span>

                                    <span className="hint">{formatDate(rig.createdAt)}</span>
                                </button>

                                <button
                                    type="button"
                                    className="remove"
                                    onClick={() => removeRig(rig)}
                                    aria-label={`Remove ${rig.name}`}
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className={panel("replay", "replay")}>
                <h2>Replay</h2>

                {!selectedGeneration ? (
                    <div className="viewer-stage">
                        <p className="viewer-message">Select a finished animation to replay it.</p>
                    </div>
                ) : (
                    <div className="replay">
                        {selectedGeneration.glbUrl ? (
                            <ReplayViewer key={selectedGeneration.id} url={selectedGeneration.glbUrl} />
                        ) : (
                            <div className="viewer-stage">
                                <p className={isFinished(selectedGeneration.status) ? "viewer-message error" : "viewer-message"}>
                                    {isFinished(selectedGeneration.status)
                                        ? selectedGeneration.error ?? "This generation didn't produce a preview."
                                        : `${statusLabels[selectedGeneration.status] ?? selectedGeneration.status}…`}
                                </p>
                            </div>
                        )}

                        <div className="replay-footer">
                            <div>
                                <p>{selectedGeneration.prompt}</p>

                                <span className="hint">{selectedGeneration.character.name}</span>
                            </div>

                            <div className="downloads">
                                {selectedGeneration.glbUrl && (
                                    <a href={selectedGeneration.glbUrl} className="button ghost">
                                        <Download size={15} /> GLB
                                    </a>
                                )}

                                {selectedGeneration.fbxUrl && (
                                    <a href={selectedGeneration.fbxUrl} className="button ghost">
                                        <Download size={15} /> FBX
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <form className={panel("create", "create", " animation-form")} onSubmit={generate}>
                <h2>New animation</h2>

                <div className="field">
                    Rig
                    <p className={selectedRig ? "rig-value" : "rig-value hint"}>
                        {selectedRig ? selectedRig.name : "Upload or select a rig first."}
                    </p>
                </div>

                <label className="field">
                    Prompt
                    <textarea
                        value={prompt}
                        onChange={(event) => setPrompt(event.target.value)}
                        placeholder="A confident walk cycle with relaxed arms"
                        rows={4}
                        maxLength={1000}
                    />
                </label>

                <label className="checkbox">
                    <input type="checkbox" checked={loop} onChange={(event) => setLoop(event.target.checked)} />
                    Seamless loop

                    <span className="hint">For cycles like walks, runs and idles</span>
                </label>

                {formError && (
                    <p role="alert" className="error">
                        {formError}
                    </p>
                )}

                <div className="form-footer">
                    <button className="button" disabled={!canGenerate}>
                        {submitting ? "Starting…" : "Generate"}
                    </button>

                    <span className="hint">
                        {credits >= promptCost
                            ? `${promptCost} credits per prompt. Generation keeps running if you leave this page.`
                            : <>You need {promptCost} credits to generate. <a href="/credits">Buy credits</a></>}
                    </span>
                </div>
            </form>

            <section className={panel("animations", "replay")}>
                <h2>Animations</h2>

                {generations.length === 0 ? (
                    <p className="empty">Your animations will appear here.</p>
                ) : (
                    <ul className="animation-list">
                        {generations.map((generation) => (
                            <li key={generation.id} className={generation.id === selectedGenerationId ? "selected" : ""}>
                                <button
                                    type="button"
                                    className="animation-button"
                                    onClick={() => {
                                        setSelectedGenerationId(generation.id)
                                        setView("replay")
                                        window.scrollTo({ top: 0, behavior: "smooth" })
                                    }}
                                    aria-pressed={generation.id === selectedGenerationId}
                                >
                                    <div>
                                        <p>{generation.prompt}</p>

                                        <span className="hint">
                                            {generation.character.name} · {formatDate(generation.createdAt)}
                                        </span>
                                    </div>

                                    <span className={`status ${generation.status.toLowerCase()}`}>
                                        {statusLabels[generation.status] ?? generation.status}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <nav className="view-nav" aria-label="Studio views">
                {views.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        className={view === id ? "active" : ""}
                        onClick={() => setView(id)}
                        aria-current={view === id ? "page" : undefined}
                    >
                        <Icon size={20} />
                        {label}
                    </button>
                ))}
            </nav>
        </div>
    )
}
