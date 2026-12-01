import type { View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { ArrowRightIcon } from "#ui/icons"

const ArrowLink = <M>(h: Html.H<M>, href: string, label: string) =>
    h.a
        .class("rounded-md p-1 transition-all hover:bg-primary/5")
        .attrs({ href, "aria-label": label })
        .children(ArrowRightIcon(h, "size-4"))

/**
 * A titled block of text. The title is muted so the text stands out, unless a subtitle makes it the
 * name of one item. `page` marks the title of the whole page.
 */
export const Paragraph = <M, C extends View.Children<M>>(
    h: Html.H<M>,
    options: {
        readonly title: string
        readonly subtitle?: string
        readonly page?: boolean
        readonly href?: string
        readonly children: C
    }
) =>
    h.div
        .class("anim flex flex-col space-y-1")
        .children(
            h.div
                .class("flex flex-row items-center justify-between")
                .children(
                    h.div
                        .class("flex flex-col")
                        .children(
                            options.subtitle !== undefined
                                ? h.h1.class("font-medium").children(options.title)
                                : options.page === true
                                  ? h.h1.class("font-medium text-muted-foreground").children(options.title)
                                  : h.h2.class("text-muted-foreground").children(options.title),
                            options.subtitle !== undefined &&
                                h.p.class("text-sm text-muted-foreground").children(options.subtitle)
                        ),
                    options.href !== undefined && ArrowLink(h, options.href, options.title)
                ),
            h.div.class("flex flex-col empty:hidden").children(options.children)
        )

/** A section's heading, with a link to the rest of it. */
export const SectionTitle = <M>(h: Html.H<M>, title: string, href?: string) =>
    h.div
        .class("flex flex-row items-center justify-between")
        .children(h.h2.class("px-2 font-medium").children(title), href !== undefined && ArrowLink(h, href, title))
