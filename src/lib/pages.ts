import { ContentError, Detail, Job, PostItem, Project } from "#domain/content"
import { Content, GetDetail, ListJobs, ListPosts, ListProjects } from "#queries/content"
import { Effect, Layer, Schema } from "effect"
import { AppRoute } from "../routes.ts"

/*
 * The browser's source of content: the pages themselves. Going to a page asks the server for that page, drawn, and
 * takes the data it was drawn with, so there's no API beside the pages to call.
 *
 * It reads the state the server puts in a page for hydration. That format is Effect UI's own, and this is the only
 * place that knows it: `~query` holds `[args, 0 for a success, value, time]` for each query. `pages.test.ts` fails
 * if it ever changes.
 */

const State = Schema.fromJsonString(
    Schema.Struct({ "~query": Schema.Record(Schema.String, Schema.Array(Schema.Unknown)) })
)

const unavailable = new ContentError({ reason: "Content is unavailable" })

/** The answer a page was drawn with, or undefined if it was drawn without one. */
export const answerIn = (html: string, query: string, args: object): unknown => {
    const json = /<script type="application\/json" id="state">(.*?)<\/script>/s.exec(html)?.[1]
    if (json === undefined) return undefined
    const entries = Schema.decodeUnknownSync(State)(json)["~query"][query] ?? []
    const found = entries.find((entry) => Array.isArray(entry) && entry[0] === JSON.stringify(args) && entry[1] === 0)
    return Array.isArray(found) ? found[2] : undefined
}

/** `fetchPage` gives a page's HTML, or rejects. */
export const layerPages = (fetchPage: (path: string) => Promise<string>) =>
    Layer.sync(Content, () => {
        // A page with several queries asks for itself several times at once. One request answers them all.
        const loading = new Map<string, Promise<string>>()
        const load = (path: string) => {
            const page = loading.get(path) ?? fetchPage(path).finally(() => loading.delete(path))
            loading.set(path, page)
            return page
        }
        const ask = <A>(path: string, query: { readonly key: string }, args: object, schema: Schema.Codec<A, any>) =>
            Effect.tryPromise({ try: () => load(path), catch: () => unavailable }).pipe(
                Effect.flatMap((html) =>
                    Effect.try({
                        try: () => Schema.decodeUnknownSync(schema)(answerIn(html, query.key, args)),
                        catch: () => unavailable
                    })
                ),
                // The server may have given up waiting for Notion and sent the page's skeleton.
                Effect.retry({ times: 2 })
            )
        const some = (limit: number | null, path: string) => (limit === null ? path : AppRoute.More.href())
        return Content.of({
            posts: (limit) => ask(some(limit, AppRoute.Blog.href()), ListPosts, { limit }, Schema.Array(PostItem)),
            projects: (limit) =>
                ask(some(limit, AppRoute.Projects.href()), ListProjects, { limit }, Schema.Array(Project)),
            jobs: ask(AppRoute.More.href(), ListJobs, {}, Schema.Array(Job)),
            detail: (kind, slug) =>
                ask(
                    (kind === "Blog" ? AppRoute.Post : AppRoute.Lab).href({ params: { slug } }),
                    GetDetail,
                    { kind, slug },
                    Schema.NullOr(Detail)
                )
        })
    })

/** A missing post is a page too (404), and says so in its state. Only a failure has nothing to read. */
export const fetchPage = async (path: string): Promise<string> => {
    const response = await fetch(path, { headers: { accept: "text/html" } })
    if (response.status >= 500) throw new Error(`The server answered ${response.status}`)
    return response.text()
}
