import type { Prisma } from "@prisma/client"

//

export const promptCost = 10
export const uploadCost = 5

// Prices are in US cents, about $0.15 per prompt rounded to whole prompts.
export const creditPacks = [
    { id: "starter", name: "Starter", credits: 330, price: 499 },
    { id: "creator", name: "Creator", credits: 670, price: 999 },
    { id: "studio", name: "Studio", credits: 1670, price: 2499 }
]

//

// Keep in sync with the User.credits default in schema.prisma.
export const freeCredits = 35

export function formatPrice(cents: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100)
}

// Only decrements when the balance covers the cost, so concurrent requests can't overdraw it.
export async function spendCredits(tx: Prisma.TransactionClient, userId: string, amount: number) {
    const { count } = await tx.user.updateMany({
        where: { id: userId, credits: { gte: amount } },
        data: { credits: { decrement: amount } }
    })

    return count > 0
}
