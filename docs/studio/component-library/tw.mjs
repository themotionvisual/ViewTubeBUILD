import fs from "node:fs"
import path from "node:path"
const TW = "/opt/npm-tools/node_modules/tailwindcss"
const { compile } = await import(TW + "/dist/lib.mjs")
const meta = JSON.parse(fs.readFileSync("meta.json", "utf8"))
const files = Object.keys(meta.inputs).filter(f => /\.(tsx?|jsx?)$/.test(f) && !f.includes("node_modules") && !f.includes("lucide-stub"))
const abs = f => path.isAbsolute(f) ? f : path.resolve(process.cwd(), f)
const cands = new Set()
for (const f of files) {
  let s = ""; try { s = fs.readFileSync(abs(f), "utf8") } catch { continue }
  for (const t of s.split(/[\s"'`{}<>,;]+/)) if (t && t.length < 200) cands.add(t)
}
// also scan the bundle itself (react/dom internals are irrelevant, but library class strings may appear)
const input = fs.readFileSync(TW + "/index.css", "utf8")
const compiler = await compile(input, {
  base: TW,
  loadStylesheet: async (id, base) => {
    const p = id === "tailwindcss" ? TW + "/index.css" : path.resolve(base, id)
    return { path: p, base: path.dirname(p), content: fs.readFileSync(p, "utf8") }
  },
})
const css = compiler.build([...cands])
fs.writeFileSync("tw.css", css)
console.log("files", files.length, "candidates", cands.size, "css bytes", css.length)
