import { GetDetail, ListJobs, ListPosts, ListProjects } from "#queries/content"
import { Component, Router, UiSchema } from "@effect/ui"
import { Html, HtmlHead } from "@effect/ui/html"
import { Schema } from "effect"
import { Notice } from "#ui/cards"
import { Dock } from "#ui/dock"
import { Blog } from "./pages/blog/Blog.ts"
import { Post } from "./pages/blog/Post.ts"
import { Home } from "./pages/Home.ts"
import { Labs } from "./pages/labs/Labs.ts"
import { LabPage } from "./pages/labs/LabPage.ts"
import { More } from "./pages/More.ts"
import { Projects } from "./pages/Projects.ts"
import { AppRoute } from "./routes.ts"

const AppMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: AppRoute } })

export const App = Html.component({
    name: "App",
    props: Schema.Struct({ route: AppRoute }),
    model: Schema.Struct({ route: AppRoute }),
    message: AppMessage
})
    .make({
        init: ($) => ({ route: $.props.route }),
        update: { ChangedRoute: (_, { route }) => ({ route }) },
        subscriptions: ({ model }) => [
            Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route })),
            // Pointing at a link, focusing it or touching it loads its page's data, so the click doesn't wait for Notion.
            Router.prefetch(AppRoute, {
                Home: () => [Router.page(Home)],
                Labs: () => [],
                Lab: ({ params }) => [Router.page(LabPage, params)],
                Blog: () => [Router.page(Blog)],
                Post: ({ params }) => [Router.page(Post, params)],
                Projects: () => [Router.page(Projects)],
                More: () => [Router.page(More)],
                NotFound: () => []
            })
        ],
        head: () => [HtmlHead.lang("en")],
        view: (h, { route }) => {
            const key = AppRoute.printPath(route)
            return h.div.class("relative flex flex-col items-center justify-center overflow-x-clip").children(
                // Safari 26 ignores `theme-color`. It colours its bar from a solid element fixed to the top.
                h.div.class("pointer-events-none fixed inset-x-0 top-0 z-50 h-1.5 bg-background"),
                h.div.class(
                    "pointer-events-none fixed top-0 left-0 z-50 h-8 w-full bg-linear-to-b from-background to-transparent md:h-10 lg:h-12"
                ),
                h.main.class("mx-auto mb-14 w-full max-w-screen-sm flex-1 px-4 pt-20 pb-8").children(
                    AppRoute.match(route, {
                        Home: () => Home(h, { key }),
                        Labs: () => Labs(h, { key }),
                        Lab: ({ params }) => LabPage(h, { key, props: params }),
                        Blog: () => Blog(h, { key }),
                        Post: ({ params }) => Post(h, { key, props: params }),
                        Projects: () => Projects(h, { key }),
                        More: () => More(h, { key }),
                        NotFound: () => Notice(h, "missing", "This page could not be found.")
                    })
                ),
                // Sub-pages have their own way back, so the dock shows only on the main pages.
                Dock(h, {
                    props: { path: key, hidden: ["Lab", "Blog", "Post", "Projects"].includes(route._tag) }
                })
            )
        }
    })
    // Provided here rather than by each page, because a prefetch runs before its page exists.
    .pipe(Component.provide([ListPosts.layer, ListProjects.layer, ListJobs.layer, GetDetail.layer]))
