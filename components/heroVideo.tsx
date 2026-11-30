"use client"

import { useEffect, useRef } from "react"

//

export const heroPoster = "/media/hero-run-poster.jpg"

//

type Props = {
    className?: string
    onTime?: (progress: number) => void
    // False holds the first frame, e.g. while a mock generation is still running
    playing?: boolean
}

// A looping render of the mannequin running.
export default function HeroVideo({ className, onTime, playing = true }: Props) {
    const video = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        const element = video.current

        if (!element) {
            return
        }


        if (playing) {
            element.currentTime = 0
            element.play().catch(() => {})
        }
        else {
            element.pause()
            element.currentTime = 0
        }
    }, [playing])

    useEffect(() => {
        const element = video.current

        if (!element || !onTime) {
            return
        }


        let frame = 0
        const tick = () => {
            onTime(element.duration ? element.currentTime / element.duration : 0)
            frame = requestAnimationFrame(tick)
        }

        frame = requestAnimationFrame(tick)

        return () => cancelAnimationFrame(frame)
    }, [onTime])

    return (
        <video ref={video} className={className} poster={heroPoster} autoPlay={playing} muted loop playsInline preload="auto" aria-hidden="true">
            <source src="/media/hero-run.webm" type="video/webm" />
            <source src="/media/hero-run.mp4" type="video/mp4" />
        </video>
    )
}
