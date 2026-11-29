import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import AppHeader from "@/components/appHeader"
import { CreditsProvider } from "@/components/credits"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { creditPacks, promptCost, uploadCost } from "@/lib/credits"

//

// AIaaS, cloud based, business use. Managed Payments needs a tax code on every product.
const taxCode = "txcd_10105002"

//

function formatPrice(cents: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
}

//

export default async function Page({ searchParams }: { searchParams: Promise<{ purchased?: string }> }) {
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


    const { purchased } = await searchParams

    async function buy(formData: FormData) {
        "use server"

        const session = await auth()

        if (!session?.user?.id) {
            redirect("/login")
        }


        const pack = creditPacks.find((item) => item.id === formData.get("pack"))

        if (!pack) {
            return
        }


        const origin = (await headers()).get("origin")

        const checkout = await stripe.checkout.sessions.create({
            mode: "payment",
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: "usd",
                        unit_amount: pack.price,
                        product_data: { name: `${pack.credits} Jappeto credits`, tax_code: taxCode }
                    }
                }
            ],
            customer_email: session.user.email ?? undefined,
            client_reference_id: session.user.id,
            metadata: { userId: session.user.id, credits: String(pack.credits) },
            success_url: `${origin}/credits?purchased=1`,
            cancel_url: `${origin}/credits`,
            integration_identifier: "jappeto_credit_packs_qhzrtmvb"
        })

        redirect(checkout.url!)
    }

    return (
        <CreditsProvider initial={user.credits}>
            <AppHeader email={user.email} image={user.image} />

            <main className="wrap">
                <h1 className="page-title">Buy credits</h1>

                <p className="lead">
                    Each prompt costs {promptCost} credits and each rig upload costs {uploadCost}. Credits never expire.
                </p>

                {purchased && (
                    <p role="status" className="notice">
                        Payment received. Your credits can take a few seconds to show up, so refresh if your balance hasn't changed.
                    </p>
                )}

                <div className="packs">
                    {creditPacks.map((pack) => (
                        <form key={pack.id} action={buy} className="panel pack">
                            <input type="hidden" name="pack" value={pack.id} />

                            <h2>{pack.name}</h2>

                            <p className="pack-credits">{pack.credits.toLocaleString()} credits</p>

                            <p className="hint">
                                {pack.credits / promptCost} prompts · {formatPrice(pack.price)}
                            </p>

                            <button className="button">Buy for {formatPrice(pack.price)}</button>
                        </form>
                    ))}
                </div>

                <Link href="/dashboard" className="back-link">
                    Back to the studio
                </Link>
            </main>
        </CreditsProvider>
    )
}
