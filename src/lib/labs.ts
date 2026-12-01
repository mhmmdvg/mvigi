const marqueeCss = `@theme {
    --animate-marquee: marquee 32s linear infinite;

    @keyframes marquee {
        to {
            transform: translateX(calc(-100% - 32px));
        }
    }
}`

const notificationCss = `@theme {
    --animate-fade-in: fade-in 0.6s ease-out both;

    @keyframes fade-in {
        from {
            opacity: 0;
        }
    }
}`

/**
 * Oldest first. `description` and `date` stand in until the lab has a row in Notion,
 * and `css` is what its classes need on top of Tailwind.
 */
export const labs = [
    {
        name: "Notification",
        slug: "notification",
        size: "large",
        description: "Notification component like iOS",
        date: "2024-08-28",
        css: notificationCss
    },
    {
        name: "Marquee",
        slug: "marquee",
        size: "regular",
        description: "Marquee component",
        date: "2024-08-27",
        css: marqueeCss
    },
    {
        name: "Dock",
        slug: "dock",
        size: "regular",
        description: "A floating dock with a highlight that springs to the selected item.",
        date: "2026-12-01",
        css: null
    }
] as const

export type LabSlug = (typeof labs)[number]["slug"]
