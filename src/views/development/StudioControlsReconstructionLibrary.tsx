import React from "react"
import {
  Boxes,
  Braces,
  CheckSquare,
  CircleDot,
  Component,
  Layers3,
  LayoutGrid,
  ListChecks,
  Paintbrush,
  ShieldCheck,
  Wrench,
} from "lucide-react"
import { ToolboxScaffold } from "../../components/Toolbox"

type Workstream = {
  id: string
  title: string
  description: string
  status: string
  icon: React.ReactNode
}

const WORKSTREAMS: Workstream[] = [
  {
    id: "inventory",
    title: "System Inventory",
    description: "Canonical exports, implementation files, consumers, dependencies, variants, size brackets, CSS owners and migration history.",
    status: "Not inventoried",
    icon: <ListChecks aria-hidden="true" />,
  },
  {
    id: "primitives",
    title: "Primitives",
    description: "Standalone production controls with their own anatomy, behavior, state and size contracts.",
    status: "Inventoried",
    icon: <Component aria-hidden="true" />,
  },
  {
    id: "elements",
    title: "Elements",
    description: "Internal building blocks that are never presented as standalone designs: labels, rails, chevrons, reset controls, tooltips, dividers and internal cells.",
    status: "Not inventoried",
    icon: <Braces aria-hidden="true" />,
  },
  {
    id: "combinations",
    title: "Combinations",
    description: "Primitive designs sharing a split shell or perimeter without forming a new mixed-bracket layout.",
    status: "Not inventoried",
    icon: <Boxes aria-hidden="true" />,
  },
  {
    id: "compounds",
    title: "Compounds",
    description: "A host design that contains one or more other primitives inside its own perimeter, such as Split-Left Badge Switch and Checkbox Card.",
    status: "Not inventoried",
    icon: <Layers3 aria-hidden="true" />,
  },
  {
    id: "compositions",
    title: "Compositions",
    description: "New formations assembled from multiple building blocks, including mixed size brackets, such as Interactive Checklist and Video Catalog Dropdown.",
    status: "Not inventoried",
    icon: <LayoutGrid aria-hidden="true" />,
  },
  {
    id: "tools",
    title: "Tools",
    description: "Development and design-authoring surfaces, kept separate from product primitives.",
    status: "Not inventoried",
    icon: <Wrench aria-hidden="true" />,
  },
  {
    id: "binary-controls",
    title: "Binary Controls",
    description: "One canonical module containing five designs and 20 specimens: round switch, rectangular switch, checkmark checkbox, X checkbox and radio button. Each design uses Solid, Color Swap, Black and White variants.",
    status: "Architecture locked · implementation audit pending",
    icon: <CheckSquare aria-hidden="true" />,
  },
  {
    id: "tokens-css",
    title: "CSS & Tokens",
    description: "One source of truth for size brackets, typography, color, geometry, spacing, alignment, focus, interaction, responsive behavior and automatic text-fit reformatting.",
    status: "Not inventoried",
    icon: <Paintbrush aria-hidden="true" />,
  },
  {
    id: "migration",
    title: "Migration & Quarantine",
    description: "Duplicate implementations, retired aliases, obsolete CSS, uncertain legacy behavior and preserved recovery material.",
    status: "Not inventoried",
    icon: <Layers3 aria-hidden="true" />,
  },
  {
    id: "verification",
    title: "Verification & Certification",
    description: "Coverage contracts, production-import parity, responsive screenshots, computed-style checks, regression tests and certification receipts.",
    status: "Not inventoried",
    icon: <ShieldCheck aria-hidden="true" />,
  },
]

type CplGroup = {
  id: string
  title: string
  modules: string[]
  description: string
}

const CPL_GROUPS: CplGroup[] = [
  {
    id: "text-fields",
    title: "Text Fields",
    modules: ["Text Inputs", "Text Areas", "Text Boxes"],
    description: "Text-entry primitives and their canonical size, state and formatting variants.",
  },
  {
    id: "buttons",
    title: "Buttons",
    modules: [],
    description: "Canonical button designs and approved button variants.",
  },
  {
    id: "controls",
    title: "Controls",
    modules: ["Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles"],
    description: "Interactive controls, grouped by behavior and shared foundations.",
  },
  {
    id: "compositions",
    title: "Compositions",
    modules: ["Publishing Cards", "Tag Editors"],
    description: "Multi-part product formations assembled from canonical primitives and elements.",
  },
  {
    id: "modules",
    title: "Modules",
    modules: ["Button Groups", "Segmented Controls", "Split Accordions"],
    description: "Reusable control arrangements and larger toolbox-ready modules.",
  },
  {
    id: "elements",
    title: "Elements",
    modules: [],
    description: "Internal building blocks used by other designs, not standalone specimens.",
  },
  {
    id: "compounds",
    title: "Compounds",
    modules: [],
    description: "Host designs containing other primitives within a single outer perimeter.",
  },
  {
    id: "experiments",
    title: "Experiments",
    modules: ["Beta Button Group"],
    description: "Clearly isolated exploratory designs that are not yet part of the certified catalog.",
  },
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
  { groupId: "controls", module: "Word Toggles", name: "StudioBarToggleTooltip", kind: "element", source: "src/studio-ui/primitives/StudioBarToggleTooltip.tsx", css: ["src/styles/studio-bar-toggle-tooltip.css"] },
  { groupId: "controls", module: "Toggles", name: "StudioLabeledDoubleSideToggle", kind: "combination", source: "src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx", css: ["src/styles/studio-labeled-double-side-toggle.css"] },
  { groupId: "controls", module: "Counters", name: "StudioCounter", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Counters", name: "StudioSideTextCounter", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-side-rail-unify.css"] },
  { groupId: "controls", module: "Sliders", name: "StudioSlider", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css"] },
  { groupId: "controls", module: "Sliders", name: "StudioDoubleSplitSlider", kind: "combination", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-foundation.css"] },
  { groupId: "controls", module: "Dropdowns", name: "StudioDropdown", kind: "primitive", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-chevron-dropdowns.css"] },
  { groupId: "controls", module: "Dropdowns", name: "StudioVideoCatalogDropdown", kind: "composition", source: "src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-video-catalog-dropdown.css"] },

  { groupId: "compositions", module: "Publishing Cards", name: "StudioPublishingCard", kind: "composition", source: "src/studio-ui/compositions/StudioPublishingCard.tsx", css: ["src/styles/studio-publishing-card.css"] },
  { groupId: "compositions", module: "Tag Editors", name: "StudioTagEditorBox", kind: "primitive", source: "src/studio-ui/primitives/StudioTagEditorBox.tsx", css: ["src/styles/studio-tag-editor-box.css"] },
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

const STATUS_LABELS = [
  "Not inventoried",
  "Inventoried",
  "Architecture reviewed",
  "Implementation underway",
  "CSS consolidated",
  "CPL specimen ready",
  "Visual verification passed",
  "Tests passed",
  "Certified",
  "Quarantined",
] as const

const labelClass = "text-[9px] font-black uppercase tracking-[0.16em] text-black/55"

const WorkstreamCard: React.FC<{ item: Workstream }> = ({ item }) => (
  <article
    id={`studio-reconstruction-${item.id}`}
    data-vt-reconstruction-workstream={item.id}
    className="min-w-0 border-2 border-black bg-white shadow-[3px_3px_0_0_#000]"
  >
    <div className="flex min-w-0 items-start gap-3 border-b-2 border-black p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black bg-[#CCFF00]">
        {item.icon}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[12px] font-black uppercase tracking-wide">{item.title}</h3>
        <p className="mt-1 text-[11px] font-semibold leading-relaxed text-black/70">{item.description}</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
      <span className={labelClass}>Current stage</span>
      <span className="border border-black bg-[#f3f4f6] px-2 py-1 text-[9px] font-black uppercase">{item.status}</span>
    </div>
  </article>
)

export const StudioControlsReconstructionLibrary: React.FC = () => (
  <ToolboxScaffold
    title="Studio Controls Reconstruction Library"
    subtitle="Fourth development library · incremental rebuild workspace · production-backed design inventory"
    icon={<Layers3 size={36} strokeWidth={3} />}
    paletteIndex={11}
    collapsible={true}
    isOpenInitial={false}
    persistenceId="development-studio-controls-reconstruction-library"
    helpText="This is the working reconstruction surface for the Studio Controls system. Update one family or workstream at a time. Existing production implementations remain authoritative until a corrected implementation passes its tests and visual certification."
  >
    <div
      className="space-y-4 bg-[#f3f4f6] p-3 sm:p-4"
      data-vt-studio-controls-reconstruction-library
      data-vt-library-role="incremental-reconstruction"
    >
      <section className="border-[3px] border-black bg-white p-3 shadow-[3px_3px_0_0_#000]" aria-labelledby="studio-reconstruction-purpose">
        <div className="flex items-center gap-2">
          <CircleDot size={18} strokeWidth={3} aria-hidden="true" />
          <h3 id="studio-reconstruction-purpose" className="text-[11px] font-black uppercase tracking-wider">Working contract</h3>
        </div>
        <p className="mt-2 text-[12px] font-semibold leading-relaxed">
          This library is the incremental workbench, not a replacement certification catalog. It records the current production implementation separately from the proposed corrected design, and only promotes a change after source, behavior, CSS and visual checks pass.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="border-2 border-black bg-[#e8f5ff] p-2">
            <p className={labelClass}>Existing system</p>
            <p className="mt-1 text-[11px] font-black uppercase">Production implementation</p>
            <p className="mt-1 text-[10px] font-semibold">The current code and computed appearance, preserved as the baseline.</p>
          </div>
          <div className="border-2 border-black bg-[#f2ffe0] p-2">
            <p className={labelClass}>Target system</p>
            <p className="mt-1 text-[11px] font-black uppercase">Proposed corrected design</p>
            <p className="mt-1 text-[10px] font-semibold">The approved architecture and intended behavior, pending verification.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="studio-reconstruction-cpl-groups" className="space-y-3" data-vt-cpl-group-index>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className={labelClass}>Confirmed Primitive Library · initial structure</p>
            <h3 id="studio-reconstruction-cpl-groups" className="text-sm font-black uppercase">CPL group modules</h3>
          </div>
          <span className="border-2 border-black bg-white px-2 py-1 text-[9px] font-black uppercase">8 groups</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CPL_GROUPS.map((group) => (
            <section
              key={group.id}
              data-vt-cpl-group={group.id}
              className="min-w-0 border-2 border-black bg-white shadow-[3px_3px_0_0_#000]"
            >
              <div className="border-b-2 border-black bg-[#CCFF00] p-3">
                <h4 className="text-[12px] font-black uppercase tracking-wide">{group.title}</h4>
                <p className="mt-1 text-[10px] font-semibold leading-relaxed">{group.description}</p>
              </div>
              <div className="space-y-2 p-3">
                {group.modules.map((module) => (
                  <div
                    key={module}
                    data-vt-cpl-module={module.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                    className="border-2 border-black bg-[#f3f4f6] px-3 py-2 text-[10px] font-black uppercase"
                  >
                    {module}
                  </div>
                ))}
                {PRODUCTION_DESIGNS.filter((design) => design.groupId === group.id).map((design) => (
                  <article
                    key={design.name}
                    data-vt-cpl-production-design={design.name}
                    className="border border-black bg-white p-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[10px] font-black">{design.name}</p>
                      <span className="border border-black bg-[#CCFF00] px-1.5 py-0.5 text-[8px] font-black uppercase">{design.kind}</span>
                    </div>
                    <p className="mt-1 text-[9px] font-bold text-black/65">{design.module}</p>
                    <p className="mt-1 break-all font-mono text-[8px] text-black/65">{design.source}</p>
                    <p className="mt-1 text-[8px] font-semibold text-black/55">CSS: {design.css.map((file) => file.split("/").pop()).join(" · ")}</p>
                    {design.note ? <p className="mt-1 text-[8px] font-semibold leading-relaxed text-black/65">{design.note}</p> : null}
                    <p className="mt-1 text-[8px] font-black uppercase text-black/45">Consumer edges: generated by Stage 2 AST audit</p>
                  </article>
                ))}
                {PRODUCTION_DESIGNS.every((design) => design.groupId !== group.id) ? (
                  <p className="border border-dashed border-black/50 px-3 py-2 text-[9px] font-bold uppercase text-black/55">
                    Group created · source-backed designs awaiting classification
                  </p>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="studio-reconstruction-kinds" className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className={labelClass}>Architecture and migration workstreams</p>
            <h3 id="studio-reconstruction-kinds" className="text-sm font-black uppercase">Six design kinds + tools and system workstreams</h3>
          </div>
          <span className="border-2 border-black bg-white px-2 py-1 text-[9px] font-black uppercase">11 workstreams</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {WORKSTREAMS.map((item) => <WorkstreamCard key={item.id} item={item} />)}
        </div>
      </section>

      <section className="border-[3px] border-black bg-white p-3" aria-labelledby="studio-reconstruction-binary">
        <div className="flex items-center gap-2">
          <CheckSquare size={18} strokeWidth={3} aria-hidden="true" />
          <h3 id="studio-reconstruction-binary" className="text-[11px] font-black uppercase tracking-wider">Binary Controls · locked target</h3>
        </div>
        <p className="mt-2 text-[11px] font-semibold leading-relaxed">One module · five designs · four shared variants per design · twenty specimens.</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {["Round switch", "Rectangular switch", "Checkmark checkbox", "X checkbox", "Radio button"].map((name) => (
            <div key={name} className="border-2 border-black bg-[#f3f4f6] p-2 text-center">
              <p className="text-[9px] font-black uppercase">{name}</p>
              <p className="mt-1 text-[8px] font-bold text-black/60">Solid · Color Swap · Black · White</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[10px] font-semibold text-black/65">Checkbox Card remains a separate compound. Noncanonical switch, checkbox and radio implementations are migration/removal targets, not additional designs.</p>
      </section>

      <section className="border-2 border-black bg-white p-3" aria-labelledby="studio-reconstruction-status">
        <h3 id="studio-reconstruction-status" className="text-[11px] font-black uppercase tracking-wider">Shared migration status vocabulary</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {STATUS_LABELS.map((status) => (
            <span key={status} className="border border-black bg-[#f3f4f6] px-2 py-1 text-[9px] font-black uppercase">{status}</span>
          ))}
        </div>
        <p className="mt-3 text-[10px] font-semibold leading-relaxed text-black/65">Statuses are descriptive in this first increment. They become data-backed controls only when the reconstruction inventory and its persistence contract are implemented; this avoids presenting temporary UI state as saved project progress.</p>
      </section>
    </div>
  </ToolboxScaffold>
)

export default StudioControlsReconstructionLibrary
