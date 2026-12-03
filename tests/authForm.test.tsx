import { describe, it, expect, vi, afterEach } from "vitest"
import { authenticate } from "@/components/authForm"
import { signIn } from "next-auth/react"

//

vi.mock("next-auth/react", () => ({
    signIn: vi.fn()
}))

afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetAllMocks()
})

//

describe("Authentication", () => {
    it("should reject account creation for existing email", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
            new Response(
                JSON.stringify({
                    error: "An account already exists for this email."
                }),
                { status: 409 }
            )
        ))

        await expect(
            authenticate(
                "aresofficials@gmail.com",
                "Password123",
                true
            )
        ).rejects.toThrow("An account already exists for this email.")

        expect(signIn).not.toHaveBeenCalled()
    })
})