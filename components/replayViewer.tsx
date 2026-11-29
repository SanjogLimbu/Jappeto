"use client"

import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Grid, OrbitControls, useAnimations, useGLTF } from "@react-three/drei"
import { Box3, Vector3 } from "three"
import type { AnimationAction, AnimationMixer, Object3D, PerspectiveCamera } from "three"
import { Pause, Play, RotateCcw } from "lucide-react"

//

type Player = {
    action: AnimationAction
    mixer: AnimationMixer
}

type ModelProps = {
    url: string
    onReady: (player: Player | null) => void
    onTick: (time: number) => void
}

type FramingProps = {
    scene: Object3D
    action: AnimationAction | null
    mixer: AnimationMixer
    onHeight: (height: number) => void
}

type OrbitControlsLike = {
    target: Vector3
    update: () => void
}

//

const speeds = [0.25, 0.5, 1, 2]
const viewDirection = new Vector3(3, 2, 4).normalize()

//

class LoadError extends Component<{ children: React.ReactNode }, { failed: boolean }> {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    render() {
        if (this.state.failed) {
            return <p className="viewer-message error">Couldn't load this animation. Refresh the page to get a new link.</p>
        }


        return this.props.children
    }
}

// Frames the posed model and follows its travel, so it stays centred while the grid moves.
function Framing({ scene, action, mixer, onHeight }: FramingProps) {
    const camera = useThree((state) => state.camera) as PerspectiveCamera
    const controls = useThree((state) => state.controls) as unknown as OrbitControlsLike | null
    const track = useRef<Vector3[]>([])
    const followed = useRef(new Vector3())

    useLayoutEffect(() => {
        const samples = action ? 24 : 0
        const duration = action?.getClip().duration ?? 0
        const centers: Vector3[] = []
        const pose = new Box3()
        let floor = Infinity

        scene.position.set(0, 0, 0)
        action?.play()

        // Sample the posed bounds through the clip; the pose box leaves out the travel
        for (let i = 0; i <= samples; i++) {
            if (action) {
                action.time = (duration * i) / samples
                mixer.update(0)
            }

            scene.updateMatrixWorld(true)
            const box = new Box3().setFromObject(scene, true)
            const center = box.getCenter(new Vector3())

            centers.push(center)
            floor = Math.min(floor, box.min.y)
            pose.union(box.translate(new Vector3(centers[0].x - center.x, 0, centers[0].z - center.z)))
        }


        // Start centred over the origin, standing on the grid
        const offset = new Vector3(-centers[0].x, -floor, -centers[0].z)

        scene.position.copy(offset)
        track.current = centers.map((center) => center.add(offset).setY(0))
        followed.current.set(0, 0, 0)
        pose.translate(offset)
        onHeight(pose.max.y - pose.min.y || 1)

        const target = pose.getCenter(new Vector3())
        const radius = pose.getSize(new Vector3()).length() / 2 || 1
        const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.1

        camera.position.copy(target).add(viewDirection.clone().multiplyScalar(distance))
        camera.near = distance / 100
        camera.far = distance * 100
        camera.updateProjectionMatrix()
        controls?.target.copy(target)
        controls?.update()
    }, [scene, action, mixer, onHeight, camera, controls])

    useFrame(() => {
        const centers = track.current

        if (!action || !controls || centers.length < 2) {
            return
        }


        const duration = action.getClip().duration || 1
        const f = ((action.time % duration) / duration) * (centers.length - 1)
        const i = Math.min(Math.floor(f), centers.length - 2)
        const center = centers[i].clone().lerp(centers[i + 1], f - i)
        const delta = center.clone().sub(followed.current)

        followed.current.copy(center)
        camera.position.add(delta)
        controls.target.add(delta)
        controls.update()
    })

    return null
}

function Model({ url, onReady, onTick }: ModelProps) {
    const { scene, animations } = useGLTF(url)
    const { actions, names, mixer } = useAnimations(animations, scene)
    const [height, setHeight] = useState(1)

    const action = actions[names[0]] ?? null

    useEffect(() => {
        if (!action) {
            onReady(null)
            return
        }


        action.reset().play()
        onReady({ action, mixer })

        return () => {
            action.stop()
        }
    }, [action, mixer, onReady])

    useFrame(() => {
        if (action) {
            onTick(action.time)
        }
    })

    return (
        <>
            <Framing scene={scene} action={action} mixer={mixer} onHeight={setHeight} />

            <primitive object={scene} />

            <Grid
                infiniteGrid
                cellSize={height / 8}
                sectionSize={height / 2}
                fadeDistance={height * 12}
                cellColor="#303630"
                sectionColor="#4a544a"
            />
        </>
    )
}

//

export default function ReplayViewer({ url }: { url: string }) {
    const player = useRef<Player | null>(null)
    const slider = useRef<HTMLInputElement>(null)
    const clock = useRef<HTMLSpanElement>(null)

    const [status, setStatus] = useState<"loading" | "ready" | "static">("loading")
    const [duration, setDuration] = useState(0)
    const [playing, setPlaying] = useState(true)
    const [speed, setSpeed] = useState(1)

    const onReady = useCallback((ready: Player | null) => {
        player.current = ready
        setStatus(ready ? "ready" : "static")
        setDuration(ready?.action.getClip().duration ?? 0)
        setPlaying(true)
    }, [])

    // Writes to the DOM directly so playback doesn't re-render React every frame.
    const onTick = useCallback((time: number) => {
        if (slider.current) {
            slider.current.value = String(time)
        }


        if (clock.current) {
            clock.current.textContent = time.toFixed(2)
        }
    }, [])

    useEffect(() => {
        if (player.current) {
            player.current.action.paused = !playing
            player.current.action.timeScale = speed
        }
    }, [playing, speed, status])

    function seek(time: number) {
        if (!player.current) {
            return
        }


        player.current.action.time = time
        player.current.mixer.update(0)
        onTick(time)
    }

    return (
        <div className="viewer">
            <div className="viewer-stage">
                <LoadError>
                    <Canvas camera={{ position: [3, 2, 4], fov: 40 }}>
                        <ambientLight intensity={0.8} />
                        <directionalLight position={[4, 8, 5]} intensity={2} />
                        <directionalLight position={[-6, 3, -4]} intensity={0.6} />

                        <Suspense fallback={null}>
                            <Model url={url} onReady={onReady} onTick={onTick} />
                        </Suspense>

                        <OrbitControls makeDefault />
                    </Canvas>

                    {status === "loading" && <p className="viewer-message">Loading…</p>}
                </LoadError>
            </div>

            {status === "static" && <p className="hint">This file has no animation clip.</p>}

            {status === "ready" && (
                <div className="viewer-controls">
                    <button
                        type="button"
                        className="icon-button"
                        onClick={() => setPlaying(!playing)}
                        aria-label={playing ? "Pause" : "Play"}
                    >
                        {playing ? <Pause size={16} /> : <Play size={16} />}
                    </button>

                    <button type="button" className="icon-button" onClick={() => seek(0)} aria-label="Restart">
                        <RotateCcw size={16} />
                    </button>

                    <input
                        ref={slider}
                        type="range"
                        className="scrubber"
                        min={0}
                        max={duration}
                        step={0.001}
                        defaultValue={0}
                        onChange={(event) => seek(Number(event.target.value))}
                        aria-label="Timeline"
                    />

                    <span className="hint timecode">
                        <span ref={clock}>0.00</span> / {duration.toFixed(2)}s
                    </span>

                    <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-label="Speed">
                        {speeds.map((value) => (
                            <option key={value} value={value}>
                                {value}×
                            </option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    )
}
