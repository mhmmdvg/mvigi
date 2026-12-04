import type { ContentError } from "#domain/content"
import { ListJobs, ListPosts, ListProjects } from "#queries/content"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { CareerCard, Notice, PostCard, ProjectCard } from "#ui/cards"
import { SectionTitle } from "#ui/paragraph"
import { MagneticList } from "#ui/magnetic-list"
import { CardsSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"
import { AppRoute } from "../routes.ts"

const Section = <M, A extends { readonly title: string; readonly date: string }>(
    h: Html.H<M>,
    options: {
        readonly title: string
        readonly href?: string
        readonly step: number
        /** How many to expect, for a list that shows them all with their dates. */
        readonly rows?: number
        readonly items: AsyncResult.AsyncResult<ReadonlyArray<A>, ContentError>
        readonly card: (item: A) => View.Input<M>
    }
) =>
    h.section.class("flex flex-col space-y-2").children(
        BlurFade(h, options.step).children(SectionTitle(h, options.title, options.href)),
        Swap(h, {
            key: options.title,
            loading: AsyncResult.isInitial(options.items),
            skeleton: () =>
                CardsSkeleton(h, {
                    count: options.rows ?? 3,
                    class: "-translate-y-1.5 space-y-2",
                    date: options.rows !== undefined
                }),
            content: [
                AsyncResult.match(options.items, {
                    onInitial: () => null,
                    onFailure: () => Notice(h, "failed", "This section couldn't be loaded"),
                    onSuccess: ({ value }) =>
                        value.length === 0
                            ? h.p.class("px-2 text-sm text-muted-foreground").children("Nothing here yet")
                            : MagneticList(
                                  h,
                                  "flex flex-col space-y-2",
                                  value.map((item, i) =>
                                      h.div
                                          .key(String(i))
                                          .children(
                                              BlurFade(h, options.step + 1 + i * 1.25).children(options.card(item))
                                          )
                                  )
                              )
                })
            ]
        })
    )

export const More = Html.component({
    name: "More",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: {
        posts: { query: ListPosts, args: () => ({ limit: 3 }) },
        projects: { query: ListProjects, args: () => ({ limit: 3 }) },
        career: { query: ListJobs, args: () => ({}) }
    }
}).make({
    init: () => ({}),
    update: {},
    head: () => pageHead({ title: "More", description: "More resources", path: "/more" }),
    view: (h) =>
        h.div.class("flex flex-col space-y-12").children(
            Section(h, {
                title: "What i wrote?",
                href: AppRoute.Blog.href(),
                step: 1,
                items: h.queries.posts,
                card: (item) => PostCard(h, item)
            }),
            Section(h, {
                title: "Last Project",
                href: AppRoute.Projects.href(),
                step: 3,
                items: h.queries.projects,
                card: (item) => ProjectCard(h, item)
            }),
            Section(h, {
                title: "Career Path",
                rows: 6,
                step: 5,
                items: h.queries.career,
                card: (item) => CareerCard(h, item)
            })
        )
})
