import { expect, test } from "bun:test"
import { toBlock, toEntry } from "./notion.ts"

const run = (text: string, href: string | null = null) => ({
    plain_text: text,
    href,
    annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false }
})

test("an entry with empty Notion properties still maps", () => {
    expect(toEntry({ id: "1", properties: { title: { title: [] }, Link: { rich_text: [] } } })).toMatchObject({
        title: "",
        link: "",
        date: "",
        endDate: null
    })
})

test("a link that could run script is dropped", async () => {
    const rich_text = [run("ok", "https://a.dev"), run("bad", "javascript:alert(1)")]
    const block = await toBlock({ type: "paragraph", paragraph: { rich_text } })
    expect(block.runs.map((run) => run.href)).toEqual(["https://a.dev", null])
})

test("code is highlighted, and an unknown language is plain text", async () => {
    for (const language of ["typescript", "cobol"]) {
        const block = await toBlock({ type: "code", code: { language, rich_text: [run("const a = 1")] } })
        expect(block.code!.lines[0]!.map((token) => token.text).join("")).toBe("const a = 1")
    }
})
