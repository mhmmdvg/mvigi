import { useState } from "react"

const items = [
    { label: "Home", paths: ["M3 10 12 3l9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 21v-8h6v8"] },
    { label: "Labs", paths: ["M10 2v7.31", "M14 9.3V2", "M8.5 2h7", "M14 9.3a6.5 6.5 0 1 1-4 0", "M5.52 16h12.96"] },
    { label: "More", paths: ["M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "m3 9 3-6h12l3 6", "M12 3v6"] },
    { label: "Profile", paths: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"] }
]

export function Dock() {
    const [active, setActive] = useState(0)

    return (
        <ul className="relative z-10 flex w-fit rounded-full border bg-popover p-1 shadow-lg">
            <li
                aria-hidden="true"
                className="absolute inset-y-1 left-1 w-10 rounded-full bg-primary/10 transition-transform duration-500 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
                style={{ transform: `translateX(${active * 40}px)` }}
            />
            {items.map((item, index) => (
                <li key={item.label}>
                    <button
                        type="button"
                        aria-label={item.label}
                        aria-pressed={index === active}
                        onClick={() => setActive(index)}
                        className={`group/item relative block size-10 rounded-full p-3 transition-colors duration-300 ${index === active ? "text-foreground" : "text-muted-foreground"}`}
                    >
                        <svg
                            className="size-full"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            {item.paths.map((d) => (
                                <path key={d} d={d} />
                            ))}
                        </svg>
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 scale-75 rounded-md border bg-popover px-1.5 py-1 text-[10px] leading-none font-medium text-foreground opacity-0 transition-all duration-200 group-hover/item:scale-100 group-hover/item:opacity-100"
                        >
                            {item.label}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    )
}
