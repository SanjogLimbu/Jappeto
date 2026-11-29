"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Coins, LogOut, Plus } from "lucide-react"
import { useCredits } from "@/components/credits"
import { promptCost, uploadCost } from "@/lib/credits"

//

type Props = {
    email: string
    image?: string | null
    logOut: () => Promise<void>
}

//

export default function AccountMenu({ email, image, logOut }: Props) {
    const [credits] = useCredits()
    const [open, setOpen] = useState(false)
    const menu = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) {
            return
        }


        function close(event: MouseEvent | KeyboardEvent) {
            if (event instanceof KeyboardEvent ? event.key === "Escape" : !menu.current?.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        document.addEventListener("mousedown", close)
        document.addEventListener("keydown", close)

        return () => {
            document.removeEventListener("mousedown", close)
            document.removeEventListener("keydown", close)
        }
    }, [open])

    return (
        <div className="header-actions">
            <Link href="/credits" className="credit-balance" title={`${promptCost} credits per prompt, ${uploadCost} per upload`}>
                <Coins size={15} /> {credits}
                <span className="credit-label"> credits</span>
            </Link>

            <div className="account" ref={menu}>
                <button
                    type="button"
                    className="avatar"
                    onClick={() => setOpen((current) => !current)}
                    aria-expanded={open}
                    aria-haspopup="menu"
                    aria-label="Account"
                >
                    {image ? <img src={image} alt="" /> : email[0].toUpperCase()}
                </button>

                {open && (
                    <div className="account-menu" role="menu">
                        <div className="account-info">
                            <p className="account-email">{email}</p>

                            <p>
                                {credits} credit{credits === 1 ? "" : "s"} left
                            </p>
                        </div>

                        <Link href="/credits" className="account-item" role="menuitem">
                            <Plus size={15} /> Buy credits
                        </Link>

                        <form action={logOut}>
                            <button className="account-item" role="menuitem">
                                <LogOut size={15} /> Log out
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    )
}
