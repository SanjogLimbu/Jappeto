import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import type Stripe from "stripe"
import { db } from "@/lib/db"
import { stripe } from "@/lib/stripe"

//

// Stripe retries webhooks, so the unique session id makes granting credits happen once.
async function grantCredits(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId
    const credits = Number(session.metadata?.credits)

    if (!userId || !credits) {
        return
    }


    try {
        await db.$transaction([
            db.purchase.create({
                data: {
                    stripeSessionId: session.id,
                    credits,
                    amount: session.amount_total ?? 0,
                    currency: session.currency ?? "usd",
                    userId
                }
            }),
            db.user.update({
                where: { id: userId },
                data: { credits: { increment: credits } }
            })
        ])
    }
    catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
            throw error
        }
    }
}

//

export async function POST(request: Request) {
    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(
            await request.text(),
            request.headers.get("stripe-signature") ?? "",
            process.env.STRIPE_WEBHOOK_SECRET ?? ""
        )
    }
    catch {
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }


    // Delayed methods like bank debits complete unpaid and confirm later.
    if (
        (event.type === "checkout.session.completed" && event.data.object.payment_status === "paid") ||
        event.type === "checkout.session.async_payment_succeeded"
    ) {
        await grantCredits(event.data.object)
    }


    return NextResponse.json({ received: true })
}
