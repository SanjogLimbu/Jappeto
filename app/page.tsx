import Link from "next/link"
import { preload } from "react-dom"
import { Bird, Check, Download, Flower2, PawPrint, PersonStanding, Repeat, Type } from "lucide-react"
import StudioPreview from "@/components/studioPreview"
import JsonLd from "@/components/jsonLd"
import { SiteFooter, SiteHeader } from "@/components/siteChrome"
import { SessionLink } from "@/components/sessionLinks"
import { creditPacks, formatPrice, freeCredits, promptCost, uploadCost } from "@/lib/credits"
import { heroPoster, pageMetadata, siteUrl } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Jappeto: Text-to-Motion AI Animation for Your 3D Rigs",
    description: "Upload a rigged FBX or GLB character, describe the motion in a sentence and download an AI animation made for your own rig. Humanoids, creatures and objects.",
    path: "/",
    absolute: true
})

const features = [
    {
        icon: Type,
        title: "Text to motion",
        text: "Describe the movement in a sentence and get a full-body animation. No keyframing."
    },
    {
        icon: PersonStanding,
        title: "Your own characters",
        text: "Upload your rig and the animation is generated for it, not for a stock mannequin."
    },
    {
        icon: Repeat,
        title: "Seamless loops",
        text: "Turn on looping for walks, runs and idles that cycle without a visible seam."
    },
    {
        icon: Download,
        title: "Ready to export",
        text: "Replay the result in 3D in your browser, then download it as FBX or GLB."
    }
]

const rigTypes = [
    {
        icon: PersonStanding,
        title: "Humanoids",
        text: "Walks, runs, jumps, kicks, punches, dances and cheers on any two-legged rig."
    },
    {
        icon: PawPrint,
        title: "Four-legged animals",
        text: "Trotting, biting and rearing up on the hind legs for horses, dogs and other quadrupeds."
    },
    {
        icon: Bird,
        title: "Wings, fins and tails",
        text: "Wing flaps for birds and dragons, swimming and turning for fish and sea creatures."
    },
    {
        icon: Flower2,
        title: "Plants and objects",
        text: "Anything with bones can move, like a flower that closes its petals and bends its stem."
    }
]

const steps = [
    {
        title: "Upload your rig",
        text: "Drop in a rigged character as an FBX or GLB file, up to 50 MB."
    },
    {
        title: "Describe the motion",
        text: "Write what it should do, like “jumps a low wall and lands on one foot”."
    },
    {
        title: "Replay and export",
        text: "Watch it on your character in the browser, then download FBX or GLB."
    }
]

const tools = ["Blender", "Unity", "Unreal Engine", "Godot", "Maya"]

const faqs = [
    {
        question: "What files can I upload?",
        answer: "Rigged characters as FBX or GLB files, up to 50 MB each. The mesh has to be skinned to the skeleton."
    },
    {
        question: "Does it work on animals, creatures and objects?",
        answer: "Yes. Jappeto reads the bones your rig actually has, so the same prompt box works for a person, a horse, a bird or a flower. If a prompt asks for body parts your rig doesn't have, it's turned into the closest motion the rig can do."
    },
    {
        question: "What makes a rig work well?",
        answer: "A clean skeleton with the mesh bound to it. The model has a bone limit, and finger, face and accessory bones are what usually push a rig over it. If yours is too big, the error tells you how many bones it has and how many are allowed."
    },
    {
        question: "What do I get back?",
        answer: "A 3D replay in your browser, plus the animation on your character as FBX and GLB downloads, at 24, 30 or 60 fps. Turn on Looped for cycles like walks and idles, and In place to keep the character on the spot."
    },
    {
        question: "Which programs and engines can I use it in?",
        answer: (
            <>
                Anything that imports FBX or GLB, including Blender, Unity, Unreal Engine, Godot and Maya. The <Link href="/docs">import guide</Link> has the steps for each.
            </>
        )
    },
    {
        question: "How do credits work?",
        answer: `Each prompt costs ${promptCost} credits and each rig upload costs ${uploadCost}. New accounts start with ${freeCredits} free credits.`
    },
    {
        question: "Do credits expire?",
        answer: "No. Credits you buy stay on your account until you use them."
    },
    {
        question: "Can I get a refund?",
        answer: "Credit purchases are final. If a generation can't start, its credits go back to your account automatically."
    },
    {
        question: "Are my characters used to train AI?",
        answer: "No. Your uploaded rigs, your prompts and the animations you generate are never used to train models."
    },
    {
        question: "How do I pay?",
        answer: "Credit packs are one-time purchases. Checkout is handled securely by Stripe, so your card details never reach our servers."
    }
]

const freePrompts = Math.floor(freeCredits / promptCost)

const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${siteUrl}/#app`,
    name: "Jappeto",
    url: `${siteUrl}/`,
    description: "Text-to-motion AI animation for your own rigged 3D characters. Upload an FBX or GLB rig, describe the motion and download the animation.",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    publisher: { "@id": `${siteUrl}/#organization` },
    offers: [
        { name: "Free", credits: freeCredits, price: 0 },
        ...creditPacks
    ].map((pack) => ({
        "@type": "Offer",
        name: pack.name,
        description: `${pack.credits.toLocaleString("en-US")} credits`,
        price: (pack.price / 100).toFixed(2),
        priceCurrency: "USD",
        url: `${siteUrl}/signup`
    }))
}

//

export default function Home() {
    preload(heroPoster, { as: "image", fetchPriority: "high" })

    return (
        <>
            <JsonLd data={app} />

            <SiteHeader />

            <main>
                <section className="landing-hero">
                    <div className="wrap landing-hero-inner">
                        <div className="hero">
                            <p className="eyebrow">AI animation for 3D characters</p>

                            <h1>Animate any 3D rig with a single sentence.</h1>

                            <p className="lead">
                                Upload your rig, describe the motion, and download an animation you can drop straight into your scene. From humanoids, to creatures, to objects.
                            </p>

                            <div className="hero-actions">
                                <SessionLink signedIn={["/dashboard", "Open the studio"]} className="button large" arrow>Start for free</SessionLink>

                                <a href="#how" className="button ghost large">See how it works</a>
                            </div>

                            <p className="hint">{freeCredits} free credits when you sign up. No card needed.</p>
                        </div>

                        <StudioPreview />
                    </div>
                </section>

                <section className="tools wrap" aria-label="Works with">
                    <Link href="/docs" className="hint">Exports work with</Link>

                    {tools.map((tool) => (
                        <span key={tool} className="tool">{tool}</span>
                    ))}
                </section>

                <section id="features" className="section wrap">
                    <p className="eyebrow">Features</p>

                    <h2>Everything you need to animate a character</h2>

                    <div className="feature-grid">
                        {features.map(({ icon: Icon, title, text }) => (
                            <article key={title} className="feature">
                                <span className="feature-icon">
                                    <Icon size={20} />
                                </span>

                                <h3>{title}</h3>

                                <p>{text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="rigs" className="section wrap">
                    <p className="eyebrow">What you can animate</p>

                    <h2>Not just humanoids</h2>

                    <p className="section-lead">
                        Jappeto is a text-to-motion AI tool for rigged 3D characters. Instead of retargeting clips made for a stock human skeleton, it generates the motion for the bones your character already has. <Link href="/animate-custom-rig">How custom rigs work</Link>
                    </p>

                    <div className="feature-grid">
                        {rigTypes.map(({ icon: Icon, title, text }) => (
                            <article key={title} className="feature">
                                <span className="feature-icon">
                                    <Icon size={20} />
                                </span>

                                <h3>{title}</h3>

                                <p>{text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="how" className="section wrap">
                    <p className="eyebrow">How it works</p>

                    <h2>From idea to animation in three steps</h2>

                    <ol className="step-grid">
                        {steps.map((step, index) => (
                            <li key={step.title} className="step">
                                <span className="step-number">0{index + 1}</span>

                                <h3>{step.title}</h3>

                                <p>{step.text}</p>
                            </li>
                        ))}
                    </ol>

                    <p className="section-more">
                        New to writing motion prompts? Read <Link href="/text-to-motion">how text to motion works</Link>.
                    </p>
                </section>

                <section id="pricing" className="section wrap">
                    <p className="eyebrow">Pricing</p>

                    <h2>Pay only for what you animate</h2>

                    <p className="section-lead">
                        Buy credits once and use them whenever you like. {promptCost} credits per prompt, {uploadCost} per rig upload. That works out to about $0.15 per prompt on every pack.
                    </p>

                    <div className="price-grid">
                        <article className="price-card">
                            <h3>Free</h3>

                            <p className="price">$0</p>

                            <ul>
                                <li><Check size={16} /> {freeCredits} credits on sign-up</li>
                                <li><Check size={16} /> {freePrompts} prompts to try it out</li>
                                <li><Check size={16} /> FBX and GLB export</li>
                            </ul>

                            <SessionLink signedIn={["/dashboard", "Open the studio"]} className="button ghost">Sign up free</SessionLink>
                        </article>

                        {creditPacks.map((pack) => (
                            <article key={pack.id} className={pack.id === "creator" ? "price-card featured" : "price-card"}>
                                {pack.id === "creator" && <span className="badge">Recommended</span>}

                                <h3>{pack.name}</h3>

                                <p className="price">{formatPrice(pack.price)}</p>

                                <ul>
                                    <li><Check size={16} /> {pack.credits.toLocaleString("en-US")} credits</li>
                                    <li><Check size={16} /> {pack.credits / promptCost} prompts</li>
                                    <li><Check size={16} /> Credits never expire</li>
                                </ul>

                                <SessionLink signedIn={["/credits", "Buy credits"]} className={pack.id === "creator" ? "button" : "button ghost"}>Get started</SessionLink>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="faq" className="section wrap faq">
                    <p className="eyebrow">FAQ</p>

                    <h2>Questions</h2>

                    <div className="faq-list">
                        {faqs.map((faq) => (
                            <details key={faq.question}>
                                <summary>{faq.question}</summary>

                                <p>{faq.answer}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section className="wrap">
                    <div className="cta">
                        <h2>Start animating today</h2>

                        <p>Your first {freePrompts} prompts are on us.</p>

                        <SessionLink signedIn={["/dashboard", "Open the studio"]} className="button large" arrow>Create a free account</SessionLink>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </>
    )
}
