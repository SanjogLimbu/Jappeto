import { redirect } from "next/navigation"
import Brand from "@/components/brand"
import AccountMenu from "@/components/accountMenu"
import { CreditsProvider } from "@/components/credits"
import DashboardClient from "./DashboardClient"
import { auth, signOut } from "@/auth"
import { db } from "@/lib/db"

//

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


    async function logOut() {
        "use server"
        await signOut({ redirectTo: "/" })
    }

    return (
        <CreditsProvider initial={user.credits}>
            <header className="header wrap">
                <Brand />

                <AccountMenu email={user.email} image={user.image} logOut={logOut} />
            </header>

            <main className="wrap">
                <h1 className="page-title">Studio</h1>

                <DashboardClient />
            </main>
        </CreditsProvider>
    )
}
