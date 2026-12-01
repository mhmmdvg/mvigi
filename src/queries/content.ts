import { ContentError, Detail, Job, Kind, PostItem, Project } from "#domain/content"
import { Query } from "@effect/ui"
import { Context, Effect, Schema } from "effect"

type Answer<A> = Effect.Effect<A, ContentError>

/** Where content comes from: Notion on the server, and the server's own pages in the browser (`lib/pages.ts`). */
export class Content extends Context.Service<
    Content,
    {
        /** The newest `limit`, or all of them when it's null. */
        posts(limit: number | null): Answer<ReadonlyArray<PostItem>>
        projects(limit: number | null): Answer<ReadonlyArray<Project>>
        jobs: Answer<ReadonlyArray<Job>>
        detail(kind: Kind, slug: string): Answer<Detail | null>
    }
>()("mvigi/Content") {}

const limit = { limit: Schema.NullOr(Schema.Number) }

export class ListPosts extends Query.Service<ListPosts>()("content/ListPosts", {
    args: limit,
    success: Schema.Array(PostItem),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return ({ limit }) => content.posts(limit)
        })
    )
}

export class ListProjects extends Query.Service<ListProjects>()("content/ListProjects", {
    args: limit,
    success: Schema.Array(Project),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return ({ limit }) => content.projects(limit)
        })
    )
}

export class ListJobs extends Query.Service<ListJobs>()("content/ListJobs", {
    success: Schema.Array(Job),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return () => content.jobs
        })
    )
}

export class GetDetail extends Query.Service<GetDetail>()("content/GetDetail", {
    args: { kind: Kind, slug: Schema.String },
    success: Schema.NullOr(Detail),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return ({ kind, slug }) => content.detail(kind, slug)
        })
    )
}
