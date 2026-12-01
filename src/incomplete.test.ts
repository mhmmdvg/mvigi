import { expect, test } from "bun:test"
import { Effect } from "effect"
import { cacheControl } from "../scripts/vercel.js"
import { ContentError } from "./domain/content.ts"
import { Content } from "./queries/content.ts"
import { renderPage } from "./test-page.ts"

const keeps = async (url: string, answer: Effect.Effect<any, ContentError>) => {
    const content = Content.of({ posts: () => answer, projects: () => answer, jobs: answer, detail: () => answer })
    return cacheControl(200, await renderPage(url, content)) !== "no-store"
}

// The real pages, so a marker that's written differently than it's looked for fails here.
for (const url of ["/", "/blog", "/projects", "/more", "/blog/a", "/labs/dock"])
    test(`${url} isn't kept while it waits for Notion`, async () => {
        expect(await keeps(url, Effect.never)).toBe(false)
    })

test("Home isn't kept without its projects, and is with them", async () => {
    expect(await keeps("/", Effect.fail(new ContentError({ reason: "down" })))).toBe(false)
    expect(await keeps("/", Effect.succeed([]))).toBe(true)
})
