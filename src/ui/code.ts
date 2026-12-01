import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Code } from "#domain/content"
import { Button } from "#ui/button"
import { CopyText, WaitBeforeReset } from "#ui/copy"
import { CheckIcon, ClipboardIcon } from "#ui/icons"

const CodeMessage = UiSchema.TaggedEnum({
    ClickedCopy: {},
    CompletedCopyText: { copied: Schema.Boolean },
    CompletedWaitBeforeReset: {}
})

/** Highlighted code with a copy button. */
export const CodeBlock = Html.component({
    name: "CodeBlock",
    props: Schema.Struct({ code: Code }),
    model: Schema.Struct({ copied: Schema.Boolean }),
    message: CodeMessage,
    restore: false
}).make({
    init: () => ({ copied: false }),
    update: {
        ClickedCopy: ($) =>
            $.run(
                CopyText.make({ text: $.props.code.text }).pipe(
                    Command.map((copied) => CodeMessage.CompletedCopyText({ copied }))
                )
            ),
        CompletedCopyText: ($, { copied }) =>
            copied
                ? $.evolve({ copied: true }).run(
                      WaitBeforeReset.make({ millis: 2000 }).pipe(
                          Command.map(() => CodeMessage.CompletedWaitBeforeReset())
                      )
                  )
                : $.model,
        CompletedWaitBeforeReset: ($) => $.evolve({ copied: false })
    },
    view: (h, model) =>
        h.div
            .class("not-prose relative h-fit w-full overflow-hidden rounded-lg bg-[#f7f7f7] dark:bg-[#101010]")
            .children(
                h.pre
                    .class("no-scrollbar w-full min-w-0 overflow-x-auto py-4 pl-6 text-sm")
                    .attr("tabindex", "0")
                    .children(
                        h.code.class("block w-fit min-w-full pr-6").children(
                            h.props.code.lines.map((line, index) =>
                                h.span.key(String(index)).children(
                                    line.map((token, i) =>
                                        h.span
                                            .key(String(i))
                                            .class("text-(--light) dark:text-(--dark)")
                                            .style({ "--light": token.light, "--dark": token.dark })
                                            .children(token.text)
                                    ),
                                    "\n"
                                )
                            )
                        )
                    ),
                h.div.class(
                    "pointer-events-none absolute top-0 right-0 h-full w-12 bg-linear-to-r from-transparent to-[#f7f7f7] dark:to-[#101010]"
                ),
                Button(h, {
                    class: "absolute top-2 right-2 size-8 text-primary",
                    onPress: CodeMessage.ClickedCopy()
                })
                    .attr("aria-label", "Copy code")
                    .children(model.copied ? CheckIcon(h, "size-3.5") : ClipboardIcon(h, "size-3.5"))
            )
})
