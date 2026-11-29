import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { compare } from "bcryptjs"
import { db } from "@/lib/db"
import { credentialsSchema } from "@/lib/validation"

//

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: {
        ...PrismaAdapter(db),
        // Users have no name column, and OAuth access tokens aren't needed, so only the rest is stored.
        createUser({ email, emailVerified, image }) {
            return db.user.create({
                data: { email, emailVerified, image }
            })
        },
        async linkAccount({ userId, type, provider, providerAccountId }) {
            await db.account.create({
                data: { userId, type, provider, providerAccountId }
            })
        }
    },
    session: { strategy: "jwt" },
    pages: { signIn: "/login" },
    callbacks: {
        // Expose the user id so API routes don't have to look it up by email.
        session({ session, token }) {
            if (token.sub) {
                session.user.id = token.sub
            }


            return session
        }
    },
    providers: [
        GitHub,
        Google,
        Credentials({
            credentials: { email: {}, password: {} },
            async authorize(input) {
                const parsed = credentialsSchema.safeParse(input)

                if (!parsed.success) {
                    return null
                }


                const user = await db.user.findUnique({
                    where: { email: parsed.data.email }
                })

                const valid = await compare(
                    parsed.data.password,
                    user?.passwordHash ?? "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxB6R4VwW5nqkFvNqZQZQZQZQZe"
                )


                if (!user?.passwordHash || !valid) {
                    return null
                }


                return { id: user.id, email: user.email }
            }
        })
    ]
})
