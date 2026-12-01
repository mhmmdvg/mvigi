import type { Html } from "@effect/ui/html"

const items = [
    { name: "Vigi", username: "mhmmdvg", body: "Incredible UI!" },
    { name: "Shadcn", username: "shadcn", body: "Also uses my UI library!" },
    { name: "Lee Rob", username: "leerob", body: "I'm at a loss for words. This sucks!" },
    { name: "Github", username: "github", body: "Take a look at his Github!" },
    { name: "Muhammad Askar", username: "muhammadaskar", body: "He looks capable! Hire him." }
]

export const MarqueeLab = <M>(h: Html.H<M>) =>
    h.div.class("group/marquee relative flex w-full gap-x-4 overflow-hidden p-2").children(
        h.div.class("absolute top-0 left-0 z-10 h-full w-8 bg-linear-to-r from-background to-transparent"),
        h.div.class("absolute top-0 right-0 z-10 h-full w-8 bg-linear-to-l from-background to-transparent"),
        [0, 1, 2, 3, 4, 5].map((copy) =>
            h.div
                .key(String(copy))
                .attr("aria-hidden", copy > 0 ? "true" : "false")
                .class(
                    "flex shrink-0 animate-marquee flex-row justify-around gap-4 group-hover/marquee:[animation-play-state:paused]"
                )
                .children(
                    items.map((item) =>
                        h.div
                            .key(item.username)
                            .class(
                                "flex min-w-64 flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted"
                            )
                            .children(
                                h.div.class("flex items-center gap-x-3 px-4 pt-3 pb-2").children(
                                    h.img.class("size-6 shrink-0 rounded-full bg-muted").attrs({
                                        src: `https://github.com/${item.username}.png`,
                                        alt: "",
                                        loading: "lazy"
                                    }),
                                    h.div
                                        .class("flex flex-col gap-y-1")
                                        .children(
                                            h.p
                                                .class("text-sm leading-none font-medium text-foreground")
                                                .children(item.name),
                                            h.code
                                                .class("text-sm leading-none text-muted-foreground")
                                                .children(`@${item.username}`)
                                        )
                                ),
                                h.p.class("px-4 pt-2 pb-3 text-sm text-accent-foreground").children(item.body)
                            )
                    )
                )
        )
    )
