import { GetDetail } from "#queries/content"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { NotFound, StatePage } from "#ui/not-found"
import { Prose } from "#ui/prose"
import { PostSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"
import { ShareBar } from "#ui/share-bar"
import { AppRoute } from "../../routes.ts"

// Called in the view: a link prints under the Router's base.
const back = () => ({ href: AppRoute.Blog.href(), label: "back to all post" })

export const Post = Html.component({
    name: "Post",
    props: Schema.Struct({ slug: Schema.String }),
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { detail: { query: GetDetail, args: ({ props }) => ({ kind: "Blog" as const, slug: props.slug }) } }
}).make({
    init: () => ({}),
    update: {},
    head: ({ props, queries }) => {
        const title = (AsyncResult.isSuccess(queries.detail) && queries.detail.value?.entry.title) || "Blog"
        return pageHead({
            title,
            description: `Read more about "${title}" on my blog. 🚀`,
            path: `/blog/${props.slug}`,
            image: title,
            type: "article"
        })
    },
    view: (h) =>
        Swap(h, {
            key: "post",
            loading: AsyncResult.isInitial(h.queries.detail),
            skeleton: () => PostSkeleton(h, back()),
            content: [
                AsyncResult.match(h.queries.detail, {
                    onInitial: () => null,
                    onFailure: () => StatePage(h, "failed", "This post couldn't be loaded"),
                    onSuccess: ({ value: post }) =>
                        post === null
                            ? NotFound(h, "This post could not be found")
                            : h.article.class("space-y-7").children(
                                  BlurFade(h, 1).children(
                                      ShareBar(h, {
                                          props: {
                                              back: back().href,
                                              backLabel: back().label,
                                              title: post.entry.title,
                                              path: `/blog/${post.entry.slug}`
                                          }
                                      })
                                  ),
                                  h.div
                                      .class("space-y-4")
                                      .children(
                                          BlurFade(h, 3).children(
                                              h.h1
                                                  .class("text-2xl font-semibold tracking-tight text-balance")
                                                  .children(post.entry.title)
                                          ),
                                          BlurFade(h, 4).children(Prose(h, post.blocks))
                                      )
                              )
                })
            ]
        })
})
