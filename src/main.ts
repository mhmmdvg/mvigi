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
    // Three frames on: the browser is still catching up with hydration in the second, and a transition that starts
    // there drops its first frames (measured: 5 on Home, 2 from the third).
    const start = (frames: number) =>
        requestAnimationFrame(() => {
            if (frames > 1) start(frames - 1)
            else document.documentElement.dataset.ready = ""
        })
    start(3)
    return yield* Effect.never
}).pipe(Effect.scoped, Effect.provide([BrowserRouter.layer({ routes: AppRoute }), layerPages(fetchPage)]))

Effect.runFork(main)
