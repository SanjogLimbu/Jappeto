import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/site"

//

// Bump a page's date when its content changes.
const pages = [
    { path: "", updated: "2026-11-30" },
    { path: "/text-to-motion", updated: "2026-11-30" },
    { path: "/animate-custom-rig", updated: "2026-11-30" },
    { path: "/mixamo-alternative", updated: "2026-11-30" },
    { path: "/docs", updated: "2026-11-30" },
    { path: "/signup", updated: "2026-11-30" }
]

//

export default function sitemap(): MetadataRoute.Sitemap {
    return pages.map(({ path, updated }) => ({ url: `${siteUrl}${path}`, lastModified: updated }))
}
