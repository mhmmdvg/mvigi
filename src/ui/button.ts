import { Button as KitButton, type ButtonElement } from "@effect/ui-kit"
import { cn } from "#lib/cn"

const variants = {
    ghost: "hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80"
} as const

interface ButtonStyle {
    readonly variant?: keyof typeof variants | undefined
    readonly class?: string | undefined
}

/** The icon button's classes, for a link that should look like one. */
export const buttonVariants = (options: ButtonStyle = {}): string =>
    cn(
        "inline-flex size-9 items-center justify-center rounded-md text-sm font-medium transition-colors",
        "focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring",
        variants[options.variant ?? "ghost"],
        options.class
    )

/** The kit's Button with the portfolio's look. Pass the message for a press as `onPress`. */
export const Button = <Msg>(
    h: { readonly button: ButtonElement<Msg> },
    options: ButtonStyle & { readonly onPress?: NoInfer<Msg> | undefined }
): ButtonElement<Msg> => KitButton<Msg>(h, { onPress: options.onPress }).class(buttonVariants(options))
