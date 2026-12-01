import { expect, test } from "bun:test"
import { cacheControl, withCache } from "./vercel.js"

const answer = (body, init, method = "GET") =>
    withCache(async () => new Response(body, init))(new Request("http://localhost/", { method }))
const html = { "content-type": "text/html; charset=utf-8" }
const kept = async (response) => (await response).headers.get("cache-control") !== "no-store"

test("a complete page is kept, for less than the hour a Notion file link lasts", async () => {
    expect(await kept(answer("<p>ok</p>", { headers: html }))).toBe(true)
    const [fresh, stale] = cacheControl(200, "")
        .match(/(?<=s-maxage=|revalidate=)\d+/g)
        .map(Number)
    expect(fresh + stale).toBeLessThan(3600)
})

test("incomplete pages, errors, redirects, missing pages and HEAD aren't kept", async () => {
    expect(await kept(answer(`<div data-incomplete="true">`, { headers: html }))).toBe(false)
    for (const status of [301, 404, 500]) expect(await kept(answer("", { status, headers: html }))).toBe(false)
    expect(await kept(answer(null, { headers: html }, "HEAD"))).toBe(false)
})

test("the answer itself is unchanged", async () => {
    const page = await answer("<p>héllo</p>", { status: 404, headers: { ...html, "x-test": "1" } })
    expect([page.status, page.headers.get("x-test"), await page.text()]).toEqual([404, "1", "<p>héllo</p>"])
    const png = new Uint8Array([137, 80, 0, 255])
    const image = await answer(png, { headers: { "content-type": "image/png" } })
    expect(new Uint8Array(await image.arrayBuffer())).toEqual(png)
})
