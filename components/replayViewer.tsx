"use client"

import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Grid, OrbitControls, useAnimations, useFBX, useGLTF } from "@react-three/drei"
import { Box3, Vector3 } from "three"
import type { AnimationAction, AnimationClip, AnimationMixer, Mesh, Object3D, PerspectiveCamera, SkinnedMesh } from "three"
import { Pause, Play, RotateCcw } from "lucide-react"

//

type Player = {
    action: AnimationAction
    mixer: AnimationMixer
}

type ModelProps = {
    url: string
    animate: boolean
    onReady: (player: Player | null) => void
    onTick: (time: number) => void
}

type ModelViewProps = Omit<ModelProps, "url"> & {
    object: Object3D
    animations: AnimationClip[]
}

type FramingProps = {
    scene: Object3D
    action: AnimationAction | null
    mixer: AnimationMixer
    onHeight: (height: number) => void
}

type ReplayViewerProps = {
    url: string
    format?: "glb" | "fbx"
    // Show the rig in its rest pose instead of playing its first clip
    restPose?: boolean
}

type OrbitControlsLike = {
    target: Vector3
    update: () => void
}

//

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

// Fits a fixed camera once to everything the model covers during its clip.
function Framing({ scene, action, mixer, onHeight }: FramingProps) {
    const camera = useThree((state) => state.camera) as PerspectiveCamera
    const controls = useThree((state) => state.controls) as unknown as OrbitControlsLike | null

    useLayoutEffect(() => {
        const samples = action ? 24 : 0
        const duration = action?.getClip().duration ?? 0
        const bounds = new Box3()

        scene.position.set(0, 0, 0)
        action?.play()

        for (let i = 0; i <= samples; i++) {
            if (action) {
                action.time = (duration * i) / samples
                mixer.update(0)
            }

            scene.updateMatrixWorld(true)
            bounds.union(new Box3().setFromObject(scene, true))
        }


        // Centred over the origin, standing on the grid
        const center = bounds.getCenter(new Vector3())
        const offset = new Vector3(-center.x, -bounds.min.y, -center.z)

        scene.position.copy(offset)
        bounds.translate(offset)
        onHeight(bounds.max.y - bounds.min.y || 1)

        const target = bounds.getCenter(new Vector3())
        const radius = bounds.getSize(new Vector3()).length() / 2 || 1
        const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.1

        camera.position.copy(target).add(viewDirection.clone().multiplyScalar(distance))
        camera.near = distance / 100
        camera.far = distance * 100
        camera.updateProjectionMatrix()
        controls?.target.copy(target)
        controls?.update()
    }, [scene, action, mixer, onHeight, camera, controls])

    return null
}

function GltfModel({ url, ...props }: ModelProps) {
    const { scene, animations } = useGLTF(url)

    return <ModelView object={scene} animations={animations} {...props} />
}

function FbxModel({ url, ...props }: ModelProps) {
    const object = useFBX(url)

    return <ModelView object={object} animations={object.animations} {...props} />
}

// Uploaded rigs often mark opaque materials as transparent (FBX opacity quirks, hair cards), which
// three.js draws see-through and unsorted. Opaque-enough materials become opaque, real alpha becomes
// a cutout; skinned meshes skip culling, since their rest-pose bounds miss the animated pose.
function fixMaterials(scene: Object3D) {
    scene.traverse((node) => {
        const mesh = node as Mesh

        if (!mesh.isMesh) {
            return
        }


        if ((mesh as SkinnedMesh).isSkinnedMesh) {
            mesh.frustumCulled = false
        }


        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            if (!material.transparent) {
                continue
            }


            const textured = "map" in material && Boolean(material.map) || "alphaMap" in material && Boolean(material.alphaMap)

            if (material.opacity >= 0.95 || textured) {
                material.transparent = false
                material.depthWrite = true
                material.alphaTest = textured ? 0.5 : 0
                material.needsUpdate = true
            }
        }
    })
}

function ModelView({ object: scene, animations, animate, onReady, onTick }: ModelViewProps) {
    const { actions, names, mixer } = useAnimations(animations, scene)
    const [height, setHeight] = useState(1)

    useLayoutEffect(() => fixMaterials(scene), [scene])

    const action = animate ? actions[names[0]] ?? null : null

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
                cellColor="#343437"
                sectionColor="#4c4c4f"
            />
        </>
    )
}

//

export default function ReplayViewer({ url, format = "glb", restPose = false }: ReplayViewerProps) {
    const Model = format === "fbx" ? FbxModel : GltfModel

    const player = useRef<Player | null>(null)
    const slider = useRef<HTMLInputElement>(null)
    const clock = useRef<HTMLSpanElement>(null)

    const [status, setStatus] = useState<"loading" | "ready" | "static">("loading")
    const [duration, setDuration] = useState(0)
    const [playing, setPlaying] = useState(true)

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
        }
    }, [playing, status])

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
                            <Model url={url} animate={!restPose} onReady={onReady} onTick={onTick} />
                        </Suspense>

                        <OrbitControls makeDefault />
                    </Canvas>

                    {status === "loading" && (
                        <div className="viewer-message viewer-loading" role="status">
                            <span className="spinner" />
                            Loading…
                        </div>
                    )}
                </LoadError>
            </div>

            {status === "static" && !restPose && <p className="hint">This file has no animation clip.</p>}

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
                </div>
            )}
        </div>
    )
}
