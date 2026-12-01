const items = [
    { name: "Vigi", username: "mhmmdvg", body: "Incredible UI!" },
    { name: "Shadcn", username: "shadcn", body: "Also uses my UI library!" },
    { name: "Lee Rob", username: "leerob", body: "I'm at a loss for words. This sucks!" },
    { name: "Github", username: "github", body: "Take a look at his Github!" },
    { name: "Muhammad Askar", username: "muhammadaskar", body: "He looks capable! Hire him." }
]

export function Marquee() {
    return (
        <div className="group/marquee relative flex w-full gap-x-4 overflow-hidden p-2">
            <div className="absolute top-0 left-0 z-10 h-full w-8 bg-linear-to-r from-background to-transparent"></div>
            <div className="absolute top-0 right-0 z-10 h-full w-8 bg-linear-to-l from-background to-transparent"></div>
            {[0, 1, 2, 3, 4, 5].map((copy) => (
                <div
                    key={copy}
                    aria-hidden={copy > 0}
                    className="flex shrink-0 animate-marquee justify-around gap-4 group-hover/marquee:[animation-play-state:paused]"
                >
                    {items.map((item) => (
                        <div
                            key={item.username}
                            className="flex min-w-64 flex-col space-y-3 overflow-hidden rounded-lg border bg-card transition-all hover:bg-muted"
                        >
                            <div className="flex items-center gap-x-3 px-4 pt-3 pb-2">
                                <img className="size-6 shrink-0 rounded-full bg-muted" src={`https://github.com/${item.username}.png`} alt="" loading="lazy" />
                                <div className="flex flex-col gap-y-1">
                                    <p className="text-sm leading-none font-medium text-foreground">{item.name}</p>
                                    <code className="text-sm leading-none text-muted-foreground">@{item.username}</code>
                                </div>
                            </div>
                            <p className="px-4 pt-2 pb-3 text-sm text-accent-foreground">{item.body}</p>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    )
}
