import { GetDetail } from "#queries/content"
import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { formatMonth } from "#lib/format"
import { labs } from "#lib/labs"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { NotFound, StatePage } from "#ui/not-found"
import { CodeBlock } from "#ui/code"
import { CodeTabs } from "#ui/code-tabs"
import { Lab } from "#ui/lab"
import { LabsCard } from "#ui/labs-card"
import { Paragraph } from "#ui/paragraph"
import { Prose } from "#ui/prose"
import { LabSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"
import { ShareBar } from "#ui/share-bar"
import { AppRoute } from "../../routes.ts"

const framed = "mt-2 rounded-xl border p-2"

// Called in the view: a link prints under the Router's base.
const back = () => ({ href: AppRoute.Labs.href(), label: "back" })

export const LabPage = Html.component({
    name: "LabPage",
    props: Schema.Struct({ slug: Schema.String }),
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { detail: { query: GetDetail, args: ({ props }) => ({ kind: "Labs" as const, slug: props.slug }) } }
}).make({
    init: () => ({}),
    update: {},
    head: ({ props, queries }) => {
        const entry = AsyncResult.isSuccess(queries.detail) ? queries.detail.value?.entry : undefined
        const title = entry?.title ?? "Labs"
        return pageHead({
            title,
            description: entry?.description ?? "",
            path: `/labs/${props.slug}`,
            image: title,
            type: "article"
        })
    },
    view: (h) =>
        Swap(h, {
            key: "lab",
            loading: AsyncResult.isInitial(h.queries.detail),
            skeleton: () => LabSkeleton(h, back()),
            content: [
                AsyncResult.match(h.queries.detail, {
                    onInitial: () => null,
                    onFailure: () => StatePage(h, "failed", "This lab couldn't be loaded"),
                    onSuccess: ({ value: detail }) => {
                        const lab = labs.find((lab) => lab.slug === detail?.entry.slug)
                        if (!detail || !lab) return NotFound(h, "This component could not be found")
                        return h.article.class("space-y-7").children(
                            BlurFade(h, 1).children(
                                ShareBar(h, {
                                    props: {
                                        back: back().href,
                                        backLabel: back().label,
                                        title: lab.name,
                                        path: `/labs/${lab.slug}`
                                    }
                                })
                            ),
                            BlurFade(h, 3, { heavy: true }).children(
                                Paragraph(h, {
                                    title: detail.entry.title,
                                    subtitle: formatMonth(detail.entry.date, "numeric", "long"),
                                    children: [
                                        h.div
                                            .class("space-y-4")
                                            .children(
                                                BlurFade(h, 4).children(
                                                    detail.blocks.some(
                                                        (block) => block.type !== "paragraph" || block.runs.length > 0
                                                    )
                                                        ? Prose(h, detail.blocks)
                                                        : h.p(detail.entry.description)
                                                ),
                                                BlurFade(h, 5, { heavy: true }).children(
                                                    LabsCard(h, { size: "large", children: [Lab(h, lab.slug)] })
                                                )
                                            )
                                    ]
                                })
                            ),
                            detail.sources &&
                                BlurFade(h, 6, { heavy: true }).children(
                                    Paragraph(h, {
                                        title: "Code",
                                        children: [
                                            h.div
                                                .class(framed)
                                                .children(CodeTabs(h, { props: { sources: detail.sources } }))
                                        ]
                                    })
                                ),
                            detail.css &&
                                BlurFade(h, 8, { heavy: true }).children(
                                    Paragraph(h, {
                                        title: "Add this to your Tailwind CSS:",
                                        children: [
                                            h.div
                                                .class(framed)
                                                .children(CodeBlock(h, { key: "css", props: { code: detail.css } }))
                                        ]
                                    })
                                )
                        )
                    }
                })
            ]
        })
})
