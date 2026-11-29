import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/lib/db"

//

export async function GET() {
    const userId = (await auth())?.user?.id

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }


    const characters = await db.character.findMany({
        where: { userId },
        select: { id: true, name: true, createdAt: true },
        orderBy: { createdAt: "desc" }
    })

    return NextResponse.json(characters)
}
