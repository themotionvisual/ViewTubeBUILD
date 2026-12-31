import React, { useMemo, useState } from "react"
import {
  connectedCompleteSetForCandidate,
  type PublisherMetadataCandidate,
  type PublisherMetadataCandidateField,
  type PublisherMetadataCompleteSet,
} from "../../services/publisherMetadataCandidates"
import { SubToolboxActions, SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import {
  SubToolboxButton,
  SubToolboxMenu,
  SubToolboxOutputCard,
} from "../subtoolbox/SubToolboxPrimitives"

export interface PublisherFieldCandidateDropdownProps {
  field: PublisherMetadataCandidateField
  candidates: PublisherMetadataCandidate[]
  currentValue: string
  completeSets?: PublisherMetadataCompleteSet[]
  canSave?: boolean
  onApply: (candidate: PublisherMetadataCandidate) => void
  onSave?: (candidate: PublisherMetadataCandidate) => void
  onOpenFullSet?: (setId: string) => void
}

const truncate = (value: string, max = 72) =>
  value.length > max ? `${value.slice(0, max - 1)}…` : value

export const PublisherFieldCandidateDropdown: React.FC<PublisherFieldCandidateDropdownProps> = ({
  field,
  candidates,
  currentValue,
  completeSets = [],
  canSave = false,
  onApply,
  onSave,
  onOpenFullSet,
}) => {
  const fieldCandidates = useMemo(
    () => candidates.filter(candidate => candidate.field === field),
    [candidates, field],
  )
  const [selectedId, setSelectedId] = useState(fieldCandidates[0]?.id || "")
  const [previewOpen, setPreviewOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const selected = fieldCandidates.find(candidate => candidate.id === selectedId) || fieldCandidates[0] || null
  const connectedSet = selected ? connectedCompleteSetForCandidate(selected, completeSets) : null
  const openSetId = connectedSet?.id || null

  if (!fieldCandidates.length) return null

  return (
    <SubToolboxStack density="dense" className="mt-2" data-vt-publisher-field-candidates={field}>
      <SubToolboxMenu
        ariaLabel={`${field} candidates`}
        value={selected?.id || ""}
        triggerLabel={selected ? `${truncate(selected.value)} · ${selected.scores.combined}` : `Choose ${field} candidate`}
        options={fieldCandidates.map(candidate => ({
          value: candidate.id,
          label: `${truncate(candidate.value, 96)} · ${candidate.style} · ${candidate.scores.combined} estimate`,
        }))}
        onValueChange={setSelectedId}
      />
      {selected ? (
        <div className="text-xs font-bold opacity-70">
          {selected.style} · general quality {selected.scores.generalQuality} · YouTube performance potential {selected.scores.youtubePerformancePotential} · combined {selected.scores.combined} (estimates)
        </div>
      ) : null}
      <SubToolboxActions columns={4} forceRow>
        <SubToolboxButton size="compact" disabled={!selected} onClick={() => { setPreviewOpen(current => !current); setCompareOpen(false) }}>
          Preview
        </SubToolboxButton>
        <SubToolboxButton size="compact" tone="success" disabled={!selected} onClick={() => selected && onApply(selected)}>
          Apply
        </SubToolboxButton>
        <SubToolboxButton size="compact" disabled={!selected} onClick={() => { setCompareOpen(current => !current); setPreviewOpen(false) }}>
          Compare
        </SubToolboxButton>
        {onSave ? (
          <SubToolboxButton size="compact" tone="neutral" disabled={!selected || !canSave} onClick={() => selected && onSave(selected)}>
            Save
          </SubToolboxButton>
        ) : <span />}
      </SubToolboxActions>
      {openSetId && onOpenFullSet ? (
        <SubToolboxButton size="compact" onClick={() => onOpenFullSet(openSetId)}>
          Open Full Set
        </SubToolboxButton>
      ) : null}
      {previewOpen && selected ? (
        <SubToolboxOutputCard title={`${field.toUpperCase()} PREVIEW`} badge="ESTIMATE">
          <div className={field === "title" ? "text-base font-black" : "whitespace-pre-wrap text-sm font-semibold"}>{selected.value}</div>
        </SubToolboxOutputCard>
      ) : null}
      {compareOpen && selected ? (
        <SubToolboxOutputCard title={`${field.toUpperCase()} COMPARE`} badge="WORKING VS CANDIDATE">
          <SubToolboxStack density="dense">
            <div>
              <div className="text-[10px] font-black uppercase opacity-50">Current working input</div>
              <div className="whitespace-pre-wrap text-sm font-semibold">{currentValue || "Empty"}</div>
            </div>
            <div>
              <div className="text-[10px] font-black uppercase opacity-50">Candidate</div>
              <div className="whitespace-pre-wrap text-sm font-semibold">{selected.value}</div>
            </div>
          </SubToolboxStack>
        </SubToolboxOutputCard>
      ) : null}
    </SubToolboxStack>
  )
}

export default PublisherFieldCandidateDropdown
