import { type Component, Mount, type View } from "@effect/ui"
import type { Html } from "@effect/ui/html"
import { Effect } from "effect"

/** Moves the list's pill (its first child) to the link that is pointed at or focused. */
const FollowLinks = Mount.make("FollowLinks", {}, (list: HTMLElement) =>
    Effect.callback<Component.Noop>(() => {
        const pill = list.firstElementChild as HTMLElement
        const listeners = new AbortController()
        const { signal } = listeners

        const show = (target: EventTarget | null) => {
            const link = target instanceof Element ? target.closest("a") : null
            if (!link) return
            // Offsets, not the box on screen: that one is off while the row's transition still moves it.
            let left = 0
            let top = 0
            for (let node: HTMLElement | null = link; node && node !== list; node = node.offsetParent as HTMLElement) {
                left += node.offsetLeft
                top += node.offsetTop
            }
            // From hidden it appears on the link. Only a visible one travels.
            const hidden = getComputedStyle(pill).opacity === "0"
            if (hidden) pill.style.transition = "none"
            pill.style.transform = `translate(${left}px, ${top}px)`
            pill.style.width = `${link.offsetWidth}px`
            pill.style.height = `${link.offsetHeight}px`
            if (hidden) {
                pill.getBoundingClientRect()
                pill.style.transition = ""
            }
            pill.style.opacity = "1"
        }
        const hide = () => {
            pill.style.opacity = "0"
        }
        // A finger doesn't hover: without this the pill would stay where it last tapped.
        list.addEventListener("pointerover", (event) => event.pointerType !== "touch" && show(event.target), { signal })
        list.addEventListener("pointerleave", hide, { signal })
        list.addEventListener(
            "focusin",
            ({ target }) => target instanceof Element && target.matches(":focus-visible") && show(target),
            { signal }
        )
        list.addEventListener(
            "focusout",
            (event) => !(event.relatedTarget instanceof Node && list.contains(event.relatedTarget)) && hide(),
            { signal }
        )
        return Effect.sync(() => listeners.abort())
    })
)

/** A list whose hover is one pill that glides from link to link, with the dock's spring. */
export const MagneticList = <M, C extends View.Children<M>>(h: Html.H<M>, className: string, rows: C) =>
    h.div
        .class("relative", className)
        .onMount(FollowLinks({}))
        .children(
            h.div
                .key("pill")
                .class(
                    "pointer-events-none absolute top-0 left-0 m-0! rounded-md bg-primary/10 opacity-0 [transition:transform_600ms_var(--ease-spring),width_600ms_var(--ease-spring),height_600ms_var(--ease-spring),opacity_200ms_ease-out]"
                )
                .attr("aria-hidden", "true"),
            rows
        )
