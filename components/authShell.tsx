import Link from "next/link"
import { Check } from "lucide-react"
import Brand from "./brand"
import AuthForm from "./authForm"
import OAuthButtons from "./oauthButtons"
import HeroVideo from "./heroVideo"
import { freeCredits, promptCost } from "@/lib/credits"

//

type Props = {
    signup?: boolean
    error?: string
}

//

const errorMessages: Record<string, string> = {
    OAuthAccountNotLinked: "That email already has an account. Log in the way you did before."
}

const points = [
    `${freeCredits} free credits, enough for ${Math.floor(freeCredits / promptCost)} prompts`,
    "Animate your own rigged characters",
    "Export FBX and GLB"
]

//

export default function AuthShell({
    signup = false,
    error
}: Props) {
    return (
        <main className="auth">
            <aside className="auth-showcase">
                <Brand />

                <div>
                    <p className="auth-showcase-title">Animate a 3D character with a single sentence.</p>

                    <ul className="auth-points">
                        {points.map((point) => (
                            <li key={point}>
                                <Check size={16} /> {point}
                            </li>
                        ))}
                    </ul>
                </div>

                <HeroVideo className="auth-art" />
            </aside>

            <section className="auth-main">
                <header className="header">
                    <Brand />
                </header>

                <div className="auth-card">
                    <h1>{signup ? "Create your account" : "Welcome back"}</h1>

                    <p className="auth-subtitle">
                        {signup ? `Start with ${freeCredits} free credits. No card needed.` : "Log in to keep animating."}
                    </p>

                    {error && (
                        <p role="alert" className="error auth-error">
                            {errorMessages[error] ?? "Sign in failed. Please try again."}
                        </p>
                    )}

                    <AuthForm signup={signup} />

                    <p className="switch">
                        {signup ? "Already have an account? " : "No account yet? "}

                        <Link href={signup ? "/login" : "/signup"}>
                            {signup ? "Log in" : "Sign up"}
                        </Link>
                    </p>

                    <div className="divider">or</div>

                    <OAuthButtons />
                </div>
            </section>
        </main>
    )
}
