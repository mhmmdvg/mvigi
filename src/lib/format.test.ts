import { expect, test } from "bun:test"
import { formatDate, formatMonth } from "#lib/format"

test("formatDate prints day, month, year, and ignores the time", () => {
    expect(formatDate("2022-04-04")).toBe("04/04/2022")
    expect(formatDate("2024-12-31T23:59:00.000Z")).toBe("31/12/2024")
})

test("formatMonth prints the month in UTC, whatever the time zone", () => {
    expect(formatMonth("2024-08-28", "numeric", "long")).toBe("August 2024")
    expect(formatMonth("2024-08-28", "2-digit", "short")).toBe("Aug 24")
    // Late on the last day, in UTC: a zone ahead of UTC would print September.
    expect(formatMonth("2024-08-31T23:30:00Z", "numeric", "long")).toBe("August 2024")
})
