import { ListContent } from "#queries/content"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { Notice, ProjectCard } from "#ui/cards"
import { CardsSkeleton } from "#ui/skeleton"

export const Projects = Html.component({
    name: "Projects",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { items: { query: ListContent, args: () => ({ category: "Project" as const }) } }
}).make({
    init: () => ({}),
    update: {},
    head: () => pageHead({ title: "Project", description: "MVIGI Project", path: "/projects" }),
    view: (h) =>
        h.section.class("flex flex-col space-y-3").children(
            BlurFade(h, 1).children(h.h1.class("px-2 font-medium").children("My Project")),
            AsyncResult.match(h.queries.items, {
                onInitial: () => CardsSkeleton(h, { count: 8, class: "translate-x-1.5 space-y-3", date: true }),
                onFailure: () => Notice(h, "failed", "This page couldn't be loaded"),
                onSuccess: ({ value: items }) =>
                    h.div
                        .class("flex flex-col space-y-3")
                        .children(
                            items.map((item, i) =>
                                h.div
                                    .key(item.id)
                                    .children(
                                        BlurFade(h, 2 + i * 1.25, { side: true }).children(
                                            ProjectCard(h, item, { date: true })
                                        )
                                    )
                            )
                        )
            })
        )
})
