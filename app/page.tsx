import Link from "next/link"
import Brand from "@/components/brand"
import HeroArt from "@/components/heroArt"
import { auth, signOut } from "@/auth"

//

const steps = [
    {
        title: "Describe it",
        text: "Write what the character should do, like “jumps a low wall and lands on one foot”."
    },
    {
        title: "Refine it",
        text: "Preview the result on your own rig, then adjust the timing or redo the parts you don't like."
    },
    {
        title: "Export it",
        text: "Download FBX, GLB or BVH and keep working in Blender, Unity or Unreal."
    }
]

//

export default async function Home() {
    const session = await auth()

    async function logOut() {
        "use server"
        await signOut({ redirectTo: "/" })
    }

    return (
        <>
            <header className="header wrap">
                <Brand />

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

            <main className="wrap">
                <div className="hero-stage">
                    <HeroArt />

                    <section className="hero">
                        <h1>Animate a 3D character with a single sentence.</h1>

                        <p className="lead">
                            Jappeto turns a short text prompt into an animation you can edit and export to your usual tools.
                        </p>

                        <Link href={session ? "/dashboard" : "/signup"} className="button">
                            {session ? "Open dashboard" : "Create an account"}
                        </Link>
                    </section>
                </div>

                <section className="steps">
                    <h2>How it works</h2>

                    <ol>
                        {steps.map((step, index) => (
                            <li key={step.title}>
                                <span className="index">0{index + 1}</span>

                                <h3>{step.title}</h3>

                                <p>{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </section>
            </main>
        </>
    )
}
