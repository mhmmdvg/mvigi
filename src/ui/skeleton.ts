import type { View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { ArrowLeftIcon } from "#ui/icons"

const pulse = "animate-pulse rounded-md bg-primary/10"

/** A line of text: as tall as real text, so nothing moves when it arrives. */
const Line = <M>(h: Html.H<M>, width: string, height = "h-[21px]") =>
    h.div.class("flex items-center", height).children(h.div.class(pulse, "h-3 max-w-full", width))

const small = "h-5"

/** As tall as a post's h1. */
const TitleLine = <M>(h: Html.H<M>, width: string) =>
    h.div.class("flex h-8 items-center").children(h.div.class(pulse, "h-5 max-w-full", width))

/** Fades in after a moment, so a page that loads fast never flashes it. */
const Loading = <M, C extends View.Children<M>>(h: Html.H<M>, className: string, children: C) =>
    h.div
        .class("animate-[fade-in_0.2s_ease-out_0.15s_both]", className)
        // `data-incomplete` keeps Vercel from caching a page that still shows this.
        .attrs({ role: "status", "aria-label": "Loading", "data-incomplete": "true" })
        .children(children)

const times = <A>(count: number, f: (index: number) => A): ReadonlyArray<A> =>
    Array.from({ length: count }, (_, i) => f(i))

const titles = ["w-44", "w-52", "w-32", "w-40", "w-48"]
const title = (index: number) => titles[index % titles.length]!

/** The top of a detail page. The way back already works. */
const Bar = <M>(h: Html.H<M>, back: { readonly href: string; readonly label: string }) =>
    h.div
        .class("mb-12 flex items-center justify-between")
        .children(
            h.a
                .class("flex items-center space-x-2")
                .attr("href", back.href)
                .children(ArrowLeftIcon(h, "size-4"), h.span.class("text-sm").children(back.label)),
            h.div
                .class("flex items-center space-x-2")
                .children(
                    times(2, (i) =>
                        h.div
                            .key(String(i))
                            .class("flex size-9 items-center justify-center")
                            .children(h.div.class(pulse, "size-5 rounded-full!"))
                    )
                )
        )

type Back = Parameters<typeof Bar>[1]

/** A blog post: its title, then paragraphs. */
export const PostSkeleton = <M>(h: Html.H<M>, back: Back) =>
    Loading(h, "-translate-y-1.5 space-y-7", [
        Bar(h, back),
        h.div
            .class("space-y-4")
            .children(
                TitleLine(h, "w-72"),
                h.div
                    .class("max-w-[65ch] space-y-4 text-sm")
                    .children(
                        times(3, (paragraph) =>
                            h.div
                                .key(String(paragraph))
                                .children(
                                    Line(h, "w-full"),
                                    Line(h, "w-11/12"),
                                    Line(h, "w-full"),
                                    Line(h, ["w-2/3", "w-1/2", "w-3/4"][paragraph]!)
                                )
                        )
                    )
            )
    ])

/** A lab: its name and date, a line about it, the demo, then the code. */
export const LabSkeleton = <M>(h: Html.H<M>, back: Back) =>
    Loading(h, "-translate-y-1.5 space-y-7", [
        Bar(h, back),
        h.div
            .class("space-y-1")
            .children(
                h.div.children(Line(h, "w-28"), Line(h, "w-24", small)),
                h.div
                    .class("-translate-y-1.5 space-y-4")
                    .children(
                        h.div.class("pt-4").children(Line(h, "w-64")),
                        h.div.class(pulse, "aspect-square w-full rounded-xl sm:aspect-[2/1]")
                    )
            ),
        h.div.class("space-y-1").children(
            Line(h, "w-12"),
            h.div.class("mt-3 rounded-xl border p-2").children(
                h.div.class("mb-2 flex gap-1").children(
                    times(4, (i) =>
                        h.div
                            .key(String(i))
                            .class("px-3 py-1")
                            .children(Line(h, ["w-9", "w-6", "w-11", "w-14"][i]!))
                    )
                ),
                h.div.class(pulse, "h-80 rounded-lg")
            )
        )
    ])

/** The blog's list: a title and a date per row. */
export const PostRowsSkeleton = <M>(h: Html.H<M>) =>
    Loading(
        h,
        "flex translate-x-1.5 flex-col",
        times(3, (i) =>
            h.div
                .key(String(i))
                .class("flex items-center justify-between px-2 py-3.5")
                .children(Line(h, title(i)), Line(h, "w-20", small))
        )
    )

/** Cards with a title over a line of detail, and a date on the right when the real ones have it. */
export const CardsSkeleton = <M>(
    h: Html.H<M>,
    options: { readonly count: number; readonly class: string; readonly date?: boolean }
) =>
    Loading(
        h,
        `flex flex-col ${options.class}`,
        times(options.count, (i) =>
            h.div
                .key(String(i))
                .class("flex items-center justify-between p-2")
                .children(
                    h.div.children(Line(h, title(i)), Line(h, title(i + 2), small)),
                    options.date === true && Line(h, "w-20", small)
                )
        )
    )

/** The newest projects on Home. */
export const ProjectsSkeleton = <M>(h: Html.H<M>) =>
    Loading(
        h,
        "space-y-2",
        times(3, (i) => h.div.key(String(i)).children(Line(h, title(i)), Line(h, title(i + 1))))
    )
