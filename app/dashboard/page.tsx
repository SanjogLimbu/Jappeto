import { redirect } from "next/navigation"
import Brand from "@/components/brand"
import DashboardClient from "./DashboardClient"
import { auth, signOut } from "@/auth"

//

export default async function Page() {
    const session = await auth()

    if (!session?.user) {
        redirect("/login")
    }


    async function logOut() {
        "use server"
        await signOut({ redirectTo: "/" })
    }

    return (
        <>
            <header className="header wrap">
                <Brand />

                <form action={logOut} className="header-actions">
                    <span className="user-name">{session.user.email}</span>

                    <button className="button ghost">Log out</button>
                </form>
            </header>

            <main className="wrap">
                <h1 className="page-title">Studio</h1>

                <DashboardClient />
            </main>
        </>
    )
}
