import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"
import { credentialsSchema } from "@/lib/validation"

//

export async function POST(request: Request) {
    const parsed = credentialsSchema.safeParse(await request.json().catch(() => null))

    if (!parsed.success) {
        return NextResponse.json(
            { error: "Enter a valid email and password (8–72 bytes)." },
            { status: 400 }
        )
    }


    const { email, password } = parsed.data

    try {
        await db.user.create({
            data: { email, passwordHash: await hash(password, 12) }
        })

        return NextResponse.json({ ok: true }, { status: 201 })
    }
    catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return NextResponse.json(
                { error: "An account already exists for this email." },
                { status: 409 }
            )
        }


        return NextResponse.json(
            { error: "Unable to create account." },
            { status: 500 }
        )
    }
}
