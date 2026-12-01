import { baseUrl } from "#lib/site"
import { Content } from "#queries/content"
import { layerHttp } from "@effect/ui/html/HtmlServerHttp"
import { Effect, Layer, Schema } from "effect"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { document } from "virtual:@effect/ui/document"
import { App } from "./App.ts"
import { AppRoute } from "./routes.ts"
import { layerNotion } from "./server/notion.ts"
import { ogImage } from "./server/og.ts"

const Pages = layerHttp(App, {
    routes: AppRoute,
    document,
    // Notion can be slow. Past this the page ships its skeleton and the browser fetches.
    budget: "5 seconds",
    status: (route, { failures, html }) =>
        failures.length > 0 || html.includes(`data-page="failed"`)
            ? 500
            : route._tag === "NotFound" || html.includes(`data-page="missing"`)
              ? 404
              : 200
})

const ogParams = HttpRouter.schemaParams(Schema.Struct({ title: Schema.optional(Schema.String) }))

const escapeXml = (text: string) => text.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

// No content API: the browser reads the pages themselves (`lib/pages.ts`).
const Api = HttpRouter.addAll([
    HttpRouter.route(
        "GET",
        "/api/og",
        Effect.gen(function* () {
            const { title } = yield* ogParams
            const image = yield* Effect.promise(() =>
                ogImage(title?.slice(0, 100) ?? "mvigi Frontend Developer").then((response) => response.arrayBuffer())
            )
            return HttpServerResponse.uint8Array(new Uint8Array(image), { contentType: "image/png" })
        })
    ),
    HttpRouter.route(
        "GET",
        "/sitemap.xml",
        Effect.gen(function* () {
            const posts = yield* (yield* Content).posts(null)
            const today = new Date().toISOString().slice(0, 10)
            const urls = [
                ...posts.map((post) => [`/blog/${post.slug}`, post.date] as const),
                ...["", "/labs", "/blog"].map((path) => [path, today] as const)
            ].map(([path, date]) => `<url><loc>${escapeXml(baseUrl + path)}</loc><lastmod>${date}</lastmod></url>`)
            return HttpServerResponse.text(
                `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
                { contentType: "application/xml" }
            )
        })
    )
])

export default Layer.mergeAll(Pages, Api).pipe(HttpRouter.provideRequest(layerNotion), Layer.provide(layerNotion))

export const prerender: ReadonlyArray<string> = []
