import { plugin as effectServer } from "@effect/ui/html/HtmlServerVite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, loadEnv } from "vite"
import { labCode } from "./scripts/lab-code.ts"

export default defineConfig(({ command, mode }) => {
    // The dev server reads NOTION_* from `.env.local`, as `next dev` did. Nothing here reaches the client bundle.
    Object.assign(process.env, { ...loadEnv(mode, process.cwd(), "NOTION_"), ...process.env })
    return {
        plugins: [
            tailwindcss(),
            labCode(),
            effectServer({ entry: "/src/entry.server.ts", serverOutDir: "dist/server" })
        ],
        build: { outDir: "dist/client" },
        // The Vercel function ships the bundle alone. `@vercel/og` loads its wasm from its own folder, so it's copied.
        ssr: { external: ["@vercel/og"], ...(command === "build" ? { noExternal: true as const } : {}) }
    }
})
