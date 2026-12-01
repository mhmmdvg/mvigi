import type { Html } from "@effect/ui/html"
import { AsyncResult } from "effect/reactivity"
import type { ContentError, Entry } from "#domain/content"
import { ProjectsSkeleton } from "#ui/skeleton"
import { AppRoute } from "../routes.ts"

const limit = 3

const links = [
    { label: "GitHub", href: "https://github.com/mhmmdvg" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-vikri/" },
    { label: "Medium", href: "https://medium.com/@muhammadvikrii99" },
    { label: "Mail", href: "mailto:muhammadvikrii99@gmail.com" }
]

const external = { target: "_blank", rel: "noopener noreferrer" }
// Pointing at a link dims the others in its list. `w-fit` keeps the empty space beside it from counting.
const item = "block w-fit transition-opacity duration-200 group-has-[a:hover]/list:not-hover:opacity-40"

const Label = <M>(h: Html.H<M>, text: string) => h.h2.class("text-muted-foreground").children(text)

const Project = <M>(h: Html.H<M>, project: Entry) => {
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
export const Highlights = <M>(h: Html.H<M>, projects: AsyncResult.AsyncResult<ReadonlyArray<Entry>, ContentError>) =>
    h.div.class("grid grid-cols-2 gap-6 max-sm:gap-4").children(
        h.section.class("space-y-1").children(
            Label(h, "Latest projects"),
            AsyncResult.match(projects, {
                onInitial: () => ProjectsSkeleton(h),
                // The rest of the page doesn't depend on Notion, so it stays up without it.
                onFailure: () => h.span.attrs({ hidden: "", "data-incomplete": "true" }),
                onSuccess: ({ value }) =>
                    h.ul
                        .class("group/list space-y-2")
                        .children(
                            value.slice(0, limit).map((project) => h.li.key(project.id).children(Project(h, project)))
                        )
            }),
            h.a
                .class("mt-2 inline-block text-muted-foreground transition-colors hover:text-foreground")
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
