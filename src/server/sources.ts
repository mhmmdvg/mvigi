import type { Framework, Sources } from "#domain/content"
import type { LabSlug } from "#lib/labs"
import { highlight } from "./highlight.ts"

const snippets = import.meta.glob<string>("/snippets/*/*", { query: "?raw", import: "default", eager: true })
// The Effect UI tab shows the code that's running on the page.
const running = import.meta.glob<string>("/src/ui/labs/*.ts", { query: "?raw", import: "default", eager: true })

const read = (files: Record<string, string>, path: string) => {
    const text = files[path]
    if (text === undefined) throw new Error(`${path} is missing`)
    return text.trim()
}

const all = async (slug: LabSlug): Promise<Sources> => {
    const snippet = (framework: Framework, extension: string) =>
        highlight(read(snippets, `/snippets/${slug}/${framework}.${extension}`), extension)
    const [react, vue, svelte, effect] = await Promise.all([
        snippet("react", "tsx"),
        snippet("vue", "vue"),
        snippet("svelte", "svelte"),
        highlight(read(running, `/src/ui/labs/${slug}.ts`), "typescript")
    ])
    return { react, vue, svelte, effect }
}

// The files never change while the server runs, so each is highlighted once.
const cache = new Map<LabSlug, Promise<Sources>>()

export const labSources = (slug: LabSlug): Promise<Sources> => {
    const sources = cache.get(slug) ?? all(slug)
    cache.set(slug, sources)
    return sources
}
