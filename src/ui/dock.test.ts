import { test } from "bun:test"
import { HtmlLocator, HtmlScene } from "@effect/ui/html/testing"
import { Locator } from "@effect/ui/testing"
import { Dock } from "#ui/dock"

const names = ["Home", "Labs", "More"]
const link = (name: string) => Locator.attr("aria-label", name)
const marked = (s: ReturnType<typeof HtmlScene.start<typeof Dock>>, name: string | null) => {
    for (const other of names) s.expect(link(other)).toHaveAttribute("aria-current", other === name ? "page" : false)
}

for (const [path, name] of [
    ["/", "Home"],
    ["/labs", "Labs"],
    ["/more", "More"]
] as const)
    test(`the dock marks ${name} as the page at ${path}`, () => {
        marked(HtmlScene.start(Dock, { path, hidden: false }), name)
    })

test("the dock marks nothing on a page that isn't in it", () => {
    marked(HtmlScene.start(Dock, { path: "/labs/dock", hidden: false }), null)
})

test("a hidden dock is out of reach, and a shown one isn't", () => {
    const hidden = HtmlScene.start(Dock, { path: "/labs/dock", hidden: true })
    hidden.expect(Locator.attr("inert")).toHaveCount(1)
    hidden.expect(HtmlLocator.role("navigation", { name: "Main" })).toBeAbsent()
    const shown = HtmlScene.start(Dock, { path: "/", hidden: false })
    shown.expect(Locator.attr("inert")).toBeAbsent()
    shown.expect(HtmlLocator.role("navigation", { name: "Main" })).toExist()
})
