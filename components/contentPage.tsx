import Link from "next/link"
import JsonLd from "@/components/jsonLd"
import { SiteFooter, SiteHeader } from "@/components/siteChrome"
import { SessionLink } from "@/components/sessionLinks"
import { freeCredits } from "@/lib/credits"
import { siteUrl } from "@/lib/site"

//

type Props = {
    path: string
    // Short name for the breadcrumb
    name: string
    eyebrow: string
    title: string
    lead: string
    children: React.ReactNode
}

// Layout for the public guide pages: header, breadcrumb, article, sign-up call to action.
export default function ContentPage({ path, name, eyebrow, title, lead, children }: Props) {
    const breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name, item: `${siteUrl}${path}` }
        ]
    }

    return (
        <>
            <JsonLd data={breadcrumb} />

            <SiteHeader />

            <main className="wrap">
                <article className="prose">
                    <nav className="breadcrumb" aria-label="Breadcrumb">
                        <Link href="/">Home</Link> / <span aria-current="page">{name}</span>
                    </nav>

                    <p className="eyebrow">{eyebrow}</p>

                    <h1>{title}</h1>

                    <p className="lead">{lead}</p>

                    {children}
                </article>

                <div className="cta">
                    <h2>Try it on your own character</h2>

                    <p>{freeCredits} free credits when you sign up. No card needed.</p>

                    <SessionLink signedIn={["/dashboard", "Open the studio"]} className="button large" arrow>Start for free</SessionLink>
                </div>
            </main>

            <SiteFooter />
        </>
    )
}
