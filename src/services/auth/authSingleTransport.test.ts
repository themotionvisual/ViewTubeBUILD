// Task 7 audit — the browser must have exactly one auth transport.
//
// authPolicy.ts decides; authSession.ts implements; nothing else may invent a
// second path. These are source-level assertions on purpose: the failure mode
// this guards against is someone adding a new file that reads a Google token
// out of storage or builds an implicit-grant URL, which no behavioural test of
// the existing modules would catch.

import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { describe, expect, it } from "vitest"

const SRC = join(process.cwd(), "src")

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      walk(full, out)
      continue
    }
    if (/\.(ts|tsx)$/.test(entry) && !/\.test\.(ts|tsx)$/.test(entry)) out.push(full)
  }
  return out
}

const sources = walk(SRC).map((full) => ({
  path: relative(SRC, full).split(sep).join("/"),
  text: readFileSync(full, "utf8"),
}))

const filesMatching = (pattern: RegExp): string[] =>
  sources.filter((source) => pattern.test(source.text)).map((source) => source.path).sort()

describe("single auth transport", () => {
  it("builds the implicit-grant URL in exactly one module", () => {
    expect(filesMatching(/response_type['"]?\s*,\s*['"]token['"]/)).toEqual(["services/auth/authSession.ts"])
  })

  it("only the gated session module touches the legacy storage keys", () => {
    // localDataInspector only lists the key so it can be shown and cleared; it
    // never reads or writes it. authSession names it in the purge list, which is
    // the one place allowed to delete legacy credentials.
    expect(filesMatching(/['"]yt_oauth_code['"]/)).toEqual([
      "services/auth/authSession.ts",
      "services/localDataInspector.ts",
    ])
    expect(filesMatching(/['"]vt_session['"]/)).toEqual([
      "services/auth/authSession.ts",
      "services/localDataInspector.ts",
    ])
  })

  it("keeps the transport decision in the policy module only", () => {
    const deciders = filesMatching(/VITE_ALLOW_LEGACY_IMPLICIT_AUTH/)
    expect(deciders).toEqual(["services/auth/authPolicy.ts"])
  })

  it("does not let a caller write a Google access token into storage", () => {
    // setImplicitSession is module-private to authSession.ts; any other file
    // writing `accessToken` into localStorage would be a second session source.
    const writers = sources
      .filter((source) => /localStorage\.setItem\([^)]*accessToken/.test(source.text))
      .map((source) => source.path)
    expect(writers).toEqual([])
  })

  it("frozen 2026-12-09: direct upload endpoints that still need the server proxy", () => {
    // These two predate task 7 and are the remaining browser-to-Google write
    // paths. They are listed so the set cannot grow; migrating them is tracked
    // in docs/auth/SINGLE_TRANSPORT_CERTIFICATION_2026-12-09.md and must shrink
    // this list, never extend it.
    expect(filesMatching(/www\.googleapis\.com\/upload/)).toEqual([
      "services/googleService.ts",
      "services/youtube/youtubeDataFetcher.ts",
    ])
  })

  it("uploads through the account server or fails loudly", () => {
    const upload = sources.find((source) => source.path === "services/youtube/youtubeUploadService.ts")
    expect(upload).toBeDefined()
    expect(upload?.text).not.toMatch(/XMLHttpRequest/)
    expect(upload?.text).toContain("YOUTUBE_UPLOAD_REQUIRES_SERVER")
  })
})
