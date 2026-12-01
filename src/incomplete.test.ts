import { expect, test } from "bun:test"
import { Router } from "@effect/ui"
import { HtmlServer } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { cacheControl } from "../scripts/vercel.js"
import { App } from "./App.ts"
import { ContentError } from "./domain/content.ts"
import { Content } from "./queries/content.ts"
import { AppRoute } from "./routes.ts"

const keeps = async (url: string, answer: Effect.Effect<any, ContentError>) => {
    const services = Layer.merge(
        Router.memory({ routes: AppRoute, url }),
        Layer.succeed(Content, Content.of({ list: () => answer, detail: () => answer }))
    )
    const page = await Effect.runPromise(
        HtmlServer.renderToHtml(App, Router.props(AppRoute), { budget: "50 millis" }).pipe(Effect.provide(services))
    )
    return cacheControl(200, page.html) !== "no-store"
}

// The real pages, so a marker that's written differently than it's looked for fails here.
for (const url of ["/", "/blog", "/projects", "/more", "/blog/a", "/labs/dock"])
    test(`${url} isn't kept while it waits for Notion`, async () => {
        expect(await keeps(url, Effect.never)).toBe(false)
    })

test("Home isn't kept without its projects, and is with them", async () => {
    expect(await keeps("/", Effect.fail(new ContentError({ reason: "down" })))).toBe(false)
    expect(await keeps("/", Effect.succeed([]))).toBe(true)
})
