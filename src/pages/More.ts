import type { ContentError, Entry } from "#domain/content"
import { ListContent } from "#queries/content"
import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { CareerCard, Notice, PostCard, ProjectCard } from "#ui/cards"
import { SectionTitle } from "#ui/paragraph"
import { CardsSkeleton } from "#ui/skeleton"
import { AppRoute } from "../routes.ts"

const Section = <M>(
    h: Html.H<M>,
    options: {
        readonly title: string
        readonly href?: string
        readonly step: number
        /** How many to expect, for a list that shows them all with their dates. */
        readonly rows?: number
        readonly items: AsyncResult.AsyncResult<ReadonlyArray<Entry>, ContentError>
        readonly card: (item: Entry) => View.Input<M>
    }
) =>
    h.section.class("flex flex-col space-y-2").children(
        BlurFade(h, options.step).children(SectionTitle(h, options.title, options.href)),
        AsyncResult.match(options.items, {
            onInitial: () =>
                CardsSkeleton(h, {
                    count: options.rows ?? 3,
                    class: "-translate-y-1.5 space-y-2",
                    date: options.rows !== undefined
                }),
            onFailure: () => Notice(h, "failed", "This section couldn't be loaded"),
            onSuccess: ({ value }) =>
                h.div
                    .class("flex flex-col space-y-2")
                    .children(
                        value.map((item, i) =>
                            h.div
                                .key(item.id)
                                .children(BlurFade(h, options.step + 1 + i * 1.25).children(options.card(item)))
                        )
                    )
        })
    )

const top = (items: AsyncResult.AsyncResult<ReadonlyArray<Entry>, ContentError>) =>
    AsyncResult.map(items, (entries) => entries.slice(0, 3))

export const More = Html.component({
    name: "More",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: {
        posts: { query: ListContent, args: () => ({ category: "Blog" as const }) },
        projects: { query: ListContent, args: () => ({ category: "Project" as const }) },
        career: { query: ListContent, args: () => ({ category: "Career" as const }) }
    }
}).make({
    init: () => ({}),
    update: {},
    head: () => pageHead({ title: "MVIGI", description: "MVIGI", path: "/more" }),
    view: (h) =>
        h.div.class("flex flex-col space-y-12").children(
            Section(h, {
                title: "What i wrote?",
                href: AppRoute.Blog.href(),
                step: 1,
                items: top(h.queries.posts),
                card: (item) => PostCard(h, item)
            }),
            Section(h, {
                title: "Last Project",
                href: AppRoute.Projects.href(),
                step: 3,
                items: top(h.queries.projects),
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
