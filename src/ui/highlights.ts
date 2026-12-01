import type { Html } from "@effect/ui/html"
import { AsyncResult } from "effect/reactivity"
import type { ContentError, Project as ProjectItem } from "#domain/content"
import { ProjectsSkeleton } from "#ui/skeleton"
import { Swap } from "#ui/swap"
import { AppRoute } from "../routes.ts"

const links = [
    { label: "GitHub", href: "https://github.com/mhmmdvg" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-vikri/" },
    { label: "Medium", href: "https://medium.com/@muhammadvikrii99" },
    { label: "Mail", href: "mailto:muhammadvikrii99@gmail.com" }
]

const external = { target: "_blank", rel: "noopener noreferrer" }
/**
 * Pointing at a link dims the others in its list. `w-fit` keeps the empty space beside it from counting. A finger
 * dims them only while it presses: phones keep `:hover` on what was tapped last. `not-hover` can't be used, because
 * Tailwind has it always match on a touch screen, where it dims the tapped link too.
 */
const item = [
    "block w-fit transition-opacity duration-200",
    "[@media(hover:hover)]:group-has-[a:hover]/list:[&:not(:hover)]:opacity-40",
    "[@media(hover:none)]:group-has-[a:active]/list:[&:not(:active)]:opacity-40"
].join(" ")

const Label = <M>(h: Html.H<M>, text: string) => h.h2.class("text-muted-foreground").children(text)

const Project = <M>(h: Html.H<M>, project: ProjectItem) => {
    const text = [
        h.span.class("block").children(project.title),
        h.span.class("block text-muted-foreground").children(project.description)
    ]
    // Some projects have no link: Notion holds a placeholder such as `/` or `-`.
    return /^https?:/.test(project.link)
        ? h.a
              .class(item)
              .attrs({ href: project.link, ...external })
              .children(text)
        : h.div.class(item).children(text)
}

/** The newest projects beside where else to find me. */
export const Highlights = <M>(
    h: Html.H<M>,
    projects: AsyncResult.AsyncResult<ReadonlyArray<ProjectItem>, ContentError>
) =>
    h.div.class("grid grid-cols-2 gap-6 max-sm:gap-4").children(
        h.section.class("space-y-1").children(
            Label(h, "Latest projects"),
            Swap(h, {
                key: "projects",
                loading: AsyncResult.isInitial(projects),
                skeleton: () => ProjectsSkeleton(h),
                content: [
                    AsyncResult.match(projects, {
                        onInitial: () => null,
                        // The rest of the page doesn't depend on Notion, so it stays up without it.
                        onFailure: () => h.span.attrs({ hidden: "", "data-incomplete": "true" }),
                        onSuccess: ({ value }) =>
                            h.ul
                                .class("group/list space-y-2")
                                .children(value.map((project, i) => h.li.key(String(i)).children(Project(h, project))))
                    })
                ]
            }),
            h.a
                .class(
                    "mt-2 inline-block text-muted-foreground transition-colors hover:text-foreground active:text-foreground"
                )
                .attr("href", AppRoute.Projects.href())
                .children("All projects →")
        ),
        h.section.class("space-y-1").children(
            Label(h, "Links"),
            h.ul.class("group/list").children(
                links.map(({ label, href }) =>
                    h.li.key(label).children(
                        h.a
                            .class(item, "py-0.5")
                            .attrs({ href, ...(href.startsWith("mailto:") ? {} : external) })
                            .children(label)
                    )
                )
            )
        )
    )
