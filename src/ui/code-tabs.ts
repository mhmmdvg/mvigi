import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { makeTabs } from "@effect/ui-kit"
import { Schema } from "effect"
import { Framework, Sources } from "#domain/content"
import { CodeBlock } from "#ui/code"

const FrameworkTabs = makeTabs({ value: Framework })

const labels: Record<Framework, string> = { react: "React", vue: "Vue", svelte: "Svelte", effect: "Effect UI" }
const tabs = Framework.literals.map((value) => ({ value }))

const CodeTabsMessage = UiSchema.TaggedEnum({ SelectedFramework: { framework: Framework } })

/** One component's code in each framework. */
export const CodeTabs = Html.component({
    name: "CodeTabs",
    props: Schema.Struct({ sources: Sources }),
    model: Schema.Struct({ framework: Framework }),
    message: CodeTabsMessage
}).make({
    init: () => ({ framework: "react" as const }),
    update: { SelectedFramework: ($, { framework }) => $.evolve({ framework }) },
    view: (h, model) =>
        FrameworkTabs(h, {
            props: { value: model.framework, tabs },
            onEmit: { Selected: ({ value }) => CodeTabsMessage.SelectedFramework({ framework: value }) },
            view: (parts) =>
                parts.root(h.div).children(
                    parts
                        .list(h.div.class("no-scrollbar relative mb-2 flex gap-1 overflow-x-auto"))
                        .attr("aria-label", "Framework")
                        .children(
                            parts.indicator(
                                h.span.class(
                                    "pointer-events-none absolute inset-y-0 left-0 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-primary/10 transition-[translate,width] duration-600 ease-spring"
                                )
                            ),
                            tabs.map(({ value }) =>
                                parts
                                    .tab({
                                        element: h.button.class(
                                            "anim relative z-10 shrink-0 rounded-full px-3 py-1 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset",
                                            value === model.framework ? "text-foreground" : "text-muted-foreground"
                                        ),
                                        value
                                    })
                                    .children(labels[value])
                            )
                        ),
                    tabs.map(({ value }) =>
                        parts
                            .panel({ element: h.div.key(value), value })
                            ?.children(CodeBlock(h, { key: value, props: { code: h.props.sources[value] } }))
                    )
                )
        })
})
