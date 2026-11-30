"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { signOut } from "next-auth/react"

//

let request: Promise<boolean> | undefined

// Marketing pages are static (cacheable), so the signed-in state is fetched after load.
// Links mounted together share one request; it's cleared afterwards so later pages ask again.
function useSignedIn() {
    const [signedIn, setSignedIn] = useState(false)

    useEffect(() => {
        request ??= fetch("/api/auth/session")
            .then((response) => response.json())
            .then((session) => Boolean(session?.user))
            .catch(() => false)
            .finally(() => {
                request = undefined
            })

        request.then(setSignedIn)
    }, [])

    return signedIn
}

//

export function HeaderActions() {
    const signedIn = useSignedIn()

    return signedIn ? (
        <div className="header-actions">
            <Link href="/dashboard">Dashboard</Link>

            <button className="button ghost" onClick={() => signOut({ redirectTo: "/" })}>Log out</button>
        </div>
    ) : (
        <div className="header-actions">
            <Link href="/login">Log in</Link>

            <Link href="/signup" className="button">Sign up</Link>
        </div>
    )
}

type Props = {
    children: string
    signedIn: [href: string, text: string]
    href?: string
    className?: string
    arrow?: boolean
}

// A link for signed-out visitors that points somewhere else once they're signed in.
export function SessionLink({ children, signedIn, href = "/signup", className, arrow = false }: Props) {
    const isSignedIn = useSignedIn()

    return (
        <Link href={isSignedIn ? signedIn[0] : href} className={className}>
            {isSignedIn ? signedIn[1] : children} {arrow && <ArrowRight size={18} />}
        </Link>
    )
}
