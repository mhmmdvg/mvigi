import type { Html } from "@effect/ui/html"
import type { LabSlug } from "#lib/labs"
import { DockLab } from "#ui/labs/dock"
import { MarqueeLab } from "#ui/labs/marquee"
import { NotificationLab } from "#ui/labs/notification"

export const Lab = <M>(h: Html.H<M>, slug: LabSlug) => {
    switch (slug) {
        case "dock":
            return DockLab(h, { key: slug })
        case "marquee":
            return MarqueeLab(h)
        case "notification":
            return NotificationLab(h, { key: slug })
    }
}
