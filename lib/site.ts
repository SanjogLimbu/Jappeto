import type { Metadata } from "next"

//

// The canonical host. The apex domain redirects here.
export const siteUrl = "https://www.jappeto.com"

export const heroPoster = "/media/hero-run-poster.jpg"

//

type PageInfo = {
    title: string
    description: string
    path: string
    // Skips the "| Jappeto" title template
    absolute?: boolean
}

// Title, description, canonical and share tags for an indexable page.
export function pageMetadata({ title, description, path, absolute = false }: PageInfo): Metadata {
    return {
        title: absolute ? { absolute: title } : title,
        description,
        alternates: { canonical: path },
        openGraph: { title, description, url: path, siteName: "Jappeto", type: "website", locale: "en_US" },
        twitter: { card: "summary_large_image", title, description }
    }
}
