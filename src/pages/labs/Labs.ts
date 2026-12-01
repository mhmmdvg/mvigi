import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { labs } from "#lib/labs"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { Lab } from "#ui/lab"
import { LabsCard } from "#ui/labs-card"
import { Paragraph } from "#ui/paragraph"

export const Labs = Html.component({
    name: "Labs",
    model: Schema.Struct({}),
    message: Schema.Never
}).make({
    init: () => ({}),
    update: {},
    head: () =>
        pageHead({
            title: "Labs",
            description: "my creative space for experimenting with UI",
            path: "/labs",
            image: "My Creative Space 🎨"
        }),
    view: (h) =>
        h.div.class("flex flex-col space-y-10").children(
            BlurFade(h, 1).children(
                Paragraph(h, {
                    title: "Lab",
                    page: true,
                    children: [
                        h.p.children(
                            "This is my creative space for experimenting with UI, exploring components, and designing interactions."
                        )
                    ]
                })
            ),
            BlurFade(h, 3, { heavy: true }).children(
                h.div.class("grid w-full max-w-xl grid-flow-dense gap-6 sm:grid-cols-2").children(
                    labs.map((lab) =>
                        h.div
                            .key(lab.slug)
                            .class("contents")
                            .children(LabsCard(h, { size: lab.size, link: lab, children: [Lab(h, lab.slug)] }))
                    )
                )
            )
        )
})
