import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tooltip } from "@effect/ui-kit"
import { Schema } from "effect"
import { baseUrl } from "#lib/site"
import { buttonVariants } from "#ui/button"
import { CopyText, WaitBeforeReset } from "#ui/copy"
import { ArrowLeftIcon, CheckIcon, CopyIcon, TwitterIcon } from "#ui/icons"

const Tip = Schema.Literals(["copy", "twitter"])

const ShareBarMessage = UiSchema.TaggedEnum({
    ClickedCopy: {},
    CompletedCopyText: { copied: Schema.Boolean },
    CompletedWaitBeforeReset: {},
    RequestedOpenTooltip: { tip: Tip },
    RequestedCloseTooltip: { tip: Tip }
})

const popup = "rounded-md border bg-popover px-3 py-1.5 text-xs text-foreground"

/** The top of a detail page: the way back, and the share buttons. */
export const ShareBar = Html.component({
    name: "ShareBar",
    props: Schema.Struct({
        back: Schema.String,
        backLabel: Schema.String,
        title: Schema.String,
        path: Schema.String
    }),
    model: Schema.Struct({ copied: Schema.Boolean, tip: Schema.NullOr(Tip) }),
    message: ShareBarMessage,
    restore: false
}).make({
    init: () => ({ copied: false, tip: null }),
    update: {
        ClickedCopy: ($) =>
            $.run(
                CopyText.make({ text: null }).pipe(
                    Command.map((copied) => ShareBarMessage.CompletedCopyText({ copied }))
                )
            ),
        CompletedCopyText: ($, { copied }) =>
            copied
                ? $.evolve({ copied: true }).run(
                      WaitBeforeReset.make({ millis: 1000 }).pipe(
                          Command.map(() => ShareBarMessage.CompletedWaitBeforeReset())
                      )
                  )
                : $.model,
        CompletedWaitBeforeReset: ($) => $.evolve({ copied: false }),
        RequestedOpenTooltip: ($, { tip }) => $.evolve({ tip }),
        RequestedCloseTooltip: ($, { tip }) => $.evolve({ tip: (open) => (open === tip ? null : open) })
    },
    view: (h, model) => {
        const emits = (tip: typeof Tip.Type) => ({
            RequestedOpen: () => ShareBarMessage.RequestedOpenTooltip({ tip }),
            RequestedClose: () => ShareBarMessage.RequestedCloseTooltip({ tip })
        })
        const round = buttonVariants({ class: "rounded-full" })
        const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(h.props.title)}&url=${encodeURIComponent(baseUrl + h.props.path)}`
        return h.div.class("mb-12 flex flex-row items-center justify-between").children(
            h.a
                .class("flex flex-row items-center space-x-2")
                .attr("href", h.props.back)
                .children(ArrowLeftIcon(h, "size-4"), h.span.class("text-sm").children(h.props.backLabel)),
            h.div.class("flex flex-row items-center space-x-2").children(
                Tooltip(h, {
                    key: "copy",
                    props: { open: model.tip === "copy" },
                    onEmit: emits("copy"),
                    view: (tooltip) =>
                        h.div.children(
                            tooltip
                                .trigger(h.button.class(round))
                                .attr("aria-label", "copy-link")
                                .on("click", ShareBarMessage.ClickedCopy())
                                .children(model.copied ? CheckIcon(h, "size-3.5") : CopyIcon(h, "size-3.5")),
                            tooltip.positioner(h.div).children(tooltip.popup(h.div.class(popup)).children("Copy Link"))
                        )
                }),
                Tooltip(h, {
                    key: "twitter",
                    props: { open: model.tip === "twitter" },
                    onEmit: emits("twitter"),
                    view: (tooltip) =>
                        h.div.children(
                            tooltip
                                .trigger(h.a.class(round))
                                .attrs({
                                    href: tweet,
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    "aria-label": "share-on-twitter"
                                })
                                .children(TwitterIcon(h, "size-3.5")),
                            tooltip
                                .positioner(h.div)
                                .children(tooltip.popup(h.div.class(popup)).children("Share on Twitter"))
                        )
                })
            )
        )
    }
})
