import type { Metadata } from "next"
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google"
import JsonLd from "@/components/jsonLd"
import { siteUrl } from "@/lib/site"
import "./globals.css"

//

const sans = IBM_Plex_Sans({
    subsets: ["latin"],
    weight: ["400", "500", "600"],
    variable: "--font-sans"
})

const mono = IBM_Plex_Mono({
    subsets: ["latin"],
    weight: ["400", "500"],
    variable: "--font-mono",
    preload: false
})

//

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title: {
        default: "Jappeto: Text-to-Motion AI Animation for Your 3D Rigs",
        template: "%s | Jappeto"
    },
    description: "Animate 3D characters by describing what they do.",
    applicationName: "Jappeto"
}

const organization = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": `${siteUrl}/#organization`,
            name: "Jappeto",
            url: `${siteUrl}/`,
            logo: `${siteUrl}/apple-icon`
        },
        {
            "@type": "WebSite",
            "@id": `${siteUrl}/#website`,
            name: "Jappeto",
            url: `${siteUrl}/`,
            inLanguage: "en",
            publisher: { "@id": `${siteUrl}/#organization` }
        }
    ]
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${sans.variable} ${mono.variable}`}>
            <body>
                <JsonLd data={organization} />

                {children}
            </body>
        </html>
    )
}
