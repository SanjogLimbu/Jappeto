"use client"

import { useEffect, useRef, useState } from "react"
import { heroPoster } from "@/lib/site"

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
    const [visible, setVisible] = useState(false)

    // Plays (and so downloads) only while on screen; hidden copies like the auth art on phones never load
    useEffect(() => {
        const element = video.current

        if (!element) {
            return
        }


        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))

        observer.observe(element)

        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const element = video.current

        if (!element) {
            return
        }


        if (!playing) {
            element.pause()
            element.currentTime = 0
        }
        else if (visible) {
            element.play().catch(() => {})
        }
        else {
            element.pause()
        }
    }, [playing, visible])

    useEffect(() => {
        const element = video.current

        if (!element || !onTime || !visible) {
            return
        }


        let frame = 0
        const tick = () => {
            onTime(element.duration ? element.currentTime / element.duration : 0)
            frame = requestAnimationFrame(tick)
        }

        frame = requestAnimationFrame(tick)

        return () => cancelAnimationFrame(frame)
    }, [onTime, visible])

    return (
        <video ref={video} className={className} poster={heroPoster} muted loop playsInline preload="none" aria-hidden="true">
            <source src="/media/hero-run.webm" type="video/webm" />
            <source src="/media/hero-run.mp4" type="video/mp4" />
        </video>
    )
}
