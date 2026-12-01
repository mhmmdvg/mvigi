// The Vercel function's entry. `vercel-output.ts` copies it beside the server bundle.

// How long Vercel may serve an answer: fresh for a minute, then the old copy while a new one loads, up to 45 more.
// Under an hour in all, because links to files uploaded to Notion expire after one.
const cached = "public, max-age=0, s-maxage=60, stale-while-revalidate=2700"

/** A page still showing a skeleton, or missing a section Notion couldn't give, marks itself `data-incomplete`. */
export const cacheControl = (status, html) =>
    status === 200 && !html?.includes(`data-incomplete="true"`) ? cached : "no-store"

/**
 * No page takes a query. Vercel keeps a copy per query, so a made-up one would skip the cache every time. Only the
 * social image has one, its title.
 */
const hasStrayQuery = (url) =>
    url.search !== "" && !(url.pathname === "/api/og" && [...url.searchParams.keys()].join() === "title")

/** Wraps the server's handler so every answer says how long it may be kept. */
export const withCache = (handler) => async (request) => {
    const url = new URL(request.url)
    if (hasStrayQuery(url))
        // One slash: `//host` would send the visitor to another site.
        return new Response(null, {
            status: 308,
            headers: { location: url.pathname.replace(/^\/+/, "/"), "cache-control": "no-store" }
        })
    const response = await handler(request)
    const isPage = response.headers.get("content-type")?.startsWith("text/html") ?? false
    const html = isPage ? await response.text() : undefined
    const headers = new Headers(response.headers)
    // A HEAD answer has no page to look at, so it never decides what is kept.
    headers.set("cache-control", request.method === "HEAD" ? "no-store" : cacheControl(response.status, html))
    return new Response(html ?? response.body, { status: response.status, headers })
}

const serve = withCache(async (request) => (await import("./index.js")).handler(request))
export const GET = serve
export const HEAD = serve
