import Brand from "@/components/brand"
import AccountMenu from "@/components/accountMenu"
import { signOut } from "@/auth"

//

export default function AppHeader({ email, image }: { email: string, image: string | null }) {
    async function logOut() {
        "use server"
        await signOut({ redirectTo: "/" })
    }

    return (
        <header className="header wrap">
            <Brand />

            <AccountMenu email={email} image={image} logOut={logOut} />
        </header>
    )
}
