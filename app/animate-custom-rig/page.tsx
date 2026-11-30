import Link from "next/link"
import ContentPage from "@/components/contentPage"
import { promptCost, uploadCost } from "@/lib/credits"
import { pageMetadata } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Animate a Custom Rig with AI: Humanoids, Animals and Objects",
    description: "Generate animation for your own FBX or GLB rig from a text prompt, including quadrupeds, birds, fish and props. Rig requirements, bone limits and fixes.",
    path: "/animate-custom-rig"
})

const rigTypes = [
    { type: "Humanoids", examples: "Walk, run, jump, kick, punch, dance, sit down, turn around" },
    { type: "Quadrupeds", examples: "Trot, walk, bite, rear up on the hind legs" },
    { type: "Birds, dragons and other winged rigs", examples: "Flap the wings" },
    { type: "Fish and sea creatures", examples: "Swim forward, swim and turn around" },
    { type: "Plants and objects", examples: "A flower closing its petals and bending its stem" }
]

const errors = [
    {
        message: "“… has no skeleton”",
        fix: "The file has a mesh but no bones. Rig it first. For humanoids, Mixamo's free auto-rigger works. For animals, Blender's Rigify add-on has ready-made metarigs for horses, cats, wolves, birds and sharks."
    },
    {
        message: "“… has a skeleton, but no mesh is attached to it”",
        fix: "The bones exist but nothing is skinned to them. Bind the mesh to the armature (in Blender: select the mesh, then the armature, and use Parent with Automatic Weights), then export again."
    },
    {
        message: "“This rig has N joints but the model takes at most M”",
        fix: "Remove or skip bones the motion doesn't need, usually fingers, face bones and accessories like hair, capes or weapons, then upload again."
    }
]

//

export default function Page() {
    return (
        <ContentPage
            path="/animate-custom-rig"
            name="Custom rigs"
            eyebrow="Custom rigs"
            title="Animate a custom rig with AI: humanoids, animals and objects"
            lead="Most AI animation tools only work on a standard human skeleton. Jappeto generates the motion for the bones your character already has, so a dragon, a horse or a desk lamp can be animated from a sentence just like a person."
        >
            <h2>Why custom rigs are usually a problem</h2>

            <p>
                Animation libraries and most AI animation generators produce motion for one fixed humanoid skeleton. To use it on your character, the motion is retargeted: each bone of the stock skeleton is matched to a bone on yours. That works when your character is shaped like a person, and breaks down for anything with four legs, wings, a tail or no legs at all.
            </p>

            <p>
                Jappeto skips retargeting. When you upload a character it reads that character's skeleton, and every prompt is generated for those exact bones. The prompt is also checked against the body parts your rig has, so asking a snake to “wave its arms” gives you the closest motion a snake can do instead of an error.
            </p>

            <h2>What you can animate</h2>

            <table>
                <thead>
                    <tr>
                        <th>Rig type</th>
                        <th>Example prompts</th>
                    </tr>
                </thead>
                <tbody>
                    {rigTypes.map((row) => (
                        <tr key={row.type}>
                            <td>{row.type}</td>
                            <td>{row.examples}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h2>Rig requirements</h2>

            <ul>
                <li><strong>Format:</strong> FBX or GLB, up to 50 MB.</li>
                <li><strong>A skeleton:</strong> the file needs bones, in an armature or joint hierarchy.</li>
                <li><strong>A skinned mesh:</strong> the mesh has to be bound to those bones. Your browser checks both before the file is uploaded.</li>
                <li><strong>A sensible bone count:</strong> the model has a bone limit. Body, limb, neck, tail and wing bones matter. Finger, face and accessory bones rarely do, and they're what usually push a rig over the limit.</li>
            </ul>

            <p>
                An upload costs {uploadCost} credits. The skeleton is analysed once, so every prompt after that on the same character costs only {promptCost} credits.
            </p>

            <h2>Fixing upload errors</h2>

            <table>
                <thead>
                    <tr>
                        <th>Message</th>
                        <th>Fix</th>
                    </tr>
                </thead>
                <tbody>
                    {errors.map((row) => (
                        <tr key={row.message}>
                            <td>{row.message}</td>
                            <td>{row.fix}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h2>Getting the animation back into your project</h2>

            <p>
                Every result downloads as FBX and GLB on your own character, so it imports like any other animated model. For non-humanoid rigs in Unity, use the Generic animation type. The <Link href="/docs">import guide</Link> covers Blender, Unity, Unreal Engine, Godot and Maya step by step, and <Link href="/text-to-motion">how text to motion works</Link> has tips for writing prompts.
            </p>
        </ContentPage>
    )
}
