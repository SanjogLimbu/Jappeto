"use client"

import { createContext, useContext, useState } from "react"

//

type Credits = [number, React.Dispatch<React.SetStateAction<number>>]

const CreditsContext = createContext<Credits | null>(null)

//

// Shared so the header balance updates as the studio spends credits.
export function CreditsProvider({ initial, children }: { initial: number, children: React.ReactNode }) {
    const state = useState(initial)

    return <CreditsContext.Provider value={state}>{children}</CreditsContext.Provider>
}

export function useCredits() {
    const credits = useContext(CreditsContext)

    if (!credits) {
        throw new Error("useCredits must be used inside CreditsProvider")
    }


    return credits
}
