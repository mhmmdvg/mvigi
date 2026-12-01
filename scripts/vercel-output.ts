// Packs the build as Vercel's Build Output API: static files, and one function for everything else.
import { cp, mkdir, rm, writeFile } from "node:fs/promises"

const out = ".vercel/output"
const fn = `${out}/functions/index.func`

await rm(out, { recursive: true, force: true })
await mkdir(fn, { recursive: true })
await cp("dist/client", `${out}/static`, { recursive: true })
// The template is for the server. Served as a file, it would answer `/` with an empty page.
await rm(`${out}/static/index.html`)
await cp("dist/server", fn, { recursive: true })
await cp("public/fonts", `${fn}/fonts`, { recursive: true })
await cp("public/icons", `${fn}/icons`, { recursive: true })
await cp("node_modules/@vercel/og", `${fn}/node_modules/@vercel/og`, { recursive: true, dereference: true })

const json = (path: string, value: object) => writeFile(path, JSON.stringify(value, null, 2))
await json(`${fn}/package.json`, { type: "module" })
await cp("scripts/vercel.js", `${fn}/vercel.js`)
await json(`${fn}/.vc-config.json`, {
    runtime: "nodejs22.x",
    handler: "vercel.js",
    launcherType: "Nodejs",
    shouldAddHelpers: false
})
await json(`${out}/config.json`, {
    version: 3,
    routes: [
        { src: "/assets/(.*)", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
        { handle: "filesystem" },
        { src: "/(.*)", dest: "/index" }
    ]
})
