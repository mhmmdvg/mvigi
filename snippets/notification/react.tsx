import { useEffect, useRef, useState } from "react"

export function Notification() {
    const [show, setShow] = useState(false)
    const card = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const onPress = (event: MouseEvent) => setShow(card.current?.contains(event.target as Node) ?? false)
        document.addEventListener("mousedown", onPress)
        return () => document.removeEventListener("mousedown", onPress)
    }, [])

    return (
        <div className="z-10 flex w-full flex-col space-y-4">
            <div
                ref={card}
                className={`flex min-w-52 cursor-default flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted active:scale-110 ${show ? "scale-110" : ""}`}
            >
                <div className="flex items-center gap-x-3 px-4 pt-3 pb-2">
                    <img className="size-6 shrink-0 rounded-full bg-muted" src="https://github.com/mhmmdvg.png" alt="" />
                    <div className="flex w-full flex-col">
                        <div className="flex w-full items-center justify-between">
                            <p className="text-sm font-medium text-foreground">Mhmmdvg</p>
                            <p className="text-sm text-muted-foreground">19m ago</p>
                        </div>
                        <p className="text-sm text-accent-foreground">Follow you!</p>
                    </div>
                </div>
            </div>
            {show && (
                <div className="flex w-20 animate-fade-in cursor-pointer items-center space-x-1 self-center overflow-hidden rounded-lg border bg-card p-1 transition-all hover:bg-muted">
                    <p>Share</p>
                    <svg
                        className="size-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M9 14 4 9l5-5" />
                        <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
                    </svg>
                </div>
            )}
        </div>
    )
}
