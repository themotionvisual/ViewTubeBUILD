// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest"
import { clearGenerationRecords, createGenerationRecord } from "./generationStore"

describe("generation store runtime invalidation", () => {
 beforeEach(() => {
  localStorage.clear()
 })

 it("publishes a runtime invalidation event when a generation record is created", () => {
  const received: CustomEvent[] = []
  const listener = (event: Event) => {
   if (event instanceof CustomEvent) received.push(event)
  }
  window.addEventListener("vt_generation_records_changed", listener)
  try {
   createGenerationRecord({ toolId: "script-architect", status: "complete" } as any)
   const event = received[0]
   if (!event) throw new Error("Expected a CustomEvent invalidation payload.")
   expect(event.detail).toMatchObject({ operation: "create" })
  } finally {
   window.removeEventListener("vt_generation_records_changed", listener)
  }
 })

 it("publishes a runtime invalidation event when generation history is cleared", () => {
  const received: CustomEvent[] = []
  const listener = (event: Event) => {
   if (event instanceof CustomEvent) received.push(event)
  }
  window.addEventListener("vt_generation_records_changed", listener)
  try {
   localStorage.setItem("vt_supertool_generations_v1", JSON.stringify([{ id: "generation-1" }]))
   clearGenerationRecords()
   const event = received[0]
   if (!event) throw new Error("Expected a CustomEvent invalidation payload.")
   expect(event.detail).toMatchObject({ operation: "clear", count: 0 })
  } finally {
   window.removeEventListener("vt_generation_records_changed", listener)
  }
 })
})
