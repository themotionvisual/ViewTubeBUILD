import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { CANONICAL_METADATA_SECTIONS, PRIMARY_METADATA_SECTIONS, SECONDARY_METADATA_SECTIONS } from "./CanonicalMetadataSections"

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")

describe("canonical metadata section hierarchy", () => {
  it("keeps the required 13 sections in the canonical order", () => {
    expect(CANONICAL_METADATA_SECTIONS).toEqual([
      "video-upload",
      "title",
      "thumbnail",
      "visibility",
      "audience",
      "timestamps",
      "description",
      "location",
      "playlists",
      "community",
      "ai-use",
      "tags",
      "category",
    ])
  })

  it("keeps secondary sections lower-weight while preserving their positions", () => {
    expect(PRIMARY_METADATA_SECTIONS).toEqual([
      "video-upload",
      "title",
      "thumbnail",
      "description",
      "playlists",
      "tags",
      "category",
    ])
    expect(SECONDARY_METADATA_SECTIONS).toEqual([
      "visibility",
      "audience",
      "timestamps",
      "location",
      "community",
      "ai-use",
    ])
  })

  it("keeps Publisher candidate dropdown slots optional and hidden with field actions", () => {
    const metadata = read("src/components/metadata/CanonicalMetadataSections.tsx")
    const manager = read("src/views/VideoManager.tsx")
    expect(metadata).toContain('fieldCandidateSlots?: Partial<Record<"title" | "description" | "tags", React.ReactNode>>')
    expect(metadata).toContain("showFieldActions ? fieldCandidateSlots?.[field] || null : null")
    expect(metadata).toContain('renderFieldCandidateSlot("title")')
    expect(metadata).toContain('renderFieldCandidateSlot("description")')
    expect(metadata).toContain('renderFieldCandidateSlot("tags")')
    expect(manager).not.toContain("fieldCandidateSlots")
    expect(manager).not.toContain("PublisherFieldCandidateDropdown")
    expect(manager).not.toContain("PublisherCompleteSetsPanel")
    expect(manager).not.toContain("HIDE FIELD ACTIONS")
    expect(manager).not.toContain("SHOW FIELD ACTIONS")
    expect(manager).not.toContain("Apply All")
    expect(manager).not.toContain("SAVE PACKAGE")
    expect(manager).not.toContain("REAPPLY LAST SAVE")
    expect(manager).not.toContain("PublisherMetadataPackageOptions")
  })
})
