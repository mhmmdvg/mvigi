import { Head } from "@effect/ui"
import { HtmlHead } from "@effect/ui/html"

export const baseUrl = "https://mvigi.vercel.app"

/** A page's title, description, Open Graph and Twitter tags. */
export const pageHead = (page: {
    readonly title: string
    readonly description: string
    readonly path: string
    readonly image?: string
    readonly type?: "website" | "article"
}) => {
    const image = `${baseUrl}/api/og${page.image ? `?title=${encodeURIComponent(page.image)}` : ""}`
    return [
        Head.title(page.title),
        HtmlHead.meta({ name: "description", content: page.description }),
        HtmlHead.meta({ property: "og:title", content: page.title }),
        HtmlHead.meta({ property: "og:description", content: page.description }),
        HtmlHead.meta({ property: "og:url", content: baseUrl + page.path }),
        HtmlHead.meta({ property: "og:site_name", content: "MVigi" }),
        HtmlHead.meta({ property: "og:locale", content: "en-US" }),
        HtmlHead.meta({ property: "og:type", content: page.type ?? "website" }),
        HtmlHead.meta({ property: "og:image", content: image }),
        HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
        HtmlHead.meta({ name: "twitter:title", content: page.title }),
        HtmlHead.meta({ name: "twitter:description", content: page.description }),
        HtmlHead.meta({ name: "twitter:image", content: image }),
        HtmlHead.meta({ name: "robots", content: "index, follow" }),
        HtmlHead.meta({
            name: "googlebot",
            content: "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
        })
    ]
}
