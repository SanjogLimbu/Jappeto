import Link from "next/link"
import ContentPage from "@/components/contentPage"
import { freeCredits } from "@/lib/credits"
import { pageMetadata } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Mixamo Alternative for Custom Rigs and Text Prompts",
    description: "Mixamo vs Jappeto: when Adobe's free humanoid animation library is the right pick, and when to generate motion from text for animals, creatures and custom rigs.",
    path: "/mixamo-alternative"
})

const rows = [
    { label: "Price", mixamo: "Free with an Adobe account", jappeto: `${freeCredits} free credits, then about $0.15 per prompt` },
    { label: "How you get motion", mixamo: "Pick a clip from a library of motion-captured animations", jappeto: "Describe the motion in a sentence and it's generated" },
    { label: "Characters", mixamo: "Humanoid (two-legged) characters", jappeto: "Any skinned rig: humanoids, animals, creatures and objects" },
    { label: "Rigging", mixamo: "Built-in auto-rigger for humanoids", jappeto: "Bring a character that's already rigged" },
    { label: "Fitting it to your character", mixamo: "Clips are retargeted onto a humanoid skeleton", jappeto: "Motion is generated for your character's own bones" },
    { label: "Downloads", mixamo: "FBX and Collada (DAE)", jappeto: "FBX and GLB" },
    { label: "Loops and in-place", mixamo: "In-place option on many locomotion clips", jappeto: "Looped and In place options on every prompt" }
]

//

export default function Page() {
    return (
        <ContentPage
            path="/mixamo-alternative"
            name="Mixamo alternative"
            eyebrow="Comparison"
            title="A Mixamo alternative for custom rigs and text prompts"
            lead="Mixamo is free and excellent for humanoid characters when the motion you need is already in its library. Jappeto is for the cases Mixamo can't cover: non-humanoid rigs, and motions you'd rather describe than search for."
        >
            <h2>Mixamo vs Jappeto at a glance</h2>

            <table>
                <thead>
                    <tr>
                        <th></th>
                        <th>Mixamo</th>
                        <th>Jappeto</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.label}>
                            <th scope="row">{row.label}</th>
                            <td>{row.mixamo}</td>
                            <td>{row.jappeto}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <h2>When Mixamo is the better choice</h2>

            <ul>
                <li>Your character is a humanoid and you don't have a rig yet. Mixamo's auto-rigger is free and quick.</li>
                <li>You need common moves like idles, walks, runs and standard combat, and a library clip is close enough.</li>
                <li>You want motion-captured animation and don't need to pay anything.</li>
            </ul>

            <h2>When Jappeto is the better choice</h2>

            <ul>
                <li><strong>Your character isn't a humanoid.</strong> Horses, dogs, dragons, birds, fish, plants and props can't go through Mixamo. Jappeto animates any skinned rig. See <Link href="/animate-custom-rig">which rigs work</Link>.</li>
                <li><strong>The motion isn't in the library.</strong> Instead of scrolling for the nearest match, describe it: “jumps a low wall and lands on one foot”.</li>
                <li><strong>You want to skip retargeting.</strong> The motion is generated on your own skeleton, so there's no bone mapping to fix.</li>
                <li><strong>You work with GLB.</strong> Jappeto takes and exports GLB as well as FBX, which suits Godot, three.js and other glTF pipelines.</li>
            </ul>

            <h2>Using both together</h2>

            <p>
                The two work well side by side. Rig a humanoid in Mixamo, keep its library for stock moves, and upload the same rigged character to Jappeto for the motions Mixamo doesn't have. Mixamo's auto-rigger can also make a lighter skeleton without finger bones, which helps if Jappeto says your rig has too many bones.
            </p>

            <p>
                To bring the result into your engine, follow the <Link href="/docs">import guide</Link>.
            </p>

            <p className="hint">Mixamo is a trademark of Adobe. Jappeto isn't affiliated with or endorsed by Adobe.</p>
        </ContentPage>
    )
}
