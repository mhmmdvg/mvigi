import type { Html } from "@effect/ui/html"
import { labs } from "#lib/labs"
import { Lab } from "#ui/lab"
import { LabsCard } from "#ui/labs-card"

const limit = 5

/** The newest labs, in a row that scrolls across the whole window. It starts at the window's edge. */
export const LabsRow = <M>(h: Html.H<M>) =>
    h.section
        .attr("aria-label", "Labs")
        .class(
            "relative left-1/2 flex w-screen -translate-x-1/2 flex-row items-end gap-6 overflow-x-auto px-6 pt-8 pb-6 max-sm:px-4"
        )
        .children(
            labs
                .slice(-limit)
                .reverse()
                .map((lab) =>
                    h.div
                        .key(lab.slug)
                        .class("shrink-0")
                        .children(LabsCard(h, { size: "row", link: lab, children: [Lab(h, lab.slug)] }))
                )
        )
