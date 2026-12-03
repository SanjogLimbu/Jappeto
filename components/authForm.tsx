"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

//

export async function authenticate(
    email: string,
    password: string,
    signup = false
) {
    if (signup) {
        const response = await fetch("/api/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const body = await response.json()
            throw new Error(body.error || "Signup failed.")
        }
    }

    const result = await signIn("credentials", {
        email,
        password,
        redirect: false
    });

    if (!result || result.error) {
        throw new Error(
            signup
                ? "Account created. Please log in."
                : "Invalid email or password."
        );
    }
}

//

export default function AuthForm({ signup = false }: { signup?: boolean }) {
    const router = useRouter()

    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const [visible, setVisible] = useState(false)

    async function submit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setBusy(true)
        setError("")

        const data = new FormData(event.currentTarget);

        try {
            await authenticate(
                String(data.get("email")),
                String(data.get("password")),
                signup
            )

            router.replace("/dashboard")
            router.refresh()
        }
        catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        }
        finally {
            setBusy(false)
        }
    }

    return (
        <form onSubmit={submit} className="auth-form">
            <label className="field">
                Email
                <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                />
            </label>

            <label className="field">
                Password
                <div className="password">
                    <input
                        name="password"
                        type={visible ? "text" : "password"}
                        placeholder="At least 8 characters"
                        autoComplete={signup ? "new-password" : "current-password"}
                        required
                        minLength={8}
                        maxLength={72}
                    />

                    <button type="button" onClick={() => setVisible(!visible)}>
                        {visible ? "Hide" : "Show"}
                    </button>
                </div>
            </label>

            {error && (
                <p role="alert" className="error">
                    {error}
                </p>
            )}

            <button className="button submit" disabled={busy}>
                {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
            </button>
        </form>
    )
}
