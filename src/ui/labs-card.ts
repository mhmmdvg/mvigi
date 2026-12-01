import type { View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { buttonVariants } from "#ui/button"
import { ArrowRightIcon } from "#ui/icons"
import { AppRoute } from "../routes.ts"

const sizes = {
    regular: "rounded-xl h-auto w-full aspect-[5/4] p-2 sm:aspect-square",
    large: "rounded-xl h-auto w-full aspect-square p-8 sm:col-span-2 sm:aspect-[2/1]",
    /**
     * A card in a horizontal row. Its width is written out, not left to an aspect ratio: Safari may size the
     * row from what's inside instead, and a marquee is thousands of pixels wide. `contain` keeps that inside.
     */
    row: "h-78 w-[555px] p-8 contain-[layout_paint] max-md:h-64 max-md:w-[455px] max-sm:h-48 max-sm:w-72 max-sm:p-4 max-sm:pt-10"
} as const

export const LabsCard = <M, C extends View.Children<M>>(
    h: Html.H<M>,
    options: {
        readonly size: keyof typeof sizes
        /** The lab's name and slug, for a card that links to it. */
        readonly link?: { readonly name: string; readonly slug: string }
        readonly children: C
    }
) =>
    h.div
        .class(
            "anim group/card relative z-50 flex flex-col items-center justify-center overflow-hidden border",
            sizes[options.size]
        )
        .children(
            h.div.class(
                "absolute h-full w-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"
            ),
            options.children,
            options.link &&
                h.div
                    .class("absolute top-3 left-3 z-[100] size-8")
                    .children(h.h2.class("text-sm font-normal").children(options.link.name)),
            options.link &&
                h.a
                    .class(
                        buttonVariants({
                            variant: "secondary",
                            class: "absolute top-3 right-3 z-[100] size-8 transition-all duration-300 ease-in-out focus-visible:translate-y-0 focus-visible:scale-100 focus-visible:opacity-100 lg:not-focus-visible:-translate-y-8 lg:not-focus-visible:scale-75 lg:not-focus-visible:opacity-0 lg:group-hover/card:translate-y-0! lg:group-hover/card:scale-100! lg:group-hover/card:opacity-100!"
                        })
                    )
                    .attrs({
                        href: AppRoute.Lab.href({ params: { slug: options.link.slug } }),
                        "aria-label": options.link.name
                    })
                    .children(ArrowRightIcon(h, "size-4"))
        )
