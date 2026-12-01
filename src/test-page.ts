import { Router } from "@effect/ui"
import { HtmlServer } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { App } from "./App.ts"
import { Content } from "./queries/content.ts"
import { AppRoute } from "./routes.ts"

/** A page as the server sends it, drawn from `content`. For tests. */
export const renderPage = async (url: string, content: Content["Service"]): Promise<string> => {
    const services = Layer.merge(Router.memory({ routes: AppRoute, url }), Layer.succeed(Content, content))
    const page = await Effect.runPromise(
        HtmlServer.renderToHtml(App, Router.props(AppRoute), { budget: "50 millis" }).pipe(Effect.provide(services))
    )
    return HtmlServer.document("<html><head></head><body><!--app-html--></body></html>", page)
}
