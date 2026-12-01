import { Component, Mount } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Effect } from "effect"

/** Plays the element's paused animation the first time it's scrolled into view. */
const PlayInView = Mount.make("PlayInView", {}, (node: HTMLElement) =>
    Effect.callback<Component.Noop>((resume) => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) return
                node.style.animationPlayState = "running"
                observer.disconnect()
                resume(Effect.succeed(Component.noop))
            },
            { rootMargin: "-50px" }
        )
        observer.observe(node)
        return Effect.sync(() => observer.disconnect())
    })
)

/**
 * `step` is when it starts, in units of 40 ms. A `side` one slides from the left once it's in view, and a
 * `heavy` one (a demo, a code block) rises without the blur. `isolate` keeps the cards' blend mode inside.
 */
export const BlurFade = <M>(
    h: Html.H<M>,
    step: number,
    options: { readonly side?: boolean; readonly heavy?: boolean } = {}
) => {
    const element = h.div
        .class(
            "relative isolate",
            options.side ? "left-1.5 animate-blur-fade-side" : "-top-1.5",
            !options.side && (options.heavy ? "animate-rise" : "animate-blur-fade")
        )
        .style({ animationDelay: `${Math.round(40 + step * 40)}ms` })
    return options.side ? element.class("[animation-play-state:paused]").onMount(PlayInView({})) : element
}
