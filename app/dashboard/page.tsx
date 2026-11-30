import type { Metadata } from "next"
import { redirect } from "next/navigation"
import AppHeader from "@/components/appHeader"
import { CreditsProvider } from "@/components/credits"
import DashboardClient from "./DashboardClient"
import { auth } from "@/auth"
import { db } from "@/lib/db"

//

export const metadata: Metadata = {
    title: "Studio",
    robots: { index: false, follow: false }
}

export default async function Page() {
    const session = await auth()

    if (!session?.user) {
        redirect("/login")
    }


    const user = await db.user.findUnique({
        where: { id: session.user.id },
        select: { email: true, image: true, credits: true }
    })

    if (!user) {
        redirect("/login")
    }


    return (
        <CreditsProvider initial={user.credits}>
            <AppHeader email={user.email} image={user.image} />

            <main className="wrap">
                <DashboardClient />
            </main>
        </CreditsProvider>
    )
}
