import React, { useMemo } from "react"
import { BarChart3 } from "lucide-react"
import {
  buildPublisherPostPublishLearning,
  type PublisherLearningFinding,
} from "../../services/publisherPostPublishLearning"
import { SubToolbox } from "../Toolbox"
import { SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import { SubToolboxOutputCard, SubToolboxStatePanel } from "../subtoolbox/SubToolboxPrimitives"

const LAYER_ORDER: PublisherLearningFinding["layer"][] = ["observed", "associated", "hypothesized", "concluded"]

export interface PublisherPostPublishLearningPanelProps {
  contentBuildId: string | null
  channelId?: string | null
  projectId?: string | null
  refreshKey?: number
}

export const PublisherPostPublishLearningPanel: React.FC<PublisherPostPublishLearningPanelProps> = ({
  contentBuildId,
  channelId = null,
  projectId = null,
  refreshKey = 0,
}) => {
  const view = useMemo(
    () => contentBuildId
      ? buildPublisherPostPublishLearning({ contentBuildId, channelId, projectId })
      : null,
    [contentBuildId, channelId, projectId, refreshKey],
  )

  if (!contentBuildId) return null

  return (
    <SubToolbox title="Post-publication learning" icon={<BarChart3 size={20} strokeWidth={3} />} collapsible isOpenInitial={false}>
      {!view?.published ? (
        <SubToolboxStatePanel
          state="empty"
          message="Publish this Project before metadata versions can be linked to analytics checkpoints."
        />
      ) : !view.findings.length ? (
        <SubToolboxStatePanel
          state="empty"
          message="No metadata versions or analytics checkpoints are linked yet."
        />
      ) : (
        <SubToolboxStack density="dense">
          <SubToolboxStatePanel state="ready" message={view.note} />
          {LAYER_ORDER.map(layer => {
            const findings = view.findings.filter(finding => finding.layer === layer)
            if (!findings.length) return null
            return (
              <SubToolboxOutputCard
                key={layer}
                title={layer === "observed" ? "MEASURED / OBSERVED" : layer === "associated" ? "ASSOCIATED" : layer === "hypothesized" ? "HYPOTHESES" : "CONCLUSIONS"}
                badge={String(findings.length)}
              >
                <SubToolboxStack density="dense">
                  {findings.map(finding => (
                    <div key={finding.id} className="border-b-2 border-black/10 pb-2 last:border-0">
                      <div className="text-[10px] font-black opacity-60">{finding.label}{finding.window ? ` · ${finding.window}` : ""}</div>
                      <div className="text-sm font-bold">{finding.statement}</div>
                      {finding.limitations[0] ? <div className="text-xs font-semibold opacity-70">{finding.limitations[0]}</div> : null}
                    </div>
                  ))}
                </SubToolboxStack>
              </SubToolboxOutputCard>
            )
          })}
        </SubToolboxStack>
      )}
    </SubToolbox>
  )
}
