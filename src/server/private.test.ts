import { afterEach, beforeEach, expect, test } from "bun:test"
import { Effect } from "effect"
import { Content } from "#queries/content"
import { renderPage } from "../test-page.ts"

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`
const row = (n: number, category: string, slug: string, status = "Live") => ({
    id: id(n),
    category,
    status,
    properties: {
        title: { title: [{ plain_text: `T-${slug}` }] },
        Description: { rich_text: [{ plain_text: `D-${slug}` }] },
        Slug: { formula: { string: slug } },
        Date: { date: { start: "2024-01-01", end: null } },
        Link: { rich_text: [{ plain_text: "https://p.example" }] }
    }
})
const database = [
    row(1, "Blog", "post"),
    row(2, "Blog", "draft", "Draft"),
    row(3, "Career", "job"),
    ...[4, 5, 6, 7, 8].map((n) => row(n, "Project", `project-${n}`))
]

const { fetch } = globalThis
let asked: Array<string> = []

/** A Notion that answers as its filters say. Each test gets its own copy of the module, with nothing kept. */
const content = async (): Promise<Content["Service"]> => {
    const { layerNotion } = await import(`./notion.ts?${Math.random()}`)
    return Effect.runPromise(
        Effect.gen(function* () {
            return yield* Content
        }).pipe(Effect.provide(layerNotion)) as any
    )
}

beforeEach(() => {
    asked = []
    process.env.NOTION_DATABASE_ID = "db"
    globalThis.fetch = (async (url: string, init?: { body?: string }) => {
        asked.push(new URL(url).pathname)
        if (!init?.body) return Response.json({ results: [], next_cursor: null })
        const [category, status] = JSON.parse(init.body).filter.and
        return Response.json({
            results: database.filter(
                (row) => row.category === category.select.equals && row.status === status.status.equals
            )
        })
    }) as any
})
afterEach(() => {
    globalThis.fetch = fetch
    delete process.env.NOTION_DATABASE_ID
})

test("only a live row of the right kind has a page", async () => {
    const { detail } = await content()
    const opens = async (kind: "Blog" | "Labs", slug: string) => (await Effect.runPromise(detail(kind, slug))) !== null
    expect(await opens("Blog", "post")).toBe(true)
    for (const [kind, slug] of [
        ["Blog", "draft"],
        ["Blog", "job"],
        ["Blog", "project-4"],
        ["Labs", "post"],
        ["Blog", ""]
    ] as const)
        expect(await opens(kind, slug)).toBe(false)
})

test("made-up addresses don't reach Notion", async () => {
    const { detail } = await content()
    for (let i = 0; i < 50; i++) await Effect.runPromise(detail("Blog", `made-up-${i}`))
    expect(asked.length).toBe(1)
})

test("pages share what Notion answered, and a failure isn't kept", async () => {
    const service = await content()
    const answering = globalThis.fetch
    globalThis.fetch = (async () => new Response("", { status: 500 })) as any
    expect((await Effect.runPromise(service.posts(null).pipe(Effect.result)))._tag).toBe("Failure")
    globalThis.fetch = answering
    expect(await Effect.runPromise(service.posts(null))).toHaveLength(1)
    await Promise.all([service.projects(3), service.projects(null)].map((list) => Effect.runPromise(list as any)))
    expect(asked.length).toBe(2)
})

test("pages hold what they show and nothing else", async () => {
    const service = await content()
    for (const url of ["/", "/blog", "/projects", "/more", "/blog/post"]) {
        const html = await renderPage(url, service)
        expect(html).not.toContain("00000000-0000")
        expect(html).not.toContain("draft")
    }
    const home = await renderPage("/", service)
    expect(home).toContain("T-project-6")
    expect(home).not.toContain("T-project-7")
    expect(home).not.toContain("T-post")
})
