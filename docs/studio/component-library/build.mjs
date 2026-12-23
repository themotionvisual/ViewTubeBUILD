import { build } from "/opt/npm-tools/node_modules/esbuild/lib/main.js"
import path from "node:path"
import fs from "node:fs"
const here = path.dirname(new URL(import.meta.url).pathname)
const repoSrc = path.resolve(here, "../../../src")
if (!fs.existsSync(path.join(here, "tw.css"))) fs.writeFileSync(path.join(here, "tw.css"), "")
const res = await build({
  entryPoints: [path.join(here, "entry.tsx")],
  bundle: true, outdir: path.join(here, "out"), format: "iife", minify: false, sourcemap: false,
  jsx: "automatic", platform: "browser", target: "es2020", logLevel: "info", metafile: true,
  nodePaths: ["/opt/npm-tools/node_modules"],
  alias: { "lucide-react": path.join(here, "lucide-stub.jsx"), "@phosphor-icons/react": path.join(here, "phosphor-stub.jsx"), "@": repoSrc },
  loader: { ".md": "text", ".png": "dataurl", ".jpg": "dataurl", ".svg": "dataurl", ".woff": "dataurl", ".woff2": "dataurl", ".ttf": "dataurl", ".otf": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"', "import.meta.env": "{}", "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' },
})
fs.writeFileSync(path.join(here, "meta.json"), JSON.stringify(res.metafile)); console.log("ok", res.errors.length, res.warnings.length)
