import type { MetadataRoute } from "next"

//

const siteUrl = "https://jappeto.com"

//

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: siteUrl, changeFrequency: "weekly", priority: 1 },
        { url: `${siteUrl}/signup`, changeFrequency: "monthly", priority: 0.8 },
        { url: `${siteUrl}/login`, changeFrequency: "monthly", priority: 0.5 }
    ]
}
