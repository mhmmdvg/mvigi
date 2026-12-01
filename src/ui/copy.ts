import { Command } from "@effect/ui"
import { Effect, Schema } from "effect"

/** Copies text, or the page's address when it's null. It reports whether the browser allowed it. */
export const CopyText = Command.make("CopyText", { args: { text: Schema.NullOr(Schema.String) } }, ({ text }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(text ?? window.location.href)).pipe(
        Effect.match({ onSuccess: () => true, onFailure: () => false })
    )
)

export const WaitBeforeReset = Command.make("WaitBeforeReset", { args: { millis: Schema.Number } }, ({ millis }) =>
    Effect.sleep(millis).pipe(Effect.as(true))
)
