import { expect, test } from "bun:test"
import { Effect } from "effect"
import { ContentError } from "#domain/content"
import { Content } from "#queries/content"
import { renderPage } from "../test-page.ts"
import { layerPages } from "./pages.ts"

const post = { title: "A </script> post", slug: "a", date: "2024-01-01" }
const project = { title: "P", description: "d", date: "2024-01-01", link: "https://p.example" }
const job = { title: "J", description: "d", date: "2024-01-01", endDate: null }
const text = { text: "<b>", href: null, bold: false, italic: false, strike: false, underline: false, code: false }
const block = { type: "paragraph", runs: [text], url: null, code: null, checked: false, children: [] }
const found = { entry: { ...post, description: "d" }, blocks: [block], sources: null, css: null }

const server = Content.of({
    posts: (limit) => Effect.succeed(Array.from({ length: limit ?? 5 }, () => post)),
    projects: (limit) => Effect.succeed(Array.from({ length: limit ?? 5 }, () => project)),
    jobs: Effect.succeed([job]),
    detail: (_, slug) => Effect.succeed(slug === "a" ? found : null)
})

/** What the browser gets from the real pages, and which pages it asked for. */
const browse = async <A>(use: (content: Content["Service"]) => Effect.Effect<A, ContentError>, from = server) => {
    const asked: Array<string> = []
    const pages = layerPages((path) => {
        asked.push(path)
        return renderPage(path, from)
    })
    const answer = await Effect.runPromise(
        Effect.gen(function* () {
            return yield* use(yield* Content)
        }).pipe(Effect.result, Effect.provide(pages))
    )
    return { answer, asked }
}

// These read pages drawn by the real app, so a change to Effect UI's state format fails here.
test("the browser reads every answer from a page the server drew", async () => {
    const get = async (use: Parameters<typeof browse>[0]) => (await browse<any>(use as any)).answer
    expect(await get((c) => c.posts(null))).toMatchObject({ _tag: "Success", success: Array(5).fill(post) })
    expect(await get((c) => c.posts(3))).toMatchObject({ _tag: "Success", success: Array(3).fill(post) })
    expect(await get((c) => c.projects(null))).toMatchObject({ _tag: "Success", success: Array(5).fill(project) })
    expect(await get((c) => c.projects(3))).toMatchObject({ _tag: "Success", success: Array(3).fill(project) })
    expect(await get((c) => c.jobs)).toMatchObject({ _tag: "Success", success: [job] })
    expect(await get((c) => c.detail("Blog", "a"))).toMatchObject({ _tag: "Success", success: found })
    expect(await get((c) => c.detail("Labs", "a"))).toMatchObject({ _tag: "Success", success: found })
    expect(await get((c) => c.detail("Blog", "missing"))).toMatchObject({ _tag: "Success", success: null })
})

test("a page with three queries is asked for once", async () => {
    const all = (c: Content["Service"]) => Effect.all([c.posts(3), c.projects(3), c.jobs], { concurrency: "unbounded" })
    expect((await browse(all)).asked).toEqual(["/more"])
})

test("a page without its answer is a failure, after trying again", async () => {
    const down = { ...server, posts: () => Effect.never }
    const { answer, asked } = await browse((c) => c.posts(null), down)
    expect(answer._tag).toBe("Failure")
    expect(asked.length).toBe(3)
})

test("rows that look the same don't break a page", async () => {
    for (const url of ["/", "/blog", "/projects", "/more"])
        expect(await renderPage(url, server)).not.toContain('data-page="failed"')
    expect((await renderPage("/more", server)).split("P</h3>").length - 1).toBe(3)
})
