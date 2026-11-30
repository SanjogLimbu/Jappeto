import { redirect } from "next/navigation"
import AuthShell from "@/components/authShell"
import { auth } from "@/auth"
import { freeCredits } from "@/lib/credits"
import { pageMetadata } from "@/lib/site"

//

export const metadata = pageMetadata({
    title: "Sign Up Free: Animate Your 3D Characters with AI",
    description: `Create a free Jappeto account and get ${freeCredits} credits to animate your own rigged FBX or GLB characters from text prompts. No card needed.`,
    path: "/signup"
})

export default async function Page() {
    if (await auth()) {
        redirect("/dashboard")
    }


    return <AuthShell signup />
}
