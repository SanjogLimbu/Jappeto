import Link from "next/link"
import ContentPage from "@/components/contentPage"
import { pageMetadata } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Import Guide: Blender, Unity, Unreal Engine and Godot",
    description: "How to import Jappeto's FBX and GLB animations into Blender, Unity, Unreal Engine, Godot, Maya and three.js, set up loops, and pick the right format.",
    path: "/docs"
})

const formats = [
    { tool: "Blender", format: "FBX or GLB" },
    { tool: "Unity", format: "FBX (GLB needs the glTFast package)" },
    { tool: "Unreal Engine", format: "FBX" },
    { tool: "Godot 4", format: "GLB (FBX also works from Godot 4.3)" },
    { tool: "Maya", format: "FBX" },
    { tool: "three.js and the web", format: "GLB" }
]

//

export default function Page() {
    return (
        <ContentPage
            path="/docs"
            name="Docs"
            eyebrow="Docs"
            title="Import guide: Blender, Unity, Unreal Engine and Godot"
            lead="Every Jappeto animation downloads as FBX and GLB, already on your own character. This guide shows how to bring it into each tool and keep loops looping."
        >
            <h2>Before you generate</h2>

            <ul>
                <li>Upload a rigged character as FBX or GLB, up to 50 MB. See the <Link href="/animate-custom-rig">rig requirements</Link>.</li>
                <li>Turn on <strong>Looped</strong> for walks, runs, idles and other cycles.</li>
                <li>Leave <strong>In place</strong> on if your engine moves the character itself (most game controllers do). Turn it off to keep the forward travel in the animation.</li>
                <li>Pick a <strong>frame rate</strong> of 24, 30 or 60 fps to match your project.</li>
            </ul>

            <h2>Which file to download</h2>

            <table>
                <thead>
                    <tr>
                        <th>Tool</th>
                        <th>Best format</th>
                    </tr>
                </thead>
                <tbody>
                    {formats.map((row) => (
                        <tr key={row.tool}>
                            <td>{row.tool}</td>
                            <td>{row.format}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h2 id="blender">Blender</h2>

            <ol>
                <li>Use <strong>File › Import › FBX</strong> for .fbx, or <strong>File › Import › glTF 2.0</strong> for .glb.</li>
                <li>The animation arrives as an action on the armature. Press Space to play it.</li>
                <li>To reuse the motion on another copy of the same character, open the Dope Sheet's Action Editor and assign the action to that armature.</li>
            </ol>

            <h2 id="unity">Unity</h2>

            <ol>
                <li>Drag the FBX into your Assets folder and select it.</li>
                <li>In the <strong>Rig</strong> tab, choose <strong>Generic</strong> for animals, creatures and objects. For human characters, <strong>Humanoid</strong> lets you share the clip with other humanoid characters.</li>
                <li>In the <strong>Animation</strong> tab, tick <strong>Loop Time</strong> for clips you generated with Looped on, then press Apply.</li>
                <li>Drag the clip into an Animator Controller, or onto the character in the scene.</li>
            </ol>

            <p>Unity doesn't read GLB on its own. Install the glTFast package if you'd rather use GLB.</p>

            <h2 id="unreal">Unreal Engine</h2>

            <ol>
                <li>In the Content Browser, click <strong>Import</strong> and choose the FBX.</li>
                <li>If the character is already in your project, pick its <strong>Skeleton</strong> in the import dialog so the clip is added to it as an Animation Sequence. Otherwise, import the mesh along with the animation.</li>
                <li>For looped clips, turn on <strong>Loop Animation</strong> in the sequence player or state that plays it.</li>
            </ol>

            <h2 id="godot">Godot 4</h2>

            <ol>
                <li>Copy the GLB into your project folder. Godot imports it as a scene with an AnimationPlayer.</li>
                <li>Double-click the file to open <strong>Advanced Import Settings</strong>, select the animation and set its <strong>Loop Mode</strong> for looped clips, then reimport.</li>
                <li>Instance the scene and play the animation from the AnimationPlayer.</li>
            </ol>

            <h2 id="maya">Maya</h2>

            <p>Use <strong>File › Import</strong> and choose the FBX. The animation comes in as keys on the skeleton's joints.</p>

            <h2 id="web">three.js and the web</h2>

            <p>
                Load the GLB with <code>GLTFLoader</code>, then play <code>gltf.animations</code> through an <code>AnimationMixer</code>. This is how Jappeto's own in-browser replay works.
            </p>

            <h2>Need more motions?</h2>

            <p>
                Read <Link href="/text-to-motion">how to write motion prompts</Link>, or compare Jappeto with <Link href="/mixamo-alternative">Mixamo</Link> if you're choosing between the two.
            </p>
        </ContentPage>
    )
}
