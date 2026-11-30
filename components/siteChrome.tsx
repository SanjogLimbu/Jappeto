import Link from "next/link"
import Brand from "@/components/brand"
import { HeaderActions, SessionLink } from "@/components/sessionLinks"

//

const nav = [
    { href: "/#features", label: "Features" },
    { href: "/#pricing", label: "Pricing" },
    { href: "/docs", label: "Docs" },
    { href: "/#faq", label: "FAQ" }
]

const guides = [
    { href: "/text-to-motion", label: "Text to motion" },
    { href: "/animate-custom-rig", label: "Custom rigs" },
    { href: "/mixamo-alternative", label: "Mixamo alternative" },
    { href: "/docs", label: "Docs" }
]

//

// Header for the public pages.
export function SiteHeader() {
    return (
        <header className="header site-header wrap">
            <Brand />

            <nav className="site-nav" aria-label="Main">
                {nav.map((item) => (
                    <Link key={item.href} href={item.href}>{item.label}</Link>
                ))}
            </nav>

            <HeaderActions />
        </header>
    )
}

export function SiteFooter() {
    return (
        <footer className="footer wrap">
            <Brand />

            <nav aria-label="Footer">
                <Link href="/#pricing">Pricing</Link>

                {guides.map((item) => (
                    <Link key={item.href} href={item.href}>{item.label}</Link>
                ))}

                <SessionLink href="/login" signedIn={["/dashboard", "Studio"]}>Log in</SessionLink>
            </nav>

            <p>© {new Date().getFullYear()} Jappeto</p>
        </footer>
    )
}
