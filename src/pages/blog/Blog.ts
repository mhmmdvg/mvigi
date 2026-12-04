import { ListPosts } from "#queries/content"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { StatePage } from "#ui/not-found"
import { BackToMore, PostRow } from "#ui/cards"
import { MagneticList } from "#ui/magnetic-list"
import { PostRowsSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"

export const Blog = Html.component({
    name: "Blog",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { items: { query: ListPosts, args: () => ({ limit: null }) } }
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
            BackToMore(h),
            BlurFade(h, 1).children(h.h1.class("px-2 text-muted-foreground").children("My Blog")),
            Swap(h, {
                key: "posts",
                loading: AsyncResult.isInitial(h.queries.items),
                skeleton: () => PostRowsSkeleton(h),
                content: [
                    AsyncResult.match(h.queries.items, {
                        onInitial: () => null,
                        onFailure: () => StatePage(h, "failed", "This page couldn't be loaded"),
                        onSuccess: ({ value: items }) =>
                            items.length === 0
                                ? StatePage(h, "empty", "No posts yet")
                                : MagneticList(
                                      h,
                                      "flex flex-col",
                                      items.map((item, i) =>
                                          h.div
                                              .key(String(i))
                                              .children(
                                                  BlurFade(h, 4 + i * 1.25, { side: true }).children(PostRow(h, item))
                                              )
                                      )
                                  )
                    })
                ]
            })
        )
})
