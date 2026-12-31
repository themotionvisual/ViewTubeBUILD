import React, { useMemo, useState } from "react"
import {
  PUBLISHER_METADATA_CANDIDATE_FIELDS,
  type PublisherMetadataCandidateField,
  type PublisherMetadataCompleteSet,
} from "../../services/publisherMetadataCandidates"
import { SubToolbox } from "../Toolbox"
import { SubToolboxActions, SubToolboxGrid, SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import {
  SubToolboxButton,
  SubToolboxOutputCard,
  SubToolboxSelectableTag,
  SubToolboxStatePanel,
} from "../subtoolbox/SubToolboxPrimitives"
import { Sparkles } from "lucide-react"

export interface PublisherCompleteSetsPanelProps {
  sets: PublisherMetadataCompleteSet[]
  current: { title: string; description: string; tags: string }
  focusedSetId?: string | null
  onApplyAll: (set: PublisherMetadataCompleteSet) => void
  onApplySelected: (set: PublisherMetadataCompleteSet, fields: PublisherMetadataCandidateField[]) => void
}

export const PublisherCompleteSetsPanel: React.FC<PublisherCompleteSetsPanelProps> = ({
  sets,
  current,
  focusedSetId = null,
  onApplyAll,
  onApplySelected,
}) => {
  const ranked = useMemo(() => [...sets].sort((left, right) => left.rank - right.rank), [sets])
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [selectingSetId, setSelectingSetId] = useState<string | null>(null)
  const [selectedFields, setSelectedFields] = useState<PublisherMetadataCandidateField[]>([...PUBLISHER_METADATA_CANDIDATE_FIELDS])
  const compareSets = compareIds
    .map(id => ranked.find(set => set.id === id) || null)
    .filter((set): set is PublisherMetadataCompleteSet => Boolean(set))

  const toggleCompare = (setId: string) => {
    setCompareIds(currentIds => {
      if (currentIds.includes(setId)) return currentIds.filter(id => id !== setId)
      if (currentIds.length >= 2) return [currentIds[1], setId]
      return [...currentIds, setId]
    })
  }

  if (!ranked.length) return null

  return (
    <SubToolbox title="Ranked complete sets" icon={<Sparkles size={20} strokeWidth={3} />} collapsible isOpenInitial>
      <SubToolboxStack density="dense">
        <SubToolboxStatePanel
          state="ready"
          message="Complete sets are ranked by estimate scores. Apply All and Select Fields update working inputs only. They do not save or publish."
        />
        {ranked.map(set => {
          const focused = focusedSetId === set.id || focusedSetId === set.sourceSetId
          const selecting = selectingSetId === set.id
          return (
            <SubToolboxOutputCard
              key={set.id}
              title={`RANK ${set.rank} · ${set.style}`}
              badge={`${set.scores.combined} ESTIMATE`}
              className={focused ? "ring-2 ring-offset-2" : undefined}
            >
              <SubToolboxStack density="dense">
                <div className="text-base font-black">{set.title}</div>
                <div className="whitespace-pre-wrap text-sm font-semibold opacity-80">{set.description}</div>
                <div className="text-xs font-bold opacity-70">{set.tags}</div>
                <div className="text-xs font-bold opacity-70">
                  General quality {set.scores.generalQuality} · YouTube performance potential {set.scores.youtubePerformancePotential} · combined {set.scores.combined} (estimates)
                </div>
                <SubToolboxActions columns={3} forceRow>
                  <SubToolboxButton size="compact" selected={compareIds.includes(set.id)} onClick={() => toggleCompare(set.id)}>
                    {compareIds.includes(set.id) ? "Selected for compare" : "Compare"}
                  </SubToolboxButton>
                  <SubToolboxButton size="compact" tone="success" onClick={() => onApplyAll(set)}>
                    Apply All
                  </SubToolboxButton>
                  <SubToolboxButton
                    size="compact"
                    onClick={() => {
                      setSelectingSetId(selecting ? null : set.id)
                      setSelectedFields([...PUBLISHER_METADATA_CANDIDATE_FIELDS])
                    }}
                  >
                    Select Fields
                  </SubToolboxButton>
                </SubToolboxActions>
                {selecting ? (
                  <SubToolboxStack density="dense">
                    <div className="flex flex-wrap gap-2">
                      {PUBLISHER_METADATA_CANDIDATE_FIELDS.map(field => (
                        <SubToolboxSelectableTag
                          key={field}
                          selected={selectedFields.includes(field)}
                          onClick={() => setSelectedFields(currentFields =>
                            currentFields.includes(field)
                              ? currentFields.filter(item => item !== field)
                              : [...currentFields, field],
                          )}
                        >
                          {field.toUpperCase()}
                        </SubToolboxSelectableTag>
                      ))}
                    </div>
                    <SubToolboxButton
                      tone="success"
                      disabled={!selectedFields.length}
                      onClick={() => onApplySelected(set, selectedFields)}
                    >
                      Apply selected fields
                    </SubToolboxButton>
                  </SubToolboxStack>
                ) : null}
              </SubToolboxStack>
            </SubToolboxOutputCard>
          )
        })}
        {compareSets.length === 2 ? (
          <SubToolboxGrid minItemWidth="compact">
            {compareSets.map(set => (
              <SubToolboxOutputCard key={`compare-${set.id}`} title={`SET ${set.rank}`} badge="SIDE BY SIDE">
                <SubToolboxStack density="dense">
                  <div>
                    <div className="text-[10px] font-black uppercase opacity-50">Title</div>
                    <div className="text-sm font-black">{set.title}</div>
                    <div className="text-xs opacity-60">Current: {current.title || "Empty"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase opacity-50">Description</div>
                    <div className="whitespace-pre-wrap text-sm font-semibold">{set.description}</div>
                    <div className="text-xs opacity-60">Current: {current.description || "Empty"}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase opacity-50">Tags</div>
                    <div className="text-sm font-semibold">{set.tags}</div>
                    <div className="text-xs opacity-60">Current: {current.tags || "Empty"}</div>
                  </div>
                </SubToolboxStack>
              </SubToolboxOutputCard>
            ))}
          </SubToolboxGrid>
        ) : (
          <SubToolboxStatePanel state="empty" message="Select two complete sets to compare them side by side." />
        )}
      </SubToolboxStack>
    </SubToolbox>
  )
}

export default PublisherCompleteSetsPanel
