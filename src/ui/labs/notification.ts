import { UiSchema } from "@effect/ui"
import { Html, HtmlSubscription } from "@effect/ui/html"
import { Schema } from "effect"

const NotificationMessage = UiSchema.TaggedEnum({ PressedCard: {}, PressedDocument: {} })

export const NotificationLab = Html.component({
    name: "NotificationLab",
    model: Schema.Struct({ show: Schema.Boolean }),
    message: NotificationMessage
}).make({
    init: () => ({ show: false }),
    update: {
        PressedCard: ($) => $.evolve({ show: true }),
        PressedDocument: ($) => $.evolve({ show: false })
    },
    // Captured, so it hears a press before the card does and the card has the last word.
    subscriptions: ({ model }) => [
        model.show && HtmlSubscription.onDocument("mousedown", NotificationMessage.PressedDocument(), { capture: true })
    ],
    view: (h, model) =>
        h.div.class("z-10 flex w-full flex-col space-y-4").children(
            h.div
                .class(
                    "flex min-w-52 cursor-default flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted active:scale-110",
                    model.show && "scale-110"
                )
                .on("mousedown", NotificationMessage.PressedCard())
                .children(
                    h.div
                        .class("flex items-center gap-x-3 px-4 pt-3 pb-2")
                        .children(
                            h.img
                                .class("size-6 shrink-0 rounded-full bg-muted")
                                .attrs({ src: "https://github.com/mhmmdvg.png", alt: "" }),
                            h.div
                                .class("flex w-full flex-col")
                                .children(
                                    h.div
                                        .class("flex w-full flex-row items-center justify-between")
                                        .children(
                                            h.p.class("text-sm font-medium text-foreground").children("Mhmmdvg"),
                                            h.p.class("text-sm text-muted-foreground").children("19m ago")
                                        ),
                                    h.p.class("text-sm text-accent-foreground").children("Follow you!")
                                )
                        )
                ),
            model.show &&
                h.div
                    .class(
                        "flex w-20 animate-fade-in cursor-pointer flex-row items-center space-x-1 self-center overflow-hidden rounded-lg border bg-card p-1 transition-all hover:bg-muted"
                    )
                    .children(
                        h.p("Share"),
                        h.svg
                            .class("size-4")
                            .attrs({
                                viewBox: "0 0 24 24",
                                fill: "none",
                                stroke: "currentColor",
                                "stroke-width": "2",
                                "stroke-linecap": "round",
                                "stroke-linejoin": "round",
                                "aria-hidden": "true"
                            })
                            .children(h.path.attr("d", "M9 14 4 9l5-5"), h.path.attr("d", "M20 20v-7a4 4 0 0 0-4-4H4"))
                    )
        )
})
