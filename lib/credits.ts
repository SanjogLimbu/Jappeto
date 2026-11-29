import type { Prisma } from "@prisma/client"

//

export const promptCost = 10
export const uploadCost = 5

//

// Only decrements when the balance covers the cost, so concurrent requests can't overdraw it.
export async function spendCredits(tx: Prisma.TransactionClient, userId: string, amount: number) {
    const { count } = await tx.user.updateMany({
        where: { id: userId, credits: { gte: amount } },
        data: { credits: { decrement: amount } }
    })

    return count > 0
}
