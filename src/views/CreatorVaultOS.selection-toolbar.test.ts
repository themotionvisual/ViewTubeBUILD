import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.resolve(process.cwd(), "src/views/CreatorVaultOS.tsx"), "utf8")
const projectBuildCommand = fs.readFileSync(path.resolve(process.cwd(), "src/components/projects/ProjectBuildCommand.tsx"), "utf8")

describe("CreatorVaultOS selection toolbar and Inspector layout", () => {
 it("keeps selection actions in the Asset Library flow instead of a fixed bottom overlay", () => {
  expect(source).not.toMatch(/aria-label="Vault selection actions"[\s\S]{0,240}className="fixed inset-x-2 bottom-2/)
  expect(source).toMatch(/title="Asset Library"[\s\S]{0,1600}aria-label="Vault selection actions"/)
  expect(source).toContain('{selectedAssetIds.length} Selected')
  expect(source).toContain('label="Send to ViewTube"')
 })

 it("keeps the Inspector toolbox available when nothing is selected", () => {
  expect(source).toContain('title="Inspector"')
  expect(source).toContain('"Select an asset to inspect its metadata and provenance."')
  expect(source).toContain('data-vault-workbench-module="inspector"')
  expect(source).not.toContain('data-vault-mobile-sheet="inspector"')
  expect(source).not.toContain('label="Close Inspector"')
  expect(source).toContain('ref={inspectorRef}')
  expect(source).toMatch(/persistenceId="vault-inspector"[\s\S]{0,300}\{selectedAsset \? \(\s*<div className="flex flex-col gap-3">/)
  expect(source).toContain('xl:grid-cols-[minmax(220px,0.72fr)_minmax(0,2.1fr)_minmax(260px,0.9fr)]')
 })

 it("keeps Activity compact while idle and exposes a live job summary", () => {
  expect(source).toContain('title="Activity"')
  expect(source).toContain("subtitle={activeVaultTasks.length ?")
  expect(source).toContain("isOpenInitial={Boolean(activeVaultTasks.length || failedVaultTasks.length)}")
  expect(source).toContain("No active jobs")
  expect(source).toContain("failed · open to review")
 })

 it("provides duplicate, similarity, and unreferenced-asset review tools", () => {
  expect(source).toContain('title="Similarity & Usage Review"')
  expect(source).toContain('data-vault-relationship-review')
  expect(source).toContain('data-vault-inspector-duplicates')
  expect(source).not.toContain('data-vault-exact-duplicates')
  expect(source).toContain('data-vault-similar-pairs')
  expect(source).toContain('data-vault-unreferenced-assets')
  expect(source).toContain('hammingDistanceHex(')
  expect(source).toContain('getVaultAssetUsage(asset.id)')
  expect(source).toContain('label="Compare Group"')
  expect(source).toContain('label="Compare Pair"')
  expect(source).toContain('does not prove an asset is safe to delete')
 })

 it("provides a Vault Asset Health center with actionable issue groups", () => {
  expect(source).toContain('title="Asset Health"')
  expect(source).toContain('data-vault-health-center')
  expect(source).toContain('data-vault-health-group={group.id}')
  expect(source).toContain('id: "unassigned"')
  expect(source).toContain('id: "untagged"')
  expect(source).toContain('id: "flagged"')
  expect(source).toContain('id: "missing-preview"')
  expect(source).toContain('persistenceId="vault-asset-health"')
  expect(source).not.toContain('data-vault-project-readiness-center')
  expect(source).not.toContain('getVaultProjectReadiness({')
  expect(projectBuildCommand).toContain('data-project-packaging-readiness={project.id}')
  expect(projectBuildCommand).toContain('getVaultProjectReadiness({')
  expect(projectBuildCommand).toContain('Missing final video')
 })

 it("keeps completed jobs collapsed behind Activity history", () => {
  expect(source).toContain('const completedVaultTasks = tasks.filter((task) => task.status === "completed")')
  /* Completed history is collapsed behind an explicit toggle instead of a hard slice. */
  expect(source).toContain('...(showVaultTaskHistory ? completedVaultTasks : [])')
  expect(source).toContain('showVaultTaskHistory && tasks.some((task) => task.status === "completed")')
  expect(source).toContain("showVaultTaskHistory")
  expect(source).toContain('data-vault-task-status={task.status}')
  expect(source).toContain('label="Clear Completed"')
 })

 it("renders Compare Assets separately while version history belongs to Inspector", () => {
  expect(source).toContain('title="Compare Assets"')
  expect(source).toContain('persistenceId="vault-compare-versions"')
  expect(source).toContain('moduleStyle("compare-versions" as VaultWorkspaceModuleId)')
  expect(source).toContain('data-vault-compare-versions')
  expect(source).toContain('isOpenInitial={Boolean(comparePair)}')
  expect(source).toContain('data-vault-inspector-version-history')
  expect(source).toContain('aria-label="Version history"')
  expect(source).not.toMatch(/title="Compare Assets"[\s\S]{0,900}Version History/)
 })

 it("preserves the contextual action set and keeps Compare gated to exactly two assets", () => {
  expect(source).toContain('label="Tag"')
  expect(source).toContain('label="Batch"')
  expect(source).toContain('label="Group"')
  expect(source).toContain('label="Compare"')
  expect(source).toContain('disabled={selectedAssetIds.length !== 2}')
  expect(source).toMatch(/label="Metadata"[^\n]*onClick={openSelectedInspector}/)
  expect(source).toContain('label="Export"')
  expect(source).toContain('label="Clear"')
  expect(source).toContain('aria-label="Quick add selected assets to collection"')
  expect(source).toContain('onClick={addSelectionToCollection}')
  expect(source).toContain('compareVersionsRef.current?.scrollIntoView')
 })
 
 it("exposes inspectable task details, failure context, retry count, and result-asset navigation", () => {
  expect(source).toContain('const [inspectedTaskId, setInspectedTaskId] = useState<string | null>(null)')
  expect(source).toContain('label={inspectedTaskId === task.id ? "Hide Details" : "Inspect Task"}')
  expect(source).toContain('data-vault-task-details={task.id}')
  expect(source).toContain('task.error ? <div role="alert"')
  expect(source).toContain('task.resultAssetName ?')
  expect(source).toContain('label="Select Result Asset"')
  expect(source).toContain('Retry attempts:')
 })

 it("exposes task progress as an accessible progress bar in Activity", () => {
  expect(source).toContain('role="progressbar"')
  expect(source).toContain('aria-valuemin={0}')
  expect(source).toContain('aria-valuemax={100}')
  expect(source).toContain('aria-valuenow={Math.round(task.progress)}')
  expect(source).toContain('data-vault-task-progress')
 })

 it("separates Project assignment from manual Group management", () => {
  const start = source.indexOf('aria-label="Vault group builder"')
  const end = source.indexOf('aria-label="Send to ViewTube"', start)
  const builder = source.slice(start, end)
  const projectStart = builder.indexOf('data-vault-project-assignment')
  const groupsStart = builder.indexOf('data-vault-group-management')
  expect(projectStart).toBeGreaterThanOrEqual(0)
  expect(groupsStart).toBeGreaterThan(projectStart)
  const projectSection = builder.slice(projectStart, groupsStart)
  const groupSection = builder.slice(groupsStart)
  expect(projectSection).toContain("Attach Selection to Project")
  expect(projectSection).toContain("Create Project From Selection")
  expect(groupSection).toContain("Create Group From Selection")
  expect(groupSection).toContain("Add Selection to Group")
  expect(groupSection).not.toContain("Create Project From Selection")
 })

})