import { expect, test } from "bun:test"
import { existsSync } from "node:fs"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Effect } from "effect"
import { labs } from "#lib/labs"
import { DockLab } from "#ui/labs/dock"
import { NotificationLab } from "#ui/labs/notification"
import { Content } from "#queries/content"
import { renderPage } from "../../test-page.ts"

const button = (name: string) => HtmlLocator.role("button", { name })

test("the dock lab starts on Home and moves its highlight to the item clicked", () => {
    const s = HtmlScene.start(DockLab, {})
    s.expect(button("Home"))
        .toHaveAttribute("aria-pressed", "true")
        .expect(button("Profile"))
        .toHaveAttribute("aria-pressed", "false")
    s.click(button("Profile"))
        .expect(button("Profile"))
        .toHaveAttribute("aria-pressed", "true")
        .expect(button("Home"))
        .toHaveAttribute("aria-pressed", "false")
        .expect(Locator.and(Locator.tag("li"), Locator.attr("aria-hidden", "true")))
        .toHaveStyle({ transform: "translateX(120px)" })
})

test("the notification lab shows Share when its card is pressed, and hides it on a press elsewhere", () => {
    const s = HtmlScene.start(NotificationLab, {})
    s.expect(Locator.text("Share")).toBeAbsent()
    s.fire(Locator.text("Follow you!"), "mousedown")
    s.expect(Locator.text("Share")).toExist()
    s.fireDocument("mousedown").expect(Locator.text("Share")).toBeAbsent()
})

const detail = (slug: string) => ({
    entry: { title: slug, slug, date: "2024-08-28", description: "d" },
    blocks: [],
    sources: null,
    css: null
})
const content = Content.of({
    posts: () => Effect.succeed([]),
    projects: () => Effect.succeed([]),
    jobs: Effect.succeed([]),
    detail: (_, slug) => Effect.succeed(labs.some((lab) => lab.slug === slug) ? detail(slug) : null)
})

test("the marquee lab repeats its cards three times, and screen readers hear them once", async () => {
    const page = await renderPage("/labs/marquee", content)
    expect(page.split("@leerob").length - 1).toBe(3)
    expect(page.match(/aria-hidden="false"[^>]*animate-marquee|animate-marquee[^>]*aria-hidden="false"/g)).toHaveLength(
        1
    )
})

for (const lab of labs) {
    test(`${lab.name} has its code in every framework`, () => {
        for (const file of ["react.tsx", "vue.vue", "svelte.svelte"])
            expect(existsSync(`snippets/${lab.slug}/${file}`)).toBe(true)
        expect(existsSync(`src/ui/labs/${lab.slug}.ts`)).toBe(true)
    })

    test(`${lab.name} draws on its page`, async () => {
        const page = await renderPage(`/labs/${lab.slug}`, content)
        expect(page).toContain(lab.name)
        expect(page).not.toContain('data-page="missing"')
        expect(page).not.toContain('data-page="failed"')
    })
}

test("every lab has a different slug", () => {
    expect(new Set(labs.map((lab) => lab.slug)).size).toBe(labs.length)
})

test("a lab that doesn't exist says so", async () => {
    expect(await renderPage("/labs/nope", content)).toContain("This component could not be found")
})
