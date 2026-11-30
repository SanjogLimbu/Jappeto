"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Download, Play, Sparkles } from "lucide-react"
import HeroVideo from "@/components/heroVideo"

//

const prompts = [
    "a simple sprint animation",
    "running animation loop",
    "an athletic run on the spot"
]

const typeMs = 45
const holdMs = 3200

//

// A looping mock of the studio: a prompt types itself while the rendered character runs.
export default function StudioPreview() {
    const bar = useRef<HTMLSpanElement>(null)
    const [promptIndex, setPromptIndex] = useState(0)
    const [typed, setTyped] = useState(0)

    const prompt = prompts[promptIndex]
    const ready = typed >= prompt.length

    useEffect(() => {
        const timer = ready
            ? setTimeout(() => {
                setPromptIndex((index) => (index + 1) % prompts.length)
                setTyped(0)
            }, holdMs)
            : setTimeout(() => setTyped((count) => count + 1), typeMs)

        return () => clearTimeout(timer)
    }, [ready, typed])

    // Written straight to the bar: a state update every frame would re-render the whole preview
    const onTime = useCallback((progress: number) => {
        if (bar.current) {
            bar.current.style.width = `${progress * 100}%`
        }
    }, [])

    return (
        <div className="preview" aria-hidden="true">
            <div className="preview-bar">
                <span />
                <span />
                <span />
                <p>Jappeto Studio</p>
            </div>

            <div className="preview-prompt">
                <Sparkles size={16} />

                <p>
                    {prompt.slice(0, typed)}
                    <span className="caret" />
                </p>

                <span className={ready ? "preview-status ready" : "preview-status"}>{ready ? "Ready" : "Generating"}</span>
            </div>

            <div className={ready ? "preview-stage" : "preview-stage pending"}>
                <HeroVideo playing={ready} onTime={onTime} />

                {!ready && <span className="spinner" />}
            </div>

            <div className="preview-timeline">
                <Play size={14} />

                <div className="preview-track">
                    <span ref={bar} style={{ width: 0 }} />
                </div>

                <span className="preview-chip">
                    <Download size={12} /> FBX
                </span>

                <span className="preview-chip">
                    <Download size={12} /> GLB
                </span>
            </div>
        </div>
    )
}
