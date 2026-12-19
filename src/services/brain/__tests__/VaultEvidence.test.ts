import { describe, expect, it } from "vitest"
import { runEvidenceProducer } from "../EvidenceProducer"
import { isEvidenceRecord } from "../EvidenceRecord"
import {
 MAX_VAULT_NAME_LENGTH,
 type VaultEvidenceInput,
 buildVaultEvidenceRecords,
 vaultEvidenceProducer,
} from "../VaultEvidence"

const asset = (over: Record<string, unknown> = {}) => ({
 id: "a1",
 name: "Intro thumbnail v2",
 kind: "image",
 source: "upload",
 projectId: "p1",
 projectName: "Launch",
 toolId: null,
 generationId: "gen-secret",
 tags: ["private-tag"],
 updatedAt: Date.UTC(2026, 11, 1, 12),
 ...over,
})

const input = (assets: Array<Record<string, unknown>> = [asset()], vaultAccessAllowed = true): VaultEvidenceInput =>
 ({ assets, vaultAccessAllowed } as unknown as VaultEvidenceInput)

describe("buildVaultEvidenceRecords", () => {
 it("fails closed without scope, input or Vault access", () => {
  expect(buildVaultEvidenceRecords(input(), "", "p1")).toEqual([])
  expect(buildVaultEvidenceRecords(input(), "channel-1", "")).toEqual([])
  expect(buildVaultEvidenceRecords(null, "channel-1", "p1")).toEqual([])
  expect(buildVaultEvidenceRecords(input([asset()], false), "channel-1", "p1")).toEqual([])
 })

 it("includes only assets from the requested project", () => {
  const records = buildVaultEvidenceRecords(input([
   asset({ id: "a1" }),
   asset({ id: "a2", projectId: "p2" }),
   asset({ id: "a3", projectId: null }),
  ]), "channel-1", "p1")
  expect(records.map((record) => record.entityId)).toEqual(["a1"])
 })

 it("projects asset metadata as an observed vault record without private fields", () => {
  const [record] = buildVaultEvidenceRecords(input(), "channel-1", "p1")
  expect(isEvidenceRecord(record)).toBe(true)
  expect(record).toMatchObject({
   owner: "vault",
   channelId: "channel-1",
   projectId: "p1",
   assetId: "a1",
   metric: "vault_asset",
   value: "Intro thumbnail v2",
   entityType: "vault-image",
   epistemicState: "OBSERVED",
   observedAt: null,
   updatedAt: "2026-12-01T12:00:00.000Z",
  })
  const serialized = JSON.stringify(record)
  expect(serialized).not.toContain("private-tag")
  expect(serialized).not.toContain("gen-secret")
  expect(record.limitations?.join(" ")).toContain("no channel id")
 })

 it("clamps long names and skips nameless assets", () => {
  const records = buildVaultEvidenceRecords(input([
   asset({ id: "long", name: "x".repeat(500) }),
   asset({ id: "blank", name: "   " }),
  ]), "channel-1", "p1")
  expect(records).toHaveLength(1)
  expect(String(records[0].value)).toHaveLength(MAX_VAULT_NAME_LENGTH)
 })

 it("orders newest first and bounds the record count", () => {
  const assets = [1, 2, 3].map((n) => asset({ id: `a${n}`, updatedAt: Date.UTC(2026, 11, n) }))
  const records = buildVaultEvidenceRecords(input(assets), "channel-1", "p1", { maximumRecords: 2 })
  expect(records.map((record) => record.entityId)).toEqual(["a3", "a2"])
 })
})

describe("vaultEvidenceProducer", () => {
 it("requires both channel and project scope", () => {
  expect(runEvidenceProducer(vaultEvidenceProducer, input(), { channelId: "channel-1" })).toEqual([])
  expect(runEvidenceProducer(vaultEvidenceProducer, input(), { projectId: "p1" })).toEqual([])
  expect(runEvidenceProducer(vaultEvidenceProducer, input(), { channelId: "channel-1", projectId: "p1" })).toHaveLength(1)
  expect(runEvidenceProducer(vaultEvidenceProducer, input(), { channelId: "channel-1", projectId: "p2" })).toEqual([])
 })
})
