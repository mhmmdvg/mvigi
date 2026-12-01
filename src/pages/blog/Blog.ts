import { ListContent } from "#queries/content"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { Notice, PostRow } from "#ui/cards"
import { PostRowsSkeleton } from "#ui/skeleton"

export const Blog = Html.component({
    name: "Blog",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { items: { query: ListContent, args: () => ({ category: "Blog" as const }) } }
}).make({
    init: () => ({}),
    update: {},
    head: () =>
        pageHead({
            title: "Blog",
            description: "I'm an enthusiastic Frontend Developer",
            path: "/blog",
            image: "What i wrote? ✍🏻"
        }),
    view: (h) =>
        h.section.class("flex flex-col space-y-3").children(
            BlurFade(h, 1).children(h.h1.class("px-2 text-muted-foreground").children("My Blog")),
            AsyncResult.match(h.queries.items, {
                onInitial: () => PostRowsSkeleton(h),
                onFailure: () => Notice(h, "failed", "This page couldn't be loaded"),
                onSuccess: ({ value: items }) =>
                    h.div
                        .class("flex flex-col")
                        .children(
                            items.map((item, i) =>
                                h.div
                                    .key(item.id)
                                    .children(BlurFade(h, 4 + i * 1.25, { side: true }).children(PostRow(h, item)))
                            )
                        )
            })
        )
})
