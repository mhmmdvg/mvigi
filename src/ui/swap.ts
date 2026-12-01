import { Subscription, UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema, Stream } from "effect"

const SwapMessage = UiSchema.TaggedEnum({ ShowedSkeleton: {}, FinishedFade: {} })

/** When a skeleton starts to show: the delay of its fade in `skeleton.ts`. */
const skeletonDelay = 300
/** As long as `animate-settle` and `animate-leave`. */
const fade = 250

/** When a skeleton has been seen, and when it has finished leaving. It draws nothing: `Swap` does. */
export const SwapTiming = Html.component({
    name: "SwapTiming",
    props: Schema.Struct({ loading: Schema.Boolean }),
    model: Schema.Struct({ seen: Schema.Boolean, faded: Schema.Boolean }),
    message: SwapMessage,
    restore: false
}).make({
    init: () => ({ seen: false, faded: false }),
    update: {
        // The content may have come in the same moment. Then there's no skeleton to fade from.
        ShowedSkeleton: ($) => ($.props.loading ? $.evolve({ seen: true }) : $.model),
        FinishedFade: ($) => $.evolve({ faded: true })
    },
    subscriptions: ({ model, props }) => [
        props.loading &&
            !model.seen &&
            Subscription.make(
                "showing",
                Stream.fromEffect(Effect.as(Effect.sleep(skeletonDelay), SwapMessage.ShowedSkeleton()))
            ),
        !props.loading &&
            model.seen &&
            !model.faded &&
            Subscription.make("fading", Stream.fromEffect(Effect.as(Effect.sleep(fade), SwapMessage.FinishedFade())))
    ],
    parts: ({ props }, model) => ({
        /** The content is taking over from a skeleton that was seen. */
        settling: model.seen,
        leaving: !props.loading && model.seen && !model.faded
    })
})

/**
 * A skeleton, then what it stood for. If the skeleton was seen, the two fade into each other where they are: it
 * already had the content's shape, so the page transition on top would look like drawing the page twice. If the
 * content came before the skeleton showed, the content has its page transition as usual.
 */
export const Swap = <M, C extends View.Children<M>>(
    h: Html.H<M>,
    options: {
        readonly key: string
        readonly loading: boolean
        readonly skeleton: () => View.Content<M>
        readonly content: C
    }
) =>
    SwapTiming(h, {
        key: options.key,
        props: { loading: options.loading },
        view: ({ settling, leaving }) =>
            h.div.class("relative").children(
                !options.loading &&
                    h.div
                        .key("content")
                        .class(settling && "settle")
                        .children(options.content),
                (options.loading || leaving) &&
                    h.div
                        .key("skeleton")
                        // Out of the way while it leaves, so the content alone decides the page's height.
                        .class(leaving && "pointer-events-none absolute inset-x-0 top-0 animate-leave")
                        .attr("aria-hidden", leaving ? "true" : undefined)
                        .children(options.skeleton())
            )
    })
