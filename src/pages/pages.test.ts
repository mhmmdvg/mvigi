import { expect, test } from "bun:test"
import { Effect } from "effect"
import { ContentError } from "#domain/content"
import { labs } from "#lib/labs"
import { Content } from "#queries/content"
import { renderPage } from "../test-page.ts"

const post = { title: "Post One", slug: "a", date: "2024-01-01" }
const project = { title: "Project One", description: "pd", date: "2024-01-01", link: "https://p.example" }
const job = { title: "Job One", description: "jd", date: "2024-01-01", endDate: null }
const found = { entry: { ...post, description: "d" }, blocks: [], sources: null, css: null }

const content = Content.of({
    posts: () => Effect.succeed([post]),
    projects: () => Effect.succeed([project]),
    jobs: Effect.succeed([job]),
    detail: (_, slug) => Effect.succeed(slug === "a" ? found : null)
})

const page = (url: string) => renderPage(url, content)
const dockHidden = (html: string) => /<div[^>]*\binert\b/.test(html)
const backToMore = (html: string) => /<a[^>]*href="\/more"[^>]*>(?:(?!<\/a>)[\s\S])*back/.test(html)

// What each page must show, drawn from `content`.
const pages = {
    "/": ["Muhammad Vikri", "Project One"],
    "/labs": labs.map((lab) => lab.name),
    "/more": ["Post One", "Project One", "Job One"],
    "/blog": ["My Blog", "Post One"],
    "/projects": ["My Project", "Project One"],
    "/blog/a": ["Post One", "back to all post"],
    "/nothing": ["This page could not be found"]
}

for (const [url, texts] of Object.entries(pages))
    test(`${url} shows its content`, async () => {
        const html = await page(url)
        for (const text of texts) expect(html).toContain(text)
        expect(html).not.toContain('data-page="failed"')
    })

test("the dock shows on the main pages and on a missing page", async () => {
    for (const url of ["/", "/labs", "/more", "/nothing"]) expect(dockHidden(await page(url))).toBe(false)
})

test("the dock hides on pages with their own way back", async () => {
    for (const url of ["/blog", "/projects", "/blog/a", "/labs/dock"]) expect(dockHidden(await page(url))).toBe(true)
})

test("Blog and Projects lead back to More", async () => {
    expect(backToMore(await page("/blog"))).toBe(true)
    expect(backToMore(await page("/projects"))).toBe(true)
    expect(backToMore(await page("/"))).toBe(false)
})

test("a post that doesn't exist says so", async () => {
    expect(await page("/blog/missing")).toContain('data-page="missing"')
})

test("a page that can't load its content says so", async () => {
    const down = Content.of({ ...content, posts: () => Effect.fail(new ContentError({ reason: "down" })) })
    expect(await renderPage("/blog", down)).toContain('data-page="failed"')
})

test("the Labs page draws every lab's component, not only its name", async () => {
    const html = await page("/labs")
    // Something each component draws, which nothing else on the page has.
    const drawn = { dock: 'aria-label="Profile"', marquee: "@leerob", notification: "Follow you!" }
    for (const lab of labs) expect(html).toContain(drawn[lab.slug])
})

test("an empty list says so, and is not marked missing or failed", async () => {
    const empty = Content.of({ ...content, posts: () => Effect.succeed([]) })
    const html = await renderPage("/blog", empty)
    expect(html).toContain("No posts yet")
    expect(html).not.toContain("data-page=")
})
