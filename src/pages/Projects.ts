import { ListProjects } from "#queries/content"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { StatePage } from "#ui/not-found"
import { BackToMore, ProjectCard } from "#ui/cards"
import { MagneticList } from "#ui/magnetic-list"
import { CardsSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"

export const Projects = Html.component({
    name: "Projects",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { items: { query: ListProjects, args: () => ({ limit: null }) } }
}).make({
    init: () => ({}),
    update: {},
    head: () => pageHead({ title: "Project", description: "MVIGI Project", path: "/projects" }),
    view: (h) =>
        h.section.class("flex flex-col space-y-3").children(
            BackToMore(h),
            BlurFade(h, 1).children(h.h1.class("px-2 font-medium").children("My Project")),
            Swap(h, {
                key: "projects",
                loading: AsyncResult.isInitial(h.queries.items),
                skeleton: () => CardsSkeleton(h, { count: 8, class: "translate-x-1.5 space-y-3", date: true }),
                content: [
                    AsyncResult.match(h.queries.items, {
                        onInitial: () => null,
                        onFailure: () => StatePage(h, "failed", "This page couldn't be loaded"),
                        onSuccess: ({ value: items }) =>
                            items.length === 0
                                ? StatePage(h, "empty", "No projects yet")
                                : MagneticList(
                                      h,
                                      "flex flex-col space-y-3",
                                      items.map((item, i) =>
                                          h.div
                                              .key(String(i))
                                              .children(
                                                  BlurFade(h, 2 + i * 1.25, { side: true }).children(
                                                      ProjectCard(h, item, { date: true })
                                                  )
                                              )
                                      )
                                  )
                    })
                ]
            })
        )
})
