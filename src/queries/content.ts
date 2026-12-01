import { Category, ContentError, Detail, Entry } from "#domain/content"
import { Query } from "@effect/ui"
import { Context, Effect, Layer, Schema } from "effect"
import { HttpClient, HttpClientResponse } from "effect/http"

/** Where content comes from: Notion itself on the server, the server's JSON API in the browser. */
export class Content extends Context.Service<
    Content,
    {
        list(category: Category): Effect.Effect<ReadonlyArray<Entry>, ContentError>
        detail(slug: string): Effect.Effect<Detail | null, ContentError>
    }
>()("mvigi/Content") {
    static readonly layerHttp = Layer.effect(
        Content,
        Effect.gen(function* () {
            const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)
            const failed = (cause: { readonly message: string }) => new ContentError({ reason: cause.message })
            return Content.of({
                list: (category) =>
                    client
                        .get("/api/content", { urlParams: { category } })
                        .pipe(
                            Effect.flatMap(HttpClientResponse.schemaBodyJson(Schema.Array(Entry))),
                            Effect.mapError(failed)
                        ),
                detail: (slug) =>
                    client
                        .get("/api/detail", { urlParams: { slug } })
                        .pipe(
                            Effect.flatMap(HttpClientResponse.schemaBodyJson(Schema.NullOr(Detail))),
                            Effect.mapError(failed)
                        )
            })
        })
    )
}

export class ListContent extends Query.Service<ListContent>()("content/ListContent", {
    args: { category: Category },
    success: Schema.Array(Entry),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return ({ category }) => content.list(category)
        })
    )
}

export class GetDetail extends Query.Service<GetDetail>()("content/GetDetail", {
    args: { slug: Schema.String },
    success: Schema.NullOr(Detail),
    error: ContentError,
    staleTime: "60 seconds"
}) {
    static readonly layer = this.toLayer(
        Effect.gen(function* () {
            const content = yield* Content
            return ({ slug }) => content.detail(slug)
        })
    )
}
