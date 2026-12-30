/**
 * Roadmap item 14: CSV / Document Analytics
 *
 * The YouTube Studio CSV import workspace: upload a Studio export, see how its
 * files group into report packages, check which CSV-critical statistics it
 * supplies, and confirm both the merge result and the master table columns the
 * data unlocks. All parsing and merging is delegated to the canonical services;
 * this page is presentation plus upload orchestration.
 */
import React from "react"
import { CapabilityPageShell } from "../shared/CapabilityPageShell"
import { CAPABILITY_BY_SLUG } from "../../capabilities/registry"
import StudioCsvImportWorkspace from "./StudioCsvImportWorkspace"

const capability = CAPABILITY_BY_SLUG["csv-document-analytics"]

export default function CsvDocumentAnalyticsPage() {
  return (
    <CapabilityPageShell capability={capability}>
      <StudioCsvImportWorkspace />
    </CapabilityPageShell>
  )
}
