import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Check, Coins, Lock } from "lucide-react"
import AppHeader from "@/components/appHeader"
import { CreditsProvider } from "@/components/credits"
import { auth } from "@/auth"
import { db } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { creditPacks, formatPrice, promptCost, uploadCost } from "@/lib/credits"

//

export const metadata: Metadata = {
    title: "Buy credits",
    robots: { index: false, follow: false }
}

// AIaaS, cloud based, business use. Managed Payments needs a tax code on every product.
const taxCode = "txcd_10105002"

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

            <main className="wrap credits-page">
                <h1 className="page-title">Buy credits</h1>

                <p className="section-lead">
                    One-time packs, no subscription. Each prompt costs {promptCost} credits and each rig upload costs {uploadCost}.
                </p>

                {purchased && (
                    <p role="status" className="notice">
                        Payment received. Your credits can take a few seconds to show up, so refresh if your balance hasn't changed.
                    </p>
                )}

                <div className="balance-card">
                    <span className="feature-icon">
                        <Coins size={20} />
                    </span>

                    <div>
                        <p className="hint">Your balance</p>

                        <p className="balance">
                            {user.credits.toLocaleString()} credits
                            <span className="hint"> · about {Math.floor(user.credits / promptCost)} prompts</span>
                        </p>
                    </div>
                </div>

                <div className="price-grid packs">
                    {creditPacks.map((pack) => (
                        <form key={pack.id} action={buy} className={pack.id === "creator" ? "price-card featured" : "price-card"}>
                            <input type="hidden" name="pack" value={pack.id} />

                            {pack.id === "creator" && <span className="badge">Recommended</span>}

                            <h3>{pack.name}</h3>

                            <p className="price">{formatPrice(pack.price)}</p>

                            <ul>
                                <li><Check size={16} /> {pack.credits.toLocaleString()} credits</li>
                                <li><Check size={16} /> {pack.credits / promptCost} prompts</li>
                                <li><Check size={16} /> About {formatPrice(pack.price / (pack.credits / promptCost))} per prompt</li>
                                <li><Check size={16} /> Credits never expire</li>
                            </ul>

                            <button className={pack.id === "creator" ? "button" : "button ghost"}>Buy {pack.name}</button>
                        </form>
                    ))}
                </div>

                <p className="secure-note">
                    <Lock size={14} /> Secure checkout by Stripe. Your card details never reach our servers.
                </p>

                <Link href="/dashboard" className="back-link">
                    <ArrowLeft size={16} /> Back to the studio
                </Link>
            </main>
        </CreditsProvider>
    )
}
