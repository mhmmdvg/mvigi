declare module "virtual:lab-code" {
    import type { Code, Sources } from "#domain/content"
    import type { LabSlug } from "#lib/labs"

    /** Every lab's highlighted code, made by `scripts/lab-code.ts` while building. */
    const code: Record<LabSlug, { readonly sources: Sources; readonly css: Code | null }>
    export default code
}
