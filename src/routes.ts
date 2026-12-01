import { Route } from "@effect/ui"
import { Schema } from "effect"

export const AppRoute = Route.union({
    Home: Route.make("/"),
    Labs: Route.make("/labs"),
    Lab: Route.make("/labs/:slug", { params: { slug: Schema.String } }),
    Blog: Route.make("/blog"),
    Post: Route.make("/blog/:slug", { params: { slug: Schema.String } }),
    Projects: Route.make("/projects"),
    More: Route.make("/more"),
    NotFound: Route.make("/*")
})
