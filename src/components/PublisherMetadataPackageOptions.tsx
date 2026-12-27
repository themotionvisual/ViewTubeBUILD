import React, { useMemo, useState } from "react"
import { Package } from "lucide-react"
import {
  getLastSavedPublisherMetadataPackage,
  listPublisherMetadataPackageOptions,
  type PublisherMetadataPackageOption,
} from "../services/publisherMetadataPackageOptions"
import { listMetadataHistory } from "../services/metadataHistory"
import { listContentBuildMetadataHistory } from "../services/asset-engine/ContentBuildRepository"
import { SubToolbox } from "./Toolbox"
import { SubToolboxActions, SubToolboxStack } from "./subtoolbox/SubToolboxLayouts"
import { SubToolboxButton, SubToolboxOutputCard, SubToolboxStatePanel } from "./subtoolbox/SubToolboxPrimitives"
import { PublisherPostPublishLearningPanel } from "./metadata/PublisherPostPublishLearningPanel"

export interface PublisherMetadataPackageOptionsProps {
  contentBuildId: string | null
  projectId?: string | null
  channelId?: string | null
  canSave?: boolean
  saveBusy?: boolean
  saveStatus?: string | null
  refreshKey?: number
  onSavePackage?: () => void
  onSaveAsOption?: () => void
  onReapplyLastSave?: () => void
  onApplyOption?: (option: PublisherMetadataPackageOption) => void
  sourceToolId?: string
}

const PublisherMetadataPackageOptions: React.FC<PublisherMetadataPackageOptionsProps> = ({
  contentBuildId,
  projectId = null,
  channelId = null,
  canSave = false,
  saveBusy = false,
  saveStatus = null,
  refreshKey = 0,
  onSavePackage,
  onSaveAsOption,
  onReapplyLastSave,
  onApplyOption,
}) => {
  const [compareAssetId, setCompareAssetId] = useState<string | null>(null)
  const options = useMemo(
    () => contentBuildId ? listPublisherMetadataPackageOptions(contentBuildId) : [],
    [contentBuildId, refreshKey],
  )
  const lastSaved = contentBuildId ? getLastSavedPublisherMetadataPackage(contentBuildId) : null
  const compareOption = options.find(option => option.assetId === compareAssetId) || null
  const history = useMemo(
    () => contentBuildId ? listMetadataHistory(contentBuildId).slice(0, 8) : [],
    [contentBuildId, refreshKey],
  )
  const metadataVersions = useMemo(
    () => contentBuildId ? listContentBuildMetadataHistory(contentBuildId).slice(-6).reverse() : [],
    [contentBuildId, refreshKey],
  )

  return (
    <SubToolbox title="Video Package" icon={<Package size={20} strokeWidth={3} />} collapsible isOpenInitial>
      <SubToolboxStack density="dense">
        <SubToolboxStatePanel
          state="ready"
          message="Working inputs, the last-saved package, and candidate history stay separate. Save Package does not publish. Reapply Last Save restores saved values only when you ask."
        />
        <SubToolboxActions columns={1}>
          <SubToolboxButton
            tone="success"
            disabled={saveBusy || !canSave}
            onClick={() => onSavePackage?.()}
          >
            {saveBusy ? "SAVING…" : "SAVE PACKAGE"}
          </SubToolboxButton>
          <SubToolboxButton
            tone="neutral"
            disabled={saveBusy || !canSave || !lastSaved}
            aria-label="Reapply Last Save"
            onClick={() => onReapplyLastSave?.()}
          >
            REAPPLY SAVE
          </SubToolboxButton>
          <SubToolboxButton
            tone="neutral"
            disabled={saveBusy || !canSave}
            onClick={() => onSaveAsOption?.()}
          >
            SAVE AS OPTION
          </SubToolboxButton>
        </SubToolboxActions>
        {saveStatus ? <SubToolboxStatePanel state={saveStatus.toLowerCase().includes("saved") || saveStatus.toLowerCase().includes("reapplied") ? "ready" : "error"} message={saveStatus} /> : null}
        {lastSaved ? (
          <SubToolboxOutputCard title="LAST SAVED PACKAGE" badge="CANONICAL">
            <div className="font-black text-base">{lastSaved.payload.title?.trim() || lastSaved.label}</div>
            <div className="text-sm font-semibold opacity-70 line-clamp-2">{lastSaved.payload.description?.trim() || "No description saved."}</div>
            <div className="text-xs font-bold opacity-60">{lastSaved.createdAt}</div>
          </SubToolboxOutputCard>
        ) : (
          <SubToolboxStatePanel state="empty" message="Save Package to create the last-saved canonical package for this Project." />
        )}

        {!contentBuildId ? (
          <SubToolboxStatePanel state="empty" message="Select a Project with a ContentBuild to browse saved package versions." />
        ) : !options.length ? (
          <SubToolboxStatePanel state="empty" message="Saved versions and options appear here after Save Package or Save as Option." />
        ) : (
          <SubToolboxStack density="dense">
            {options.map((option, index) => {
              const title = option.payload.title?.trim() || option.label
              const description = option.payload.description?.trim() || "No description saved."
              const tags = option.payload.tags?.trim() || "No tags saved."
              return (
                <SubToolboxOutputCard
                  key={option.assetId}
                  title={option.selected ? "LAST SAVED SET" : option.label || ("OPTION " + (index + 1))}
                  badge={option.selected ? "SAVED" : "OPTION " + (index + 1)}
                >
                  <SubToolboxStack density="dense">
                    {option.payload.thumbnailPreviewUrl ? <img src={option.payload.thumbnailPreviewUrl} alt={`Thumbnail for ${title}`} className="max-h-36 w-full rounded border-2 border-black object-contain" /> : null}
                    <div className="font-black text-base">{title}</div>
                    <div className="text-sm font-semibold opacity-70 line-clamp-2">{description}</div>
                    <div className="text-xs font-bold opacity-60 line-clamp-2">{tags}</div>
                    <SubToolboxActions columns={1}>
                      <SubToolboxButton
                        tone="success"
                        onClick={() => onApplyOption?.(option)}
                      >
                        APPLY
                      </SubToolboxButton>
                      <SubToolboxButton
                        tone={compareAssetId === option.assetId ? "success" : "ink"}
                        onClick={() => setCompareAssetId(current => current === option.assetId ? null : option.assetId)}
                      >
                        {compareAssetId === option.assetId ? "CLOSE COMPARE" : "COMPARE"}
                      </SubToolboxButton>
                    </SubToolboxActions>
                  </SubToolboxStack>
                </SubToolboxOutputCard>
              )
            })}
          </SubToolboxStack>
        )}

        {compareOption ? (
          <SubToolboxOutputCard title="METADATA COMPARISON" badge="SIDE BY SIDE">
            <SubToolboxStack density="dense">
              {(["title", "description", "tags", "category", "visibility", "playlistIds"] as const).map(field => (
                <div key={field} className="grid grid-cols-2 gap-2 border-b-2 border-black/10 pb-2 last:border-0">
                  <div className="min-w-0"><div className="text-[10px] font-black opacity-60">LAST SAVED · {field.toUpperCase()}</div><div className="whitespace-pre-wrap break-words text-sm font-bold">{String(lastSaved?.payload[field] ?? "—")}</div></div>
                  <div className="min-w-0"><div className="text-[10px] font-black opacity-60">COMPARE · {field.toUpperCase()}</div><div className="whitespace-pre-wrap break-words text-sm font-bold">{String(compareOption.payload[field] ?? "—")}</div></div>
                </div>
              ))}
            </SubToolboxStack>
          </SubToolboxOutputCard>
        ) : null}

        <SubToolboxOutputCard title="PACKAGE HISTORY" badge={String(metadataVersions.length || history.length)}>
          {metadataVersions.length ? (
            <SubToolboxStack density="dense">
              {metadataVersions.map(entry => (
                <div key={entry.metadataVersionId} className="text-sm font-bold">
                  {entry.operation.toUpperCase()} · {entry.fields.map(field => field.field).join(", ") || "package"} · {entry.occurredAt}
                </div>
              ))}
            </SubToolboxStack>
          ) : history.length ? (
            <SubToolboxStack density="dense">
              {history.map(event => (
                <div key={event.id} className="text-sm font-bold">
                  {event.eventType.replaceAll(".", " ").toUpperCase()} · {event.timestamp}
                </div>
              ))}
            </SubToolboxStack>
          ) : (
            <div className="text-sm font-semibold opacity-70">No package history recorded yet.</div>
          )}
        </SubToolboxOutputCard>

        <PublisherPostPublishLearningPanel
          contentBuildId={contentBuildId}
          channelId={channelId}
          projectId={projectId}
          refreshKey={refreshKey}
        />
      </SubToolboxStack>
    </SubToolbox>
  )
}

export default PublisherMetadataPackageOptions
