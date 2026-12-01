/** `2022-04-04` as `04/04/2022`. */
export const formatDate = (iso: string): string => iso.slice(0, 10).split("-").reverse().join("/")

// UTC, so the server and the browser print the same month.
export const formatMonth = (iso: string, year: "numeric" | "2-digit", month: "long" | "short"): string =>
    new Date(iso).toLocaleDateString("en-US", { year, month, timeZone: "UTC" })
