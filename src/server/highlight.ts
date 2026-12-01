import type { Code } from "#domain/content"
import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

const highlighter = createHighlighterCore({
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    langs: [
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/vue.mjs"),
        import("shiki/langs/svelte.mjs"),
        import("shiki/langs/css.mjs"),
        import("shiki/langs/bash.mjs"),
        import("shiki/langs/kotlin.mjs"),
        import("shiki/langs/swift.mjs")
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true })
})

/** A language that isn't loaded is drawn as plain text. */
export const highlight = async (text: string, lang: string): Promise<Code> => {
    const shiki = await highlighter
    const known = shiki.getLoadedLanguages().includes(lang) ? lang : "text"
    const tokens = shiki.codeToTokensWithThemes(text, {
        lang: known,
        themes: { light: "github-light", dark: "github-dark" }
    })
    return {
        text,
        lines: tokens.map((line) =>
            line.map((token) => ({
                text: token.content,
                light: token.variants.light?.color ?? "inherit",
                dark: token.variants.dark?.color ?? "inherit"
            }))
        )
    }
}
