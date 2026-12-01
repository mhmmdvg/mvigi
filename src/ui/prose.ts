import type { View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import type { Block, Run } from "#domain/content"
import { CodeBlock } from "#ui/code"

type Node<M> = View.Content<M> | null

const Text = <M>(h: Html.H<M>, runs: ReadonlyArray<Run>) =>
    runs.map((run, index) => {
        const text = h.span
            .key(String(index))
            .class(
                run.bold && "font-semibold",
                run.italic && "italic",
                run.strike && "line-through",
                run.underline && "underline"
            )
            .children(run.code ? h.code(run.text) : run.text)
        return run.href === null ? text : h.a.key(String(index)).attr("href", run.href).children(text)
    })

/** One Notion block. `key` is its place in the document. */
const One = <M>(h: Html.H<M>, block: Block, key: string): Node<M> => {
    const text = Text(h, block.runs)
    const inner = Blocks(h, block.children, key)
    switch (block.type) {
        case "heading_1":
            return h.h1.key(key).children(text)
        case "heading_2":
            return h.h2.key(key).children(text)
        case "heading_3":
            return h.h3.key(key).children(text)
        case "quote":
        case "callout":
            return h.blockquote.key(key).children(text, inner)
        case "divider":
            return h.hr.key(key)
        case "to_do":
            return h.p.key(key).children(block.checked ? "☑ " : "☐ ", text)
        case "toggle":
            return h.details.key(key).children(h.summary(text), inner)
        case "code":
            return block.code === null
                ? null
                : h.div.key(key).children(CodeBlock(h, { key, props: { code: block.code } }))
        case "image":
            return block.url === null
                ? null
                : h.img
                      .key(key)
                      .attrs({ src: block.url, alt: block.runs.map((run) => run.text).join(""), loading: "lazy" })
        case "bulleted_list_item":
        case "numbered_list_item":
            return h.li.key(key).children(text, inner)
        default:
            return block.url !== null
                ? h.p.key(key).children(h.a.attr("href", block.url).children(block.url))
                : h.div.key(key).children(h.p(text), inner)
    }
}

/** Notion lists its items as siblings, so neighbouring items of one kind share a list. */
const Blocks = <M>(h: Html.H<M>, blocks: ReadonlyArray<Block>, path: string): ReadonlyArray<Node<M>> => {
    const out: Array<Node<M>> = []
    for (let i = 0; i < blocks.length; i++) {
        const { type } = blocks[i]!
        const key = `${path}.${i}`
        if (type !== "bulleted_list_item" && type !== "numbered_list_item") {
            out.push(One(h, blocks[i]!, key))
            continue
        }
        const items: Array<Node<M>> = []
        for (; blocks[i]?.type === type; i++) items.push(One(h, blocks[i]!, `${path}.${i}`))
        i--
        const list = type === "bulleted_list_item" ? h.ul : h.ol
        out.push(list.key(key).children(items))
    }
    return out
}

/** A page's Notion blocks. */
export const Prose = <M>(h: Html.H<M>, blocks: ReadonlyArray<Block>) =>
    h.div
        .class(
            "prose prose-sm leading-normal text-foreground marker:text-muted-foreground prose-headings:text-sm prose-headings:font-normal [&_:is(h1,h2,h3)_span]:font-normal prose-headings:text-muted-foreground prose-p:text-foreground prose-a:text-foreground prose-strong:text-foreground prose-code:text-sm prose-code:text-foreground prose-blockquote:border-border prose-blockquote:text-sm prose-blockquote:text-foreground prose-li:text-foreground prose-li:marker:text-muted-foreground prose-hr:border-border"
        )
        .children(Blocks(h, blocks, "block"))
