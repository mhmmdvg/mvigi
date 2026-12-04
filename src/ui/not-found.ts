import type { Html } from "effect/ui/html"
import { BlurFade } from "#ui/blur-fade"
import { ArrowLeftIcon } from "#ui/icons"
import { AppRoute } from "../routes.ts"

type Status = "missing" | "failed" | "empty"

// Line art in the icons' stroke style, coloured from the theme so it follows dark mode.
const Illustration = <M>(h: Html.H<M>, status: Status) => {
    const line = (d: string, className: string, extra: Record<string, string> = {}) =>
        h.path.class(className).attrs({ d, ...extra })
    const page = [
        line("M54 18h56a8 8 0 0 1 8 8v70a8 8 0 0 1-8 8H54a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z", "stroke-border"),
        line("M44 12h44l14 14v68a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z", "fill-background"),
        line("M88 12v10a4 4 0 0 0 4 4h10", ""),
        line("M48 38h26", "")
    ]
    const sparkles = [
        line("M134 24v8M130 28h8", "stroke-border"),
        line("M22 60v6M19 63h6", "stroke-border"),
        line("M142 62h.01M26 100h.01", "", { "stroke-width": "2.5" })
    ]
    const badge = "M90 78a18 18 0 1 0 36 0a18 18 0 1 0-36 0"
    const parts =
        status === "empty"
            ? [
                  // No lines yet, and a badge that says "soon".
                  line("M48 50h40M48 62h32", "stroke-border", { "stroke-dasharray": "3 5" }),
                  line(badge, "fill-background stroke-foreground"),
                  line("M101 78h.01M108 78h.01M115 78h.01", "stroke-foreground", { "stroke-width": "2.5" })
              ]
            : status === "missing"
              ? [
                    // Its lines gone, and a magnifier finding nothing.
                    line("M48 50h40", "", { "stroke-dasharray": "3 5" }),
                    line("M48 62h32", "", { "stroke-dasharray": "3 5" }),
                    line("M48 74h18", "", { "stroke-dasharray": "3 5" }),
                    line(badge, "fill-background stroke-foreground"),
                    line("M121 91l13 13", "stroke-foreground", { "stroke-width": "3" }),
                    line("M103.5 74a4.5 4.5 0 1 1 6.3 4.1c-1.1.5-1.8 1.4-1.8 2.6", "stroke-foreground"),
                    line("M108 86h.01", "stroke-foreground", { "stroke-width": "2.5" })
                ]
              : [
                    // Its lines cut by a crack, and a warning.
                    line("M48 50h14M68 50h20", ""),
                    line("M48 62h8M63 62h17", ""),
                    line("M64 44l-4 8 6 4-5 9 4 5", "stroke-foreground"),
                    line(badge, "fill-background stroke-foreground"),
                    line("M108 69v10", "stroke-foreground", { "stroke-width": "2" }),
                    line("M108 86h.01", "stroke-foreground", { "stroke-width": "2.5" })
                ]
    return h.svg
        .class("h-auto w-44 text-muted-foreground")
        .attrs({
            viewBox: "0 0 160 120",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.5",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
        })
        .children(...page, ...parts, ...sparkles)
}

const copy = {
    missing: { code: "404", text: "The link may be broken, or the page has moved somewhere else." },
    failed: { code: "500", text: "Something went wrong on my side. Try again in a moment." },
    empty: { code: "empty", text: "There is nothing here yet. Check back soon." }
} as const

/** A whole page that is missing, failed or empty. `data-page` tells the server which status to answer with. */
export const StatePage = <M>(h: Html.H<M>, status: Status, title: string) =>
    h.section
        .class("flex min-h-[55vh] w-full flex-col items-center justify-center text-center")
        .attr("data-page", status === "empty" ? undefined : status)
        .children(
            BlurFade(h, 1).children(Illustration(h, status)),
            BlurFade(h, 2).children(
                h.p.class("mt-6 font-mono text-xs tracking-widest text-muted-foreground").children(copy[status].code)
            ),
            BlurFade(h, 3).children(h.h1.class("mt-1 font-medium").children(title)),
            BlurFade(h, 4).children(
                h.p.class("mt-1 max-w-xs text-sm text-muted-foreground").children(copy[status].text)
            ),
            BlurFade(h, 5).children(
                h.a
                    .class("mt-6 flex flex-row items-center space-x-2 px-2")
                    .attr("href", AppRoute.Home.href())
                    .children(ArrowLeftIcon(h, "size-4"), h.span.class("text-sm").children("back home"))
            )
        )

export const NotFound = <M>(h: Html.H<M>, title = "This page could not be found") => StatePage(h, "missing", title)
