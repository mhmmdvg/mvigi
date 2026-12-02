import { Command, Component, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { FlaskIcon, HomeIcon, PackageIcon, SquareIcon } from "#ui/icons"
import { AppRoute } from "../routes.ts"

const DockMessage = UiSchema.TaggedEnum({ ClickedTheme: {} })

// The mode lives on <html>, where index.html's script sets it before first paint.
const ToggleTheme = Command.make("ToggleTheme", {}, () =>
    Effect.sync(() => {
        const mode = document.documentElement.dataset.mode === "dark" ? "light" : "dark"
        document.documentElement.dataset.mode = mode
        document
            .querySelector("meta[name=theme-color]")
            ?.setAttribute("content", mode === "dark" ? "#09090b" : "#ffffff")
        try {
            localStorage.setItem("theme", mode)
        } catch {
            // Storage can be blocked. The mode still changes for this visit.
        }
        return Component.noop
    })
)

const links = [
    { label: "Home", href: () => AppRoute.Home.href(), icon: HomeIcon },
    { label: "Labs", href: () => AppRoute.Labs.href(), icon: FlaskIcon },
    { label: "More", href: () => AppRoute.More.href(), icon: PackageIcon }
]

const Label = <M>(h: Html.H<M>, text: string) =>
    h.span
        .class(
            "invisible absolute -top-8 left-1/2 hidden -translate-x-1/2 -translate-y-1 scale-75 rounded-md border bg-popover p-1 px-1.5 text-[10px] leading-none font-medium text-foreground opacity-0 transition-all duration-200 ease-in-out group-hover/dock:visible group-hover/dock:translate-y-0 group-hover/dock:scale-100 group-hover/dock:opacity-100 md:block"
        )
        .children(text)

const item =
    "group/dock relative block size-10 p-3 text-sm transition-all duration-300 ease-in-out [-webkit-tap-highlight-color:transparent] focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring rounded-full"

export const Dock = Html.component({
    name: "Dock",
    props: Schema.Struct({ path: Schema.String, hidden: Schema.Boolean }),
    model: Schema.Struct({}),
    message: DockMessage
}).make({
    init: () => ({}),
    update: { ClickedTheme: ($) => $.run(ToggleTheme.make({})) },
    view: (h) => {
        const active = links.findIndex((link) => link.href() === h.props.path)
        const hidden = h.props.hidden
        // Stays mounted so it can slide away and back. The wrapper moves; the nav keeps its first-load reveal.
        return h.div
            .class(
                "fixed inset-x-0 bottom-6 z-50 mx-auto w-[168px] transition-[translate,scale,opacity,filter] duration-500 ease-spring motion-reduce:transition-none",
                hidden && "pointer-events-none translate-y-[calc(100%+24px)] scale-90 opacity-0 blur-[4px]"
            )
            .attrs({ inert: hidden ? "" : undefined, "aria-hidden": hidden ? "true" : undefined })
            .children(
                h.nav
                    .class(
                        "animate-dock rounded-full bg-popover p-1 shadow-[0px_0px_25px_rgba(142,140,152,0.2),0px_0px_0px_1px_rgba(219,216,224,0.2)] dark:shadow-[0px_0px_30px_rgba(111,109,120,0.1),0px_0px_0px_1px_rgba(60,57,63,0.4)]"
                    )
                    .attr("aria-label", "Main")
                    .children(
                        h.ul.class("relative flex items-center").children(
                            active >= 0 &&
                                h.li
                                    .key("pill")
                                    .class(
                                        "pointer-events-none absolute inset-y-0 z-[99] w-10 rounded-full bg-primary/40 mix-blend-difference transition-transform duration-600 ease-spring dark:bg-primary/10"
                                    )
                                    .attr("aria-hidden", "true")
                                    .style({ transform: `translateX(${active * 40}px)` }),
                            links.map((link, index) =>
                                h.li.key(link.label).children(
                                    h.a
                                        .class(item, index === active ? "text-foreground" : "text-muted-foreground")
                                        .attrs({
                                            href: link.href(),
                                            "aria-label": link.label,
                                            "aria-current": index === active ? "page" : undefined
                                        })
                                        .children(link.icon(h, "size-full"), Label(h, link.label))
                                )
                            ),
                            h.li
                                .key("theme")
                                .children(
                                    h.button
                                        .class(item, "text-primary")
                                        .attr("aria-label", "Change theme button")
                                        .on("click", DockMessage.ClickedTheme())
                                        .children(SquareIcon(h, "size-full fill-foreground"), Label(h, "Theme"))
                                )
                        )
                    )
            )
    }
})
