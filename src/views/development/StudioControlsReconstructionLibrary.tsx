import React from "react"
import { Layers3 } from "lucide-react"
import { ToolboxScaffold } from "../../components/Toolbox"
import { StudioCollapsingSplitModule } from "../../studio-ui"

type CplGroup = {
  id: string
  title: string
  subsections: string[]
}

const CPL_GROUPS: CplGroup[] = [
  {
    id: "text-fields",
    title: "Text Fields",
    subsections: ["Text Inputs", "Text Areas", "Text Boxes"],
  },
  {
    id: "buttons",
    title: "Buttons",
    subsections: [],
  },
  {
    id: "controls",
    title: "Controls",
    subsections: ["Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles"],
  },
  {
    id: "compositions",
    title: "Compositions",
    subsections: ["Publishing Cards", "Tag Editors"],
  },
  {
    id: "modules",
    title: "Modules",
    subsections: ["Button Groups", "Segmented Controls", "Split Accordions"],
  },
  {
    id: "elements",
    title: "Elements",
    subsections: [],
  },
  {
    id: "compounds",
    title: "Compounds",
    subsections: [],
  },
  {
    id: "experiments",
    title: "Experiments",
    subsections: ["Beta Button Group"],
  },
]

/**
 * Fourth Development library module.
 * The interior is intentionally restricted to the requested CPL family modules.
 * Each family uses the production COLLAPSING SPLIT MODULE · STANDARD primitive.
 */
export const StudioControlsReconstructionLibrary: React.FC = () => (
  <ToolboxScaffold
    title="Studio Controls Reconstruction Library"
    subtitle="Confirmed Primitive Library · production family modules"
    icon={<Layers3 size={36} strokeWidth={3} />}
    paletteIndex={11}
    collapsible={true}
    isOpenInitial={false}
    persistenceId="development-studio-controls-reconstruction-library"
    helpText="Incremental Studio Controls library. Family modules are populated with production-backed designs as the inventory and dependency map is completed."
  >
    <section
      className="space-y-3 bg-[#f3f4f6] p-3 sm:p-4"
      data-vt-studio-controls-reconstruction-library
      data-vt-library-role="production-primitives"
      data-vt-cpl-production-primitives
      aria-label="Production Primitives"
    >
      {CPL_GROUPS.map((group) => (
        <StudioCollapsingSplitModule
          key={group.id}
          title={group.title}
          split="double"
          sizeVariant="standard"
          defaultOpen={false}
          data-vt-cpl-group={group.id}
          data-vt-cpl-group-title={group.title}
        >
          {group.subsections.length > 0 ? (
            <div className="space-y-2 p-2" data-vt-cpl-group-body={group.id}>
              {group.subsections.map((subsection) => (
                <section
                  key={subsection}
                  data-vt-cpl-subsection={subsection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  aria-label={subsection}
                  className="min-h-10 border-2 border-black bg-white px-3 py-2 text-[10px] font-black uppercase"
                >
                  {subsection}
                </section>
              ))}
            </div>
          ) : null}
        </StudioCollapsingSplitModule>
      ))}
    </section>
  </ToolboxScaffold>
)

export default StudioControlsReconstructionLibrary
