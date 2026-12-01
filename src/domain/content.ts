import { Schema } from "effect"

export const Category = Schema.Literals(["Blog", "Project", "Career"])
export type Category = typeof Category.Type

export const Entry = Schema.Struct({
    id: Schema.String,
    title: Schema.String,
    description: Schema.String,
    slug: Schema.String,
    date: Schema.String,
    endDate: Schema.NullOr(Schema.String),
    link: Schema.String
})
export type Entry = typeof Entry.Type

/** A piece of text with one look. */
export const Run = Schema.Struct({
    text: Schema.String,
    href: Schema.NullOr(Schema.String),
    bold: Schema.Boolean,
    italic: Schema.Boolean,
    strike: Schema.Boolean,
    underline: Schema.Boolean,
    code: Schema.Boolean
})
export type Run = typeof Run.Type

/** One highlighted token, with its colour in each mode. */
export const Token = Schema.Struct({ text: Schema.String, light: Schema.String, dark: Schema.String })
export const Code = Schema.Struct({ text: Schema.String, lines: Schema.Array(Schema.Array(Token)) })
export type Code = typeof Code.Type

export interface Block {
    readonly type: string
    readonly runs: ReadonlyArray<Run>
    /** The URL of an image, bookmark, embed, video or file. */
    readonly url: string | null
    readonly code: Code | null
    readonly checked: boolean
    readonly children: ReadonlyArray<Block>
}
export const Block = Schema.Struct({
    type: Schema.String,
    runs: Schema.Array(Run),
    url: Schema.NullOr(Schema.String),
    code: Schema.NullOr(Code),
    checked: Schema.Boolean,
    children: Schema.Array(Schema.suspend((): Schema.Codec<Block> => Block))
})

/** The frameworks a lab's code is written in, in the order their tabs show. */
export const Framework = Schema.Literals(["react", "vue", "svelte", "effect"])
export type Framework = typeof Framework.Type
export const Sources = Schema.Record(Framework, Code)
export type Sources = typeof Sources.Type

/** `sources` and `css` are a lab's highlighted code, and what it needs on top of Tailwind. */
export const Detail = Schema.Struct({
    entry: Entry,
    blocks: Schema.Array(Block),
    sources: Schema.NullOr(Sources),
    css: Schema.NullOr(Code)
})
export type Detail = typeof Detail.Type

export class ContentError extends Schema.TaggedError<ContentError>()("ContentError", { reason: Schema.String }) {}
