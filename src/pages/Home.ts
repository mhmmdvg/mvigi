import { ListContent } from "#queries/content"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { pageHead } from "#lib/site"
import { BlurFade } from "#ui/blur-fade"
import { Highlights } from "#ui/highlights"
import { LabsRow } from "#ui/labs-row"
import { Paragraph } from "#ui/paragraph"

const Profile = <M>(h: Html.H<M>) =>
    h.section
        .class("flex flex-row items-center space-x-2")
        .children(
            h.div
                .class(
                    "relative size-12 overflow-hidden rounded-full bg-black grayscale transition-all ease-in-out hover:scale-110 hover:cursor-pointer hover:grayscale-0"
                )
                .children(
                    h.img.class("size-full object-cover").attrs({ src: "/me.jpg", alt: "me", fetchpriority: "high" })
                ),
            h.div
                .class("flex flex-col")
                .children(h.h1("M Vigi"), h.p.class("text-muted-foreground").children("Software Engineer"))
        )

export const Home = Html.component({
    name: "Home",
    model: Schema.Struct({}),
    message: Schema.Never,
    queries: { projects: { query: ListContent, args: () => ({ category: "Project" as const }) } }
}).make({
    init: () => ({}),
    update: {},
    head: () => pageHead({ title: "Muhammad Vikri", description: "I'm an enthusiastic Frontend Developer", path: "" }),
    view: (h) =>
        h.div.class("flex flex-col space-y-8").children(
            BlurFade(h, 1).children(Profile(h)),
            BlurFade(h, 3).children(
                Paragraph(h, {
                    title: "About Me",
                    children: [
                        h.p.children(
                            "Hey there! 👋 I'm a passionate Mobile Developer, specializing in cross-platform and native development using Kotlin Multiplatform, SwiftUI, and Jetpack Compose. Experienced in building scalable mobile applications with shared business logic and fully native user interfaces."
                        )
                    ]
                })
            ),
            BlurFade(h, 5).children(
                Paragraph(h, {
                    title: "Me",
                    children: [
                        h.p.children(
                            "I bring a wide range of skills and tools. Throughout the years, I've engaged with various technologies and platforms. My curiosity and passion for building products inspire me to consistently refine and broaden my expertise."
                        )
                    ]
                })
            ),
            BlurFade(h, 7).children(Highlights(h, h.queries.projects)),
            BlurFade(h, 9, { heavy: true }).children(LabsRow(h))
        )
})
