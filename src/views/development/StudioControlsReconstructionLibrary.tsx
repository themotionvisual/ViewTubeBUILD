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
  { id: "text-fields", title: "Text Fields", subsections: ["Text Inputs", "Text Areas", "Text Boxes"] },
  { id: "buttons", title: "Buttons", subsections: [] },
  { id: "controls", title: "Controls", subsections: ["Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles"] },
  { id: "compositions", title: "Compositions", subsections: ["Publishing Cards", "Tag Editors"] },
  { id: "modules", title: "Modules", subsections: ["Button Groups", "Segmented Controls", "Split Accordions"] },
  { id: "elements", title: "Elements", subsections: [] },
  { id: "compounds", title: "Compounds", subsections: [] },
  { id: "experiments", title: "Experiments", subsections: ["Beta Button Group"] },
]

type ProductionDesignSeed = {
  groupId: string
  module: string
  name: string
  kind: "primitive" | "element" | "combination" | "compound" | "composition" | "tool"
  source: string
  css: string[]
  note?: string
}

const PRODUCTION_DESIGNS: ProductionDesignSeed[] = [
  { groupId: "text-fields", module: "Text Inputs", name: "StudioTextInput", kind: "primitive", source: "src/studio-ui/primitives/StudioTextInput.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-text-input.css"] },
  { groupId: "text-fields", module: "Text Areas", name: "StudioTextArea", kind: "primitive", source: "src/studio-ui/primitives/StudioTextArea.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "text-fields", module: "Text Boxes", name: "StudioTextBox", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"], note: "Implemented in the shared control module; symbol-level ownership is part of the AST audit." },
  { groupId: "text-fields", module: "Text Inputs", name: "StudioNumberInput", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"], note: "Wrapper over StudioTextInput with numeric type behavior." },

  { groupId: "buttons", module: "Buttons", name: "StudioButton", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "buttons", module: "Buttons", name: "StudioSplitLeftButton", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-foundation.css", "src/styles/studio-split-button-geometry.css"] },
  { groupId: "buttons", module: "Buttons", name: "StudioSplitRightButton", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-foundation.css", "src/styles/studio-split-button-geometry.css"] },
  { groupId: "buttons", module: "Buttons", name: "StudioDoubleSplitButton", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-foundation.css", "src/styles/studio-split-button-geometry.css"] },
  { groupId: "buttons", module: "Buttons", name: "StudioSquareIconButton", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-square-icon-face-alignment.css"] },
  { groupId: "buttons", module: "Buttons", name: "StudioResourceSplitButton", kind: "combination", source: "src/studio-ui/primitives/StudioResourceSplitButton.tsx", css: ["src/styles/studio-control-entry.css"] },

  { groupId: "controls", module: "Binary Controls", name: "StudioSwitch", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"], note: "Canonical binary-control family; reconcile aliases and legacy implementations against the locked five-design contract." },
  { groupId: "controls", module: "Binary Controls", name: "StudioRadio", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Binary Controls", name: "StudioCheckbox", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Binary Controls", name: "StudioXCheckbox", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Word Toggles", name: "StudioWordToggle", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Word Toggles", name: "StudioArrowToggle", kind: "primitive", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"] },
  { groupId: "controls", module: "Word Toggles", name: "StudioSideToggle", kind: "primitive", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"] },
  { groupId: "controls", module: "Word Toggles", name: "StudioDoubleSideToggle", kind: "combination", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"] },
  { groupId: "controls", module: "Word Toggles", name: "StudioBarToggle", kind: "primitive", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"] },
  { groupId: "controls", module: "Toggles", name: "StudioLabeledDoubleSideToggle", kind: "combination", source: "src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx", css: ["src/styles/studio-labeled-double-side-toggle.css"] },
  { groupId: "controls", module: "Toggles", name: "StudioSplitSwitchRow", kind: "combination", source: "src/studio-ui/compositions/StudioSplitSwitchRow.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"] },
  { groupId: "controls", module: "Counters", name: "StudioCounter", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Counters", name: "StudioSideTextCounter", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-side-rail-unify.css"] },
  { groupId: "controls", module: "Sliders", name: "StudioSlider", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Sliders", name: "StudioDoubleSplitSlider", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-foundation.css"] },
  { groupId: "controls", module: "Dropdowns", name: "StudioDropdown", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-chevron-dropdowns.css"] },
  { groupId: "controls", module: "Dropdowns", name: "StudioVideoCatalogDropdown", kind: "composition", source: "src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-video-catalog-dropdown.css"] },

  { groupId: "compositions", module: "Publishing Cards", name: "StudioPublishingCard", kind: "composition", source: "src/studio-ui/compositions/StudioPublishingCard.tsx", css: ["src/styles/studio-publishing-card.css"] },
  { groupId: "compositions", module: "Tag Editors", name: "StudioTagEditorBox", kind: "composition", source: "src/studio-ui/primitives/StudioTagEditorBox.tsx", css: ["src/styles/studio-tag-editor-box.css"] },
  { groupId: "compositions", module: "Tag Editors", name: "StudioTagInputEditor", kind: "composition", source: "src/studio-ui/primitives/StudioTagInputEditor.tsx", css: ["src/styles/studio-extended-primitives.css"] },
  { groupId: "compositions", module: "Compositions", name: "StudioInteractiveChecklist", kind: "composition", source: "src/studio-ui/primitives/StudioInteractiveChecklist.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-interactive-checklist.css"] },
  { groupId: "compositions", module: "Compositions", name: "StudioDataVisualModule", kind: "composition", source: "src/studio-ui/primitives/StudioDataVisualModule.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-data-visual-module.css"] },

  { groupId: "modules", module: "Button Groups", name: "StudioSquareIconButtonGroup", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-square-icon-face-alignment.css"] },
  { groupId: "modules", module: "Segmented Controls", name: "StudioSegmentedControls", kind: "combination", source: "src/studio-ui/primitives/StudioSegmentedControls.tsx", css: ["src/styles/studio-segmented-controls.css", "src/styles/studio-segmented-controls-autofit.css"] },
  { groupId: "modules", module: "Split Accordions", name: "StudioSplitAccordion", kind: "combination", source: "src/studio-ui/primitives/StudioSplitAccordion.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-accordion.css"] },

  { groupId: "elements", module: "Elements", name: "StudioSplitIconSection", kind: "element", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-icon-section.css"] },
  { groupId: "elements", module: "Elements", name: "StudioChoice", kind: "element", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"], note: "Shared choice-face foundation; not an additional standalone gallery design." },
  { groupId: "elements", module: "Elements", name: "StudioBarToggleTooltip", kind: "element", source: "src/studio-ui/primitives/StudioBarToggleTooltip.tsx", css: ["src/styles/studio-bar-toggle-tooltip.css"] },

  { groupId: "compounds", module: "Compounds", name: "StudioSplitLeftBadgeSwitch", kind: "compound", source: "src/studio-ui/compositions/StudioBadgeSwitch.tsx", css: ["src/styles/studio-control-entry.css"], note: "Public compatibility name resolves to StudioBadgeSwitch; current source location is transitional." },
  { groupId: "compounds", module: "Compounds", name: "StudioCheckboxCard", kind: "compound", source: "src/studio-ui/primitives/StudioCheckboxCard.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-checkbox-card.css"] },

  { groupId: "experiments", module: "Beta Button Group", name: "StudioBetaButtonDesignModule", kind: "tool", source: "src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-beta-button-design.css", "src/styles/studio-beta-button-design-module.css"] },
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
      <div className="border-2 border-black bg-white p-3" data-vt-cpl-dependency-map>
        <h3 className="text-[10px] font-black uppercase">Production export and dependency inventory</h3>
        <p className="mt-1 text-[10px] font-semibold leading-relaxed">Each specimen records its public export name, implementation owner, CSS dependencies and architectural kind. The Stage 2 report generates the full re-export chains, source-module dependency graph, production consumers, test consumers and unresolved edges from the current repository source.</p>
        <p className="mt-1 break-all font-mono text-[9px] text-black/60">reports/studio-controls-stage2/studio-controls-inventory.json · reports/studio-controls-stage2/studio-controls-inventory.md</p>
      </div>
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
                  data-vt-cpl-module-section={subsection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  data-vt-cpl-subsection={subsection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  aria-label={subsection}
                  className="space-y-2 border-2 border-black bg-[#f3f4f6] p-2"
                >
                  <h4 className="border-b-2 border-black bg-white px-2 py-2 text-[10px] font-black uppercase">{subsection}</h4>
                  {PRODUCTION_DESIGNS.filter((design) => design.groupId === group.id && design.module === subsection).map((design) => (
                    <article key={design.name} data-vt-cpl-production-design={design.name} className="border border-black bg-white p-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[10px] font-black">Export name: {design.name}</p>
                        <span className="border border-black bg-[#CCFF00] px-1.5 py-0.5 text-[8px] font-black uppercase">{design.kind}</span>
                      </div>
                      <p className="mt-1 break-all font-mono text-[8px] text-black/65">Implementation owner: {design.source}</p>
                      <p className="mt-1 text-[8px] font-semibold text-black/55">CSS dependencies: {design.css.map((file) => file.split("/").pop()).join(" · ")}</p>
                      {design.note ? <p className="mt-1 text-[8px] font-semibold leading-relaxed text-black/65">{design.note}</p> : null}
                    </article>
                  ))}
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-2 p-2" data-vt-cpl-group-body={group.id}>
              {PRODUCTION_DESIGNS.filter((design) => design.groupId === group.id).map((design) => (
                <article key={design.name} data-vt-cpl-production-design={design.name} className="border border-black bg-white p-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] font-black">Export name: {design.name}</p>
                    <span className="border border-black bg-[#CCFF00] px-1.5 py-0.5 text-[8px] font-black uppercase">{design.kind}</span>
                  </div>
                  <p className="mt-1 break-all font-mono text-[8px] text-black/65">Implementation owner: {design.source}</p>
                  <p className="mt-1 text-[8px] font-semibold text-black/55">CSS dependencies: {design.css.map((file) => file.split("/").pop()).join(" · ")}</p>
                  {design.note ? <p className="mt-1 text-[8px] font-semibold leading-relaxed text-black/65">{design.note}</p> : null}
                </article>
              ))}
            </div>
          )}
        </StudioCollapsingSplitModule>
      ))}
    </section>
  </ToolboxScaffold>
)

export default StudioControlsReconstructionLibrary
