import Link from "next/link"
import ContentPage from "@/components/contentPage"
import { pageMetadata } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Text to Motion AI: Turn a Sentence into a 3D Animation",
    description: "How text-to-motion AI turns a written prompt into a full-body 3D animation, how Jappeto fits it to your own rig, and how to write prompts that work.",
    path: "/text-to-motion"
})

const prompts = [
    { prompt: "jumps in place", note: "One clear action in plain words. This is the style the model follows best." },
    { prompt: "squats and then stands up", note: "A short sequence of two linked moves works." },
    { prompt: "kicks with the right leg", note: "Name a side only when it matters." },
    { prompt: "a tired soldier trudging through the rain at dusk", note: "Works, but only the movement is kept. Mood, looks and setting are dropped before generation." },
    { prompt: "flaps its wings", note: "Fine for a bird or dragon rig. On a rig without wings it becomes the closest motion that rig can do." }
]

//

export default function Page() {
    return (
        <ContentPage
            path="/text-to-motion"
            name="Text to motion"
            eyebrow="Guide"
            title="Text to motion: turn a sentence into a 3D animation"
            lead="Text to motion is AI that generates character animation from a written description. You type what the character should do, and the model produces the bone movement for it, with no keyframing and no motion capture."
        >
            <h2>How text-to-motion AI works</h2>

            <p>
                A character animation is a set of bone rotations and positions over time. A text-to-motion model learns, from a large collection of animations paired with short captions, which movements go with which words. Given a new sentence, it generates a fresh clip that matches it, frame by frame.
            </p>

            <p>
                Most text-to-motion tools generate for one standard human skeleton. To use the result on your own character you then have to retarget it, and that only works if your character is a humanoid too. Jappeto generates the motion for your character's own skeleton instead.
            </p>

            <h2>What happens when you press Generate</h2>

            <ol>
                <li><strong>Your rig is read once.</strong> When you upload a character, Jappeto maps its skeleton: which bones exist and how they connect. This is reused for every prompt on that character.</li>
                <li><strong>Your prompt is tidied.</strong> The model follows short, plain captions best, so your sentence is rewritten into that style, using only the body parts your rig actually has.</li>
                <li><strong>The motion is generated for your bones.</strong> The model produces the animation directly on your skeleton, whether it's a person, a horse, a bird or a plant.</li>
                <li><strong>You replay and download it.</strong> The clip plays on your character in the browser, and you can download it as FBX or GLB.</li>
            </ol>

            <h2>Writing prompts that work</h2>

            <p>Describe the movement, not the character. One action, or a short sequence of linked actions, in everyday words gives the most reliable result.</p>

            <table>
                <thead>
                    <tr>
                        <th>Prompt</th>
                        <th>What to expect</th>
                    </tr>
                </thead>
                <tbody>
                    {prompts.map((row) => (
                        <tr key={row.prompt}>
                            <td>“{row.prompt}”</td>
                            <td>{row.note}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <p>For a longer performance, generate each part as its own prompt and blend the clips in your engine or in Blender.</p>

            <h2>Options on every prompt</h2>

            <ul>
                <li><strong>Looped</strong> makes the last frame flow back into the first, for walks, runs, idles and other cycles.</li>
                <li><strong>In place</strong> keeps the character on the spot instead of travelling forward, which is what most game engines expect for locomotion.</li>
                <li><strong>Frame rate</strong> exports at 24, 30 or 60 fps to match your project.</li>
            </ul>

            <h2>Text to motion, motion capture and keyframing</h2>

            <ul>
                <li><strong>Keyframing</strong> gives full control, but a convincing run cycle can take an experienced animator hours.</li>
                <li><strong>Motion capture</strong> records a real performer, so it needs a suit or camera setup, an actor and cleanup, and the result is for human skeletons.</li>
                <li><strong>Text to motion</strong> gives you a usable first version in about the time it takes to type the sentence. It's the fastest way to block out motion, fill a prototype or animate background characters, and you can still polish the result by hand.</li>
            </ul>

            <p>
                Not sure your character will work? See <Link href="/animate-custom-rig">which rigs Jappeto can animate</Link>, or go straight to the <Link href="/docs">import guide</Link> for Blender, Unity, Unreal Engine and Godot.
            </p>
        </ContentPage>
    )
}
