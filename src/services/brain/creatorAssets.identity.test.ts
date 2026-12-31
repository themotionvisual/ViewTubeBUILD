// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest"
import { attachAssetToContentBuild, getContentBuild, resetContentBuildRepositoryForTests } from "../asset-engine/ContentBuildRepository"
import { createVideoPackage } from "../video-package/packageValidation"
import {
  resetVideoPackageRepositoryForTests,
  saveVideoPackage,
} from "../video-package/VideoPackageRepository"
import {
  assertMetadataGenerationContextCurrent,
  assertVideoPackageIdentityCurrent,
} from "./creatorAssets"

describe("metadata Video Package identity gate", () => {
  beforeEach(() => {
    resetVideoPackageRepositoryForTests()
    resetContentBuildRepositoryForTests()
  })

  it("accepts the exact active package identity and revision", () => {
    const saved = saveVideoPackage(createVideoPackage({
      id: "vp-metadata-identity",
      contentBuildId: "cb-metadata-identity",
      channelId: "channel-metadata-identity",
      projectId: "project-metadata-identity",
      workingTitle: "Metadata identity",
      format: "long",
    }))

    expect(() => assertVideoPackageIdentityCurrent({
      projectId: saved.projectId,
      contentBuildId: saved.contentBuildId,
      videoPackageId: saved.id,
      videoPackageVersion: saved.version,
      videoPackageContentBuildRevision: saved.contentBuildRevision,
      videoId: saved.videoId,
    })).not.toThrow()
  })

  it("rejects a ContentBuild revision that changes before candidate promotion", () => {
    const saved = saveVideoPackage(createVideoPackage({
      id: "vp-metadata-build-stale",
      contentBuildId: "cb-metadata-build-stale",
      channelId: "channel-metadata-build-stale",
      projectId: "project-metadata-build-stale",
      workingTitle: "Metadata build stale",
      format: "long",
    }))
    const capturedBuild = getContentBuild(saved.contentBuildId)
    expect(capturedBuild).not.toBeNull()

    const record = {
      channelId: saved.channelId,
      projectId: saved.projectId,
      contentBuildId: saved.contentBuildId,
      contextRevision: capturedBuild!.revision,
      videoPackageId: saved.id,
      videoPackageVersion: saved.version,
      videoPackageContentBuildRevision: saved.contentBuildRevision,
      videoId: saved.videoId,
    }
    expect(() => assertMetadataGenerationContextCurrent(record)).not.toThrow()

    attachAssetToContentBuild(saved.contentBuildId, "asset-created-after-generation", {
      toolId: "concurrent-editor",
    })
    expect(() => assertMetadataGenerationContextCurrent(record)).toThrow(/ContentBuild revision changed/i)
  })

  it("rejects a package version that changed after the request was prepared", () => {
    const saved = saveVideoPackage(createVideoPackage({
      id: "vp-metadata-stale",
      contentBuildId: "cb-metadata-stale",
      channelId: "channel-metadata-stale",
      projectId: "project-metadata-stale",
      workingTitle: "Metadata stale",
      format: "long",
    }))

    expect(() => assertVideoPackageIdentityCurrent({
      projectId: saved.projectId,
      contentBuildId: saved.contentBuildId,
      videoPackageId: saved.id,
      videoPackageVersion: saved.version + 1,
      videoPackageContentBuildRevision: saved.contentBuildRevision,
    })).toThrow(/identity or revision changed/i)
  })

  it("rejects stale Video Package identity at the AssetGenerator dispatch boundary", () => {
    const saved = saveVideoPackage(createVideoPackage({
      id: "vp-metadata-dispatch",
      contentBuildId: "cb-metadata-dispatch",
      channelId: "channel-metadata-dispatch",
      projectId: "project-metadata-dispatch",
      workingTitle: "Metadata dispatch",
      format: "long",
    }))
    const request = {
      projectId: saved.projectId,
      contentBuildId: saved.contentBuildId,
      videoPackageId: saved.id,
      videoPackageVersion: saved.version,
      videoPackageContentBuildRevision: saved.contentBuildRevision,
      videoId: saved.videoId,
    }

    expect(() => assertAssetRequestVideoPackageIdentityCurrent(request)).not.toThrow()
    expect(() => assertAssetRequestVideoPackageIdentityCurrent({
      ...request,
      videoPackageVersion: saved.version + 1,
    })).toThrow(/Video Package identity or revision is stale/i)
  })

  it("fails closed when a partial package identity is supplied", () => {
    expect(() => assertVideoPackageIdentityCurrent({
      projectId: "project-metadata-missing",
      videoPackageVersion: 3,
    })).toThrow(/complete Video Package identity and version/i)
  })
})
