import { readFile } from "node:fs/promises"
import type { Plugin } from "vite"
import { type LabSlug, labs } from "../src/lib/labs.ts"
import { highlight } from "../src/server/highlight.ts"

const id = "virtual:lab-code"

/** A lab's code in each framework. The Effect UI tab shows the file that's running on the page. */
const files = (slug: LabSlug) => ({
    react: [`snippets/${slug}/react.tsx`, "tsx"],
    vue: [`snippets/${slug}/vue.vue`, "vue"],
    svelte: [`snippets/${slug}/svelte.svelte`, "svelte"],
    effect: [`src/ui/labs/${slug}.ts`, "typescript"]
})

/**
 * Highlights the labs' code while building, as `virtual:lab-code`. Doing it on the first request took a cold
 * server seconds, and the code can't change until the next build anyway.
 */
export const labCode = (): Plugin => ({
    name: "lab-code",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    async load(source) {
        if (source !== `\0${id}`) return undefined
        const code = await Promise.all(
            labs.map(async (lab) => {
                const sources = await Promise.all(
                    Object.entries(files(lab.slug)).map(async ([framework, [path, lang]]) => {
                        this.addWatchFile(`${process.cwd()}/${path}`)
                        return [framework, await highlight((await readFile(path!, "utf8")).trim(), lang!)]
                    })
                )
                const css = lab.css === null ? null : await highlight(lab.css, "css")
                return [lab.slug, { sources: Object.fromEntries(sources), css }]
            })
        )
        // Parsing one string is quicker than evaluating thousands of object literals.
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(Object.fromEntries(code)))})`
    }
})
