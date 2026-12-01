import { fetchPage, layerPages } from "#lib/pages"
import { Router } from "@effect/ui"
import { BrowserRouter, HtmlHydrate } from "@effect/ui/html"
import { Effect } from "effect"
import { App } from "./App.ts"
import { AppRoute } from "./routes.ts"

const state = JSON.parse(document.getElementById("state")!.textContent!)

const main = Effect.gen(function* () {
    const root = yield* HtmlHydrate.hydrateEffect(App, Router.props(AppRoute), document.getElementById("app")!, state)
    yield* root.adopted
    // After the next paint, so the transition's first frame isn't the one hydration took.
    requestAnimationFrame(() => requestAnimationFrame(() => (document.documentElement.dataset.ready = "")))
    return yield* Effect.never
}).pipe(Effect.scoped, Effect.provide([BrowserRouter.layer({ routes: AppRoute }), layerPages(fetchPage)]))

Effect.runFork(main)
