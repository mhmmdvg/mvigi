import {
    type Block,
    ContentError,
    type Detail,
    type Entry,
    type Job,
    type Kind,
    type PostItem,
    type Project,
    type Run
} from "#domain/content"
import { labs } from "#lib/labs"
import { Content } from "#queries/content"
import { Effect, Layer } from "effect"

const notion = async (path: string, body?: object): Promise<any> => {
    const response = await fetch(`${process.env.NOTION_API_URL ?? "https://api.notion.com"}/v1/${path}`, {
        method: body ? "POST" : "GET",
        headers: {
            authorization: `Bearer ${process.env.NOTION_TOKEN}`,
            "notion-version": "2022-06-28",
            "content-type": "application/json"
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    })
    if (!response.ok) throw new Error(`Notion answered ${response.status}`)
    return response.json()
}

const plain = (text: ReadonlyArray<any> | undefined): string => text?.map((part) => part.plain_text).join("") ?? ""

const toPost = ({ properties }: any): PostItem => ({
    title: plain(properties.title?.title),
    slug: properties.Slug?.formula?.string ?? "",
    date: properties.Date?.date?.start ?? ""
})

export const toEntry = (row: any): Entry => ({
    ...toPost(row),
    description: plain(row.properties.Description?.rich_text)
})

const toProject = (row: any): Project => {
    const { slug: _, ...entry } = toEntry(row)
    return { ...entry, link: plain(row.properties.Link?.rich_text) }
}

const toJob = (row: any): Job => {
    const { slug: _, ...entry } = toEntry(row)
    return { ...entry, endDate: row.properties.Date?.date?.end ?? null }
}

/** Notion text is authored content, so only links that can't run script become links. */
const safeUrl = (url: unknown): string | null =>
    typeof url === "string" && /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : null

const toRun = (part: any): Run => ({
    text: part.plain_text,
    href: safeUrl(part.href),
    bold: part.annotations.bold,
    italic: part.annotations.italic,
    strike: part.annotations.strikethrough,
    underline: part.annotations.underline,
    code: part.annotations.code
})

/** Loaded only for a page that has code: the highlighter and its grammars are big. */
const highlightBlock = async (text: string, lang: string) => (await import("./highlight.ts")).highlight(text, lang)

export const toBlock = async (block: any, children: ReadonlyArray<Block> = []): Promise<Block> => {
    const data = block[block.type] ?? {}
    return {
        type: block.type,
        runs: (data.rich_text ?? data.caption ?? []).map(toRun),
        url: safeUrl(data.url ?? data.external?.url ?? data.file?.url),
        code: block.type === "code" ? await highlightBlock(plain(data.rich_text), data.language) : null,
        checked: data.checked === true,
        children
    }
}

const getBlocks = async (id: string): Promise<ReadonlyArray<Block>> => {
    const results: Array<any> = []
    let cursor: string | null = null
    do {
        const page: any = await notion(`blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`)
        results.push(...page.results)
        cursor = page.next_cursor
    } while (cursor)
    return Promise.all(
        results.map(async (block) => toBlock(block, block.has_children ? await getBlocks(block.id) : []))
    )
}

const query = async (category: string): Promise<ReadonlyArray<any>> => {
    const database = process.env.NOTION_DATABASE_ID
    if (!database) return []
    const { results } = await notion(`databases/${database}/query`, {
        filter: {
            and: [
                { property: "Category", select: { equals: category } },
                { property: "Status", status: { equals: "Live" } }
            ]
        },
        sorts: [{ property: "Date", direction: "descending" }]
    })
    return results
}

/**
 * A category's live rows, asked for at most once a minute. Every page reads from these, a post or a lab included,
 * so a made-up address never reaches Notion, and neither does a draft or a row of another category.
 */
const rows = (() => {
    const kept = new Map<string, { readonly at: number; readonly rows: Promise<ReadonlyArray<any>> }>()
    return (category: "Blog" | "Project" | "Career" | "Labs") => {
        const last = kept.get(category)
        if (last && Date.now() - last.at < 60_000) return last.rows
        const next = { at: Date.now(), rows: query(category) }
        kept.set(category, next)
        // A failure isn't kept, so the next visit asks again.
        next.rows.catch(() => kept.get(category) === next && kept.delete(category))
        return next.rows
    }
})()

const newest = <A>(limit: number | null, items: ReadonlyArray<A>) => items.slice(0, limit ?? items.length)

const detail = async (kind: Kind, slug: string): Promise<Detail | null> => {
    const lab = kind === "Labs" ? labs.find((lab) => lab.slug === slug) : undefined
    const row = (await rows(kind)).find((row) => toPost(row).slug === slug)
    if (slug === "" || (!row && !lab)) return null
    const [blocks, code] = await Promise.all([
        row ? getBlocks(row.id) : [],
        lab ? import("virtual:lab-code").then((labs) => labs.default[lab.slug]) : null
    ])
    const entry = row ? toEntry(row) : labEntry(lab!)
    return { entry, blocks, sources: code?.sources ?? null, css: code?.css ?? null }
}

/** A lab that isn't in Notion yet. */
const labEntry = ({ name, slug, description, date }: (typeof labs)[number]): Entry => ({
    title: name,
    slug,
    description,
    date
})

const attempt = <A>(run: () => Promise<A>) =>
    Effect.tryPromise({ try: run, catch: (cause) => new ContentError({ reason: String(cause) }) }).pipe(
        Effect.tapError((error) => Effect.logError(error.reason)),
        // The reason can reach the page's state, which is public. The log keeps the details.
        Effect.mapError(() => new ContentError({ reason: "Content is unavailable" }))
    )

export const layerNotion = Layer.succeed(
    Content,
    Content.of({
        posts: (limit) => attempt(async () => newest(limit, await rows("Blog")).map(toPost)),
        projects: (limit) => attempt(async () => newest(limit, await rows("Project")).map(toProject)),
        jobs: attempt(async () => (await rows("Career")).map(toJob)),
        detail: (kind, slug) => attempt(() => detail(kind, slug))
    })
)
