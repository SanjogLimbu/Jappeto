import Link from "next/link"
import Brand from "./brand"
import AuthForm from "./authForm"
import OAuthButtons from "./oauthButtons"

//

type Props = {
    signup?: boolean
    error?: string
}

//

const errorMessages: Record<string, string> = {
    OAuthAccountNotLinked: "That email already has an account. Log in the way you did before."
}

//

export default function AuthShell({
    signup = false,
    error
}: Props) {
    return (
        <main className="auth wrap">
            <header className="header">
                <Brand />
            </header>

            <div className="auth-card">
                <h1>{signup ? "Create your account" : "Log in to Jappeto"}</h1>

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
        </main>
    )
}
