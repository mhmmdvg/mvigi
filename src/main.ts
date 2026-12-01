import { fetchPage, layerPages } from "#lib/pages"
import { Router } from "@effect/ui"
import { BrowserRouter, HtmlHydrate } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { App } from "./App.ts"
import { AppRoute } from "./routes.ts"

const state = JSON.parse(document.getElementById("state")!.textContent!)

const Main = HtmlHydrate.hydrate(App, Router.props(AppRoute), document.getElementById("app")!, state).pipe(
    Layer.provide([BrowserRouter.layer({ routes: AppRoute }), layerPages(fetchPage)])
)

Layer.launch(Main).pipe(Effect.runFork)
