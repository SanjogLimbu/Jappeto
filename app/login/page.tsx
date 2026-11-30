import type { Metadata } from "next"
import { redirect } from "next/navigation"
import AuthShell from "@/components/authShell"
import { auth } from "@/auth"

//

export const metadata: Metadata = {
    title: "Log in",
    robots: { index: false, follow: true }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
    if (await auth()) {
        redirect("/dashboard")
    }


    const { error } = await searchParams

    return <AuthShell error={error} />
}
