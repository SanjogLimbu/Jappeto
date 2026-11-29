import { redirect } from "next/navigation"
import AuthShell from "@/components/authShell"
import { auth } from "@/auth"

//

export default async function Page() {
    if (await auth()) {
        redirect("/dashboard")
    }


    return <AuthShell signup />
}
