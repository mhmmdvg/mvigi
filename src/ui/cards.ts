import type { Html } from "@effect/ui/html"
import type { Job, PostItem, Project } from "#domain/content"
import { formatDate, formatMonth } from "#lib/format"
import { ArrowLeftIcon } from "#ui/icons"
import { AppRoute } from "../routes.ts"

// No background of its own: the pill of `MagneticList` shows through from behind.
const card = "flex rounded-md p-2"
const muted = "text-sm text-muted-foreground"

export const PostCard = <M>(h: Html.H<M>, post: PostItem) =>
    h.a
        .class(card, "flex-col")
        .attr("href", AppRoute.Post.href({ params: { slug: post.slug } }))
        .children(h.h3(post.title), post.date !== "" && h.p.class(muted).children(formatDate(post.date)))

/** A post as one row of the blog's list. */
export const PostRow = <M>(h: Html.H<M>, post: PostItem) =>
    h.a
        .class(card, "w-full flex-row items-center justify-between py-3.5")
        .attr("href", AppRoute.Post.href({ params: { slug: post.slug } }))
        .children(h.h2(post.title), h.p.class(muted).children(formatDate(post.date)))

export const ProjectCard = <M>(h: Html.H<M>, project: Project, options: { readonly date?: boolean } = {}) =>
    h.a
        .class(card, "w-full flex-row items-center justify-between")
        .attrs({ href: project.link, target: "_blank", rel: "noopener noreferrer", "aria-label": project.title })
        .children(
            h.div.class("flex flex-col").children(h.h3(project.title), h.p.class(muted).children(project.description)),
            options.date === true && project.date !== "" && h.p.class(muted).children(formatDate(project.date))
        )

export const CareerCard = <M>(h: Html.H<M>, job: Job) =>
    h.div
        .class(card, "w-full flex-row items-center justify-between")
        .children(
            h.div.class("flex flex-col").children(h.h3(job.title), h.p.class(muted).children(job.description)),
            job.date !== "" &&
                h.p
                    .class(muted, "line-clamp-1")
                    .children(
                        `${formatMonth(job.date, "2-digit", "short")} — ${job.endDate ? formatMonth(job.endDate, "2-digit", "short") : "Now"}`
                    )
        )

/** `status` is how the server tells a missing page from one that failed. */
export const Notice = <M>(h: Html.H<M>, status: "missing" | "failed", text: string) =>
    h.section
        .class("flex h-auto w-full grow flex-col items-center justify-center")
        .attr("data-page", status)
        .children(h.h2.class("text-center font-medium text-accent-foreground").children(text))

/** The way back to More, on the pages that open from it. */
export const BackToMore = <M>(h: Html.H<M>) =>
    h.a
        .class("mb-12 flex flex-row items-center space-x-2 self-start px-2")
        .attr("href", AppRoute.More.href())
        .children(ArrowLeftIcon(h, "size-4"), h.span.class("text-sm").children("back"))
