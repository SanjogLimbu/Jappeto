import { redirect } from "next/navigation"
import AuthShell from "@/components/authShell"
import { auth } from "@/auth"

//

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
    if (await auth()) {
        redirect("/dashboard")
    }


    const { error } = await searchParams

    return <AuthShell error={error} />
}
