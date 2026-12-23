import fs from "node:fs"
const pre = fs.readFileSync("/opt/npm-tools/node_modules/tailwindcss/preflight.css","utf8")
const css = fs.readFileSync("out/entry.css","utf8")
const js = fs.readFileSync("out/entry.js","utf8").replace(/<\/script/gi, "<\\/script")
const chromeCss = fs.readFileSync("chrome.css","utf8")
const chromeJs = fs.readFileSync("chrome.js","utf8")
const util = `.grid{display:grid}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.gap-0{gap:0}.gap-2{gap:.5rem}.bg-white{background:#fff}.flex{display:flex}.flex-wrap{flex-wrap:wrap}.items-center{align-items:center}`
import { execSync } from "node:child_process"
const commit = execSync("git rev-parse --short HEAD").toString().trim()
const date = new Date().toISOString().slice(0, 10)
const body = fs.readFileSync("chrome.html","utf8").replace("__COMMIT__", commit).replace("__DATE__", date)
const html = `<title>Studio Primitive Library</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Bebas+Neue&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap">

<style>${css}</style>
<style>${chromeCss}</style>
${body}
<script>${js}</script>
<script>${chromeJs}</script>
`
fs.writeFileSync("library.html", html)
console.log("bytes", html.length)
