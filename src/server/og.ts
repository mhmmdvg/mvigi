import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"

/** Assets are in `public/` locally and at the function's root on Vercel. */
const root = existsSync("public") ? "public" : "."
const asset = (path: string) => readFile(`${root}/${path}`)

const el = (type: string, style: object, children?: unknown, props: object = {}) => ({
    type,
    key: null,
    props: { ...props, style, children }
})

export const ogImage = async (title: string): Promise<Response> => {
    const [{ ImageResponse }, font, icon] = await Promise.all([
        import("@vercel/og"),
        asset("fonts/Geist-SemiBold.ttf"),
        asset("icons/mvigi.png")
    ])
    const tree = el(
        "div",
        {
            display: "flex",
            flexDirection: "column",
            position: "relative",
            backgroundColor: "#fdfcfd",
            height: "100%",
            width: "100%",
            alignItems: "center",
            justifyContent: "center"
        },
        [
            el("h2", { fontSize: 48, fontWeight: 600, fontFamily: "Geist" }, title),
            el("div", { display: "flex", alignItems: "center", position: "absolute", bottom: 40, right: 60 }, [
                el("img", { marginRight: 6 }, undefined, {
                    width: 56,
                    height: 56,
                    src: `data:image/png;base64,${icon.toString("base64")}`
                }),
                el("div", { fontFamily: "Geist", fontWeight: 600, fontSize: 32, color: "#71717a" }, "vigi")
            ])
        ]
    )
    return new ImageResponse(tree, {
        width: 1200,
        height: 630,
        emoji: "twemoji",
        fonts: [{ name: "Geist", data: font, style: "normal", weight: 600 }]
    })
}
