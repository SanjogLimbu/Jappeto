import type { Bone, Object3D, SkinnedMesh } from "three"

//

const blankImage = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

//

// Opens a rig in the browser before it's uploaded and returns why it can't be animated, or null.
// A file the browser can't read passes: the worker's Blender importer reads more formats than three.js.
export async function checkRig(file: File): Promise<string | null> {
    const [{ LoadingManager }, { FBXLoader }, { GLTFLoader }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/FBXLoader.js"),
        import("three/examples/jsm/loaders/GLTFLoader.js")
    ])

    // Only the skeleton matters, so textures resolve to a blank image instead of being fetched
    const manager = new LoadingManager()
    manager.setURLModifier(() => blankImage)

    let root: Object3D

    try {
        const data = await file.arrayBuffer()

        root = file.name.toLowerCase().endsWith(".fbx")
            ? new FBXLoader(manager).parse(data, "")
            : (await new GLTFLoader(manager).parseAsync(data, "")).scene
    }
    catch {
        return null
    }


    let bones = 0
    let skinned = 0

    root.traverse((node) => {
        if ((node as Bone).isBone) {
            bones++
        }


        if ((node as SkinnedMesh).isSkinnedMesh) {
            skinned++
        }
    })

    if (bones === 0) {
        return `${file.name} has no skeleton. Rig the character first (Mixamo's free auto-rigger works for humanoids), then upload it again.`
    }


    if (skinned === 0) {
        return `${file.name} has a skeleton, but no mesh is attached to it. Bind the mesh to the armature (skin it), then upload it again.`
    }


    return null
}
