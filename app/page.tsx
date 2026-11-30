import Link from "next/link"
import { ArrowRight, Check, Download, PersonStanding, Repeat, Type } from "lucide-react"
import Brand from "@/components/brand"
import StudioPreview from "@/components/studioPreview"
import { auth, signOut } from "@/auth"
import { creditPacks, formatPrice, freeCredits, promptCost, uploadCost } from "@/lib/credits"

//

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
        answer: "Rigged characters as FBX or GLB files, up to 50 MB each."
    },
    {
        question: "What do I get back?",
        answer: "A 3D replay in your browser, plus the animation on your character as FBX and GLB downloads."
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
        question: "How do I pay?",
        answer: "Credit packs are one-time purchases. Checkout is handled securely by Stripe, so your card details never reach our servers."
    }
]

//

export default async function Home() {
    const session = await auth()
    const start = session ? "/dashboard" : "/signup"

    async function logOut() {
        "use server"
        await signOut({ redirectTo: "/" })
    }

    return (
        <>
            <header className="header wrap">
                <Brand />

                <nav className="site-nav">
                    <a href="#features">Features</a>
                    <a href="#pricing">Pricing</a>
                    <a href="#faq">FAQ</a>
                </nav>

                {session?.user ? (
                    <form action={logOut} className="header-actions">
                        <Link href="/dashboard">Dashboard</Link>

                        <button className="button ghost">Log out</button>
                    </form>
                ) : (
                    <div className="header-actions">
                        <Link href="/login">Log in</Link>

                        <Link href="/signup" className="button">Sign up</Link>
                    </div>
                )}
            </header>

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
                                <Link href={start} className="button large">
                                    {session ? "Open the studio" : "Start for free"} <ArrowRight size={18} />
                                </Link>

                                <a href="#how" className="button ghost large">See how it works</a>
                            </div>

                            <p className="hint">{freeCredits} free credits when you sign up. No card needed.</p>
                        </div>

                        <StudioPreview />
                    </div>
                </section>

                <section className="tools wrap" aria-label="Works with">
                    <span className="hint">Exports work with</span>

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
                </section>

                <section id="pricing" className="section wrap">
                    <p className="eyebrow">Pricing</p>

                    <h2>Pay only for what you animate</h2>

                    <p className="section-lead">
                        Buy credits once and use them whenever you like. {promptCost} credits per prompt, {uploadCost} per rig upload.
                    </p>

                    <div className="price-grid">
                        <article className="price-card">
                            <h3>Free</h3>

                            <p className="price">$0</p>

                            <ul>
                                <li><Check size={16} /> {freeCredits} credits on sign-up</li>
                                <li><Check size={16} /> {Math.floor(freeCredits / promptCost)} prompts to try it out</li>
                                <li><Check size={16} /> FBX and GLB export</li>
                            </ul>

                            <Link href={start} className="button ghost">{session ? "Open the studio" : "Sign up free"}</Link>
                        </article>

                        {creditPacks.map((pack) => (
                            <article key={pack.id} className={pack.id === "creator" ? "price-card featured" : "price-card"}>
                                {pack.id === "creator" && <span className="badge">Recommended</span>}

                                <h3>{pack.name}</h3>

                                <p className="price">{formatPrice(pack.price)}</p>

                                <ul>
                                    <li><Check size={16} /> {pack.credits.toLocaleString()} credits</li>
                                    <li><Check size={16} /> {pack.credits / promptCost} prompts</li>
                                    <li><Check size={16} /> Credits never expire</li>
                                </ul>

                                <Link href={session ? "/credits" : "/signup"} className={pack.id === "creator" ? "button" : "button ghost"}>
                                    {session ? "Buy credits" : "Get started"}
                                </Link>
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

                        <p>Your first {Math.floor(freeCredits / promptCost)} prompts are on us.</p>

                        <Link href={start} className="button large">
                            {session ? "Open the studio" : "Create a free account"} <ArrowRight size={18} />
                        </Link>
                    </div>
                </section>
            </main>

            <footer className="footer wrap">
                <Brand />

                <nav>
                    <a href="#features">Features</a>
                    <a href="#pricing">Pricing</a>
                    <a href="#faq">FAQ</a>
                    <Link href={session ? "/dashboard" : "/login"}>{session ? "Studio" : "Log in"}</Link>
                </nav>

                <p>© {new Date().getFullYear()} Jappeto</p>
            </footer>
        </>
    )
}
