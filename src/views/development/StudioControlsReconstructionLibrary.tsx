import React from "react"
import { Layers3 } from "lucide-react"
import { StudioCplVaultCompositionsSpecimen } from "./StudioCplVaultCompositionsSpecimen"
import { StudioScriptAssemblyModuleCatalogSpecimen } from "../../components/studio-hub/StudioScriptAssemblyModuleCatalogSpecimen"
import { ToolboxScaffold } from "../../components/Toolbox"
import { StudioCollapsingSplitModule, StudioInterModule } from "../../studio-ui"
import {
  StudioCplBarToggleTooltipSpecimen,
  StudioCplBadgeSwitchSpecimen,
  StudioCplBetaButtonSpecimen,
  StudioCplBinaryControlsSpecimen,
  StudioCplButtonsSpecimen,
  StudioCplCountersSpecimen,
  StudioCplDropdownsSpecimen,
  StudioCplSlidersSpecimen,
  StudioCplWordTogglesSpecimen,
  StudioCplCheckboxCardSpecimen,
  StudioCplCounterSideToggleDesignSpecimen,
  StudioCplLayoutEntrySpecimen,
  StudioCplMeterRowSpecimen,
  StudioCplProgressBarSpecimen,
  StudioCplLabeledToggleSpecimen,
  StudioCplPublishingCardSpecimen,
  StudioCplSegmentedControlsSpecimen,
  StudioCplSplitSwitchRowSpecimen,
  StudioCplTagInputEditorSpecimen,
  StudioCplTextFieldsSpecimen,
  StudioCplSpectrumTagSpecimen,
  StudioCplTagEditorBoxSpecimen,
} from "./StudioControlsCplSpecimens"

type CplGroup = {
  id: string
  title: string
  subsections: string[]
}

const CPL_GROUPS: CplGroup[] = [
  { id: "text-fields", title: "Text Fields", subsections: ["Text Inputs", "Text Areas", "Text Boxes"] },
  { id: "buttons", title: "Buttons", subsections: [] },
  { id: "controls", title: "Controls", subsections: ["Binary Controls", "Word Toggles", "Counters", "Sliders", "Progress & Health", "Dropdowns", "Toggles"] },
  { id: "compositions", title: "Compositions", subsections: ["Publishing Cards", "Tag Editors", "Vault Compositions"] },
  { id: "modules", title: "Modules", subsections: ["Button Groups", "Segmented Controls", "Split Accordions", "Script Assembly & Timeline"] },
  { id: "elements", title: "Elements", subsections: [] },
  { id: "compounds", title: "Compounds", subsections: [] },
  { id: "experiments", title: "Experiments", subsections: ["Beta Button Group"] },
]

type ProductionDesignSeed = {
  groupId: string
  module: string
  name: string
  kind: "primitive" | "element" | "combination" | "compound" | "composition" | "tool"
  exportStatus: "public" | "compatibility" | "internal" | "migration-candidate"
  source: string
  css: string[]
  consumerEvidence: string
  note?: string
  globalDefaultsFollowed?: string[]
  globalDefaultsBroken?: string[]
  approvedOverrides?: string[]
}

const PRODUCTION_DESIGNS: ProductionDesignSeed[] = [
  { groupId: "text-fields", module: "Text Inputs", name: "StudioTextInput", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioTextInput.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-text-input.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "text-fields", module: "Text Inputs", name: "StudioInput", kind: "primitive", exportStatus: "compatibility", source: "src/studio-ui/primitives/StudioTextInput.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-text-input.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Compatibility alias of StudioTextInput; not a second implementation." },
  { groupId: "text-fields", module: "Text Areas", name: "StudioTextArea", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioTextArea.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "text-fields", module: "Text Areas", name: "Studioarea", kind: "primitive", exportStatus: "compatibility", source: "src/studio-ui/primitives/StudioTextArea.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Compatibility alias of StudioTextArea; not a second implementation." },
  { groupId: "text-fields", module: "Text Boxes", name: "StudioTextBox", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Owned by the shared StudioControls implementation module." },
  { groupId: "text-fields", module: "Text Inputs", name: "StudioNumberInput", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Numeric wrapper over StudioTextInput." },

  { groupId: "buttons", module: "Buttons", name: "StudioButton", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "buttons", module: "Buttons", name: "StudioActionButton", kind: "primitive", exportStatus: "migration-candidate", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Known duplicate candidate; StudioButton is canonical. Migrate consumers before removal." },
  { groupId: "buttons", module: "Buttons", name: "StudioSplitLeftButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "buttons", module: "Buttons", name: "StudioSplitRightButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "buttons", module: "Buttons", name: "StudioDoubleSplitButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "buttons", module: "Buttons", name: "StudioPlayPauseButton", kind: "primitive", exportStatus: "migration-candidate", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "User decision: fold into a StudioSplitLeftButton variant." },
  { groupId: "buttons", module: "Buttons", name: "StudioTwoLineButton", kind: "primitive", exportStatus: "migration-candidate", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "User decision: fold into automatic text-fit behavior." },
  { groupId: "buttons", module: "Buttons", name: "StudioSplitTwoLineButton", kind: "combination", exportStatus: "migration-candidate", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "User decision: fold into automatic text-fit behavior of split buttons." },
  { groupId: "buttons", module: "Buttons", name: "StudioSquareIconButton", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "buttons", module: "Buttons", name: "StudioResourceSplitButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioResourceSplitButton.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "controls", module: "Binary Controls", name: "StudioSwitch", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Round switch specimen in the shared five-design matrix.", globalDefaultsFollowed: ["44px Standard height bracket", "6px rectangular radius", "centered moving handle and flat/no-shadow shell"], globalDefaultsBroken: ["Global fixed-ratio default specifies a 1:1 switch footprint; the production track is approximately 75.68px × 44px to provide thumb travel.", "Global Standard stroke is 3px; production switch/choice controls explicitly set border: 0."], approvedOverrides: ["Round switch uses its full-pill radius; four explicit skin treatments override the base primary/secondary fill: Solid, Color Swap, Black and White."] },
  { groupId: "controls", module: "Binary Controls", name: "StudioSwitch", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Rectangular switch specimen in the shared five-design matrix.", globalDefaultsFollowed: ["44px Standard height bracket", "6px rectangular radius / full-pill round shape", "centered moving handle and flat/no-shadow shell"], globalDefaultsBroken: ["Global fixed-ratio default specifies a 1:1 switch footprint; the production track is approximately 75.68px × 44px to provide thumb travel.", "Global Standard stroke is 3px; production switch/choice controls explicitly set border: 0."], approvedOverrides: ["Four explicit skin treatments override the base primary/secondary fill: Solid, Color Swap, Black and White."] },
  { groupId: "controls", module: "Binary Controls", name: "StudioRadio", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Radio specimen in the shared five-design matrix.", globalDefaultsFollowed: ["44px Standard height bracket", "centered radio dot or checkbox mark", "flat/no-shadow shell"], globalDefaultsBroken: ["Global Standard stroke is 3px; production switch/choice controls explicitly set border: 0.", "The component CSS uses width:auto and flex sizing rather than enforcing its global 1:1 footprint; this CPL specimen constrains the choice host to 44px × 44px."], approvedOverrides: ["Four explicit skin treatments override the base primary/secondary fill: Solid, Color Swap, Black and White."] },
  { groupId: "controls", module: "Binary Controls", name: "StudioCheckbox", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Checkmark specimen in the shared five-design matrix.", globalDefaultsFollowed: ["44px Standard height bracket", "centered radio dot or checkbox mark", "flat/no-shadow shell"], globalDefaultsBroken: ["Global Standard stroke is 3px; production switch/choice controls explicitly set border: 0.", "The component CSS uses width:auto and flex sizing rather than enforcing its global 1:1 footprint; this CPL specimen constrains the choice host to 44px × 44px."], approvedOverrides: ["Four explicit skin treatments override the base primary/secondary fill: Solid, Color Swap, Black and White."] },
  { groupId: "controls", module: "Binary Controls", name: "StudioXCheckbox", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "X checkbox specimen in the shared five-design matrix.", globalDefaultsFollowed: ["44px Standard height bracket", "centered radio dot or checkbox mark", "flat/no-shadow shell"], globalDefaultsBroken: ["Global Standard stroke is 3px; production switch/choice controls explicitly set border: 0.", "The component CSS uses width:auto and flex sizing rather than enforcing its global 1:1 footprint; this CPL specimen constrains the choice host to 44px × 44px."], approvedOverrides: ["Four explicit skin treatments override the base primary/secondary fill: Solid, Color Swap, Black and White."] },
  { groupId: "controls", module: "Word Toggles", name: "StudioWordToggle", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Public canonical alias of the source implementation export Studiotoggle; retain both export names and their consumer edges in the inventory." },
  { groupId: "controls", module: "Word Toggles", name: "StudioArrowToggle", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Word Toggles", name: "StudioSideToggle", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Word Toggles", name: "StudioDoubleSideToggle", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Word Toggles", name: "StudioBarToggle", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioValueToggles.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Toggles", name: "StudioLabeledDoubleSideToggle", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx", css: ["src/styles/studio-labeled-double-side-toggle.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Toggles", name: "StudioSplitSwitchRow", kind: "combination", exportStatus: "internal", source: "src/studio-ui/compositions/StudioSplitSwitchRow.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Uses the canonical rectangular StudioSwitch inside the shared split shell." },
  { groupId: "controls", module: "Toggles", name: "StudioCounterSideToggleDesign", kind: "combination", exportStatus: "migration-candidate", source: "src/components/studio-hub/StudioCounterSideToggleDesign.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Bespoke composition targeted for replacement by the parameterized StudioSplitShell combination after consumer migration." },
  { groupId: "controls", module: "Counters", name: "StudioCounter", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Counters", name: "StudioSideTextCounter", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Sliders", name: "StudioSlider", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Sliders", name: "StudioDoubleSplitSlider", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Progress & Health", name: "StudioProgressBar", kind: "primitive", exportStatus: "internal", source: "src/studio-ui/primitives/StudioProgressBar.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Progress & Health", name: "StudioMeterRow", kind: "composition", exportStatus: "internal", source: "src/studio-ui/compositions/StudioMeterRow.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Meter row and progress track are inventoried together; the requested border and size-bracket geometry still require a later visual correction and certification." },
  { groupId: "controls", module: "Dropdowns", name: "StudioDropdown", kind: "primitive", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "controls", module: "Dropdowns", name: "StudioVideoCatalogDropdown", kind: "composition", exportStatus: "public", source: "src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx", css: ["src/styles/studio-video-catalog-dropdown.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "compositions", module: "Vault Compositions", name: "StudioSettingsPanel", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioSettingsPanel.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Vault Compositions", name: "StudioAssetModule", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioAssetModule.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Four production layout variants are rendered: media, square, tall and half." },
  { groupId: "compositions", module: "Vault Compositions", name: "StudioStoryboardReel", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioStoryboardReel.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Vault Compositions", name: "StudioAdjustmentSliders", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioAdjustmentSliders.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Vault Compositions", name: "StudioSubToolboxMaker", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioSubToolboxMaker.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-vault-compositions.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Publishing Cards", name: "StudioPublishingCard", kind: "composition", exportStatus: "public", source: "src/studio-ui/compositions/StudioPublishingCard.tsx", css: ["src/styles/studio-publishing-card.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Tag Editors", name: "StudioTagEditorBox", kind: "composition", exportStatus: "public", source: "src/studio-ui/primitives/StudioTagEditorBox.tsx", css: ["src/styles/studio-tag-editor-box.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "compositions", module: "Tag Editors", name: "StudioTagInputEditor", kind: "composition", exportStatus: "public", source: "src/studio-ui/primitives/StudioTagInputEditor.tsx", css: ["src/styles/studio-extended-primitives.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "modules", module: "Button Groups", name: "StudioSquareIconButtonGroup", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Segmented Controls", name: "StudioSegmentedButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSegmentedControls.tsx", css: ["src/styles/studio-segmented-controls.css", "src/styles/studio-segmented-controls-autofit.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Segmented Controls", name: "StudioSegmentedMultiSelect", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSegmentedControls.tsx", css: ["src/styles/studio-segmented-controls.css", "src/styles/studio-segmented-controls-autofit.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Segmented Controls", name: "StudioSplitLeftSegmentedButton", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSegmentedControls.tsx", css: ["src/styles/studio-segmented-controls.css", "src/styles/studio-segmented-controls-autofit.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Segmented Controls", name: "StudioSplitLeftSegmentedMultiSelect", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSegmentedControls.tsx", css: ["src/styles/studio-segmented-controls.css", "src/styles/studio-segmented-controls-autofit.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Script Assembly & Timeline", name: "StudioScriptAssemblyModule", kind: "composition", exportStatus: "public", source: "src/studio-ui/primitives/StudioScriptAssemblyModule.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-script-assembly-module.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "modules", module: "Split Accordions", name: "StudioSplitAccordion", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSplitAccordion.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-split-accordion.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "elements", module: "Elements", name: "StudioSplitIconSection", kind: "element", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "elements", module: "Elements", name: "StudioChoice", kind: "element", exportStatus: "public", source: "src/studio-ui/primitives/StudioControls.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-upload-frame-thumbnails.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Shared choice-face foundation, not an additional standalone gallery design." },
  { groupId: "elements", module: "Elements", name: "StudioBarToggleTooltip", kind: "element", exportStatus: "public", source: "src/studio-ui/primitives/StudioBarToggleTooltip.tsx", css: ["src/styles/studio-bar-toggle-tooltip.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
  { groupId: "elements", module: "Elements", name: "StudioSplitLeftSpectrumTag", kind: "combination", exportStatus: "public", source: "src/studio-ui/primitives/StudioSplitLeftSpectrumTag.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "compounds", module: "Compounds", name: "StudioSplitLeftBadgeSwitch", kind: "compound", exportStatus: "compatibility", source: "src/studio-ui/compositions/StudioBadgeSwitch.tsx", css: ["src/styles/studio-control-entry.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json", note: "Public compatibility name resolves to StudioBadgeSwitch; the actual host design is a compound. Its source file is still under compositions and should move to compounds after consumer migration." },
  { groupId: "compounds", module: "Compounds", name: "StudioCheckboxCard", kind: "compound", exportStatus: "internal", source: "src/studio-ui/primitives/StudioCheckboxCard.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-checkbox-card.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },

  { groupId: "experiments", module: "Beta Button Group", name: "StudioBetaButtonDesignModule", kind: "tool", exportStatus: "public", source: "src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx", css: ["src/styles/studio-control-entry.css", "src/styles/studio-beta-button-design.css", "src/styles/studio-beta-button-design-module.css"], consumerEvidence: "reports/studio-controls-stage2/studio-controls-inventory.json" },
]

const PREVIEW_ENTRY_IDS: Record<string, string> = {
  StudioWordToggle: "word-toggle",
  StudioArrowToggle: "arrow-toggle",
  StudioSideToggle: "side-toggle",
  StudioDoubleSideToggle: "double-side-toggle",
  StudioBarToggle: "bar-toggle",
  StudioCounter: "counter-split-left",
  StudioSideTextCounter: "side-text-counter",
  StudioSlider: "slider-split-left",
  StudioDoubleSplitSlider: "slider-double-split",
  StudioDropdown: "dropdown",
  StudioSquareIconButtonGroup: "square-icon-button-group",
  StudioSplitAccordion: "split-accordion",
}

const DIRECT_IMPORT_REPRESENTATIVES = new Set([
  "StudioTextInput", "StudioTextArea", "StudioTextBox", "StudioNumberInput",
  "StudioButton", "StudioSplitLeftButton", "StudioSplitRightButton", "StudioDoubleSplitButton", "StudioResourceSplitButton",
  "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox", "StudioWordToggle", "StudioVideoCatalogDropdown",
  "StudioArrowToggle", "StudioSideToggle", "StudioDoubleSideToggle", "StudioBarToggle", "StudioCounter", "StudioSideTextCounter", "StudioSlider", "StudioDoubleSplitSlider", "StudioDropdown", "StudioLabeledDoubleSideToggle", "StudioBarToggleTooltip", "StudioTagEditorBox",
  "StudioSplitLeftSpectrumTag", "StudioCheckboxCard", "StudioSplitLeftBadgeSwitch", "StudioSegmentedButton", "StudioSegmentedMultiSelect", "StudioSplitLeftSegmentedButton", "StudioSplitLeftSegmentedMultiSelect", "StudioSquareIconButton",
  "StudioPublishingCard", "StudioTagInputEditor", "StudioBetaButtonDesignModule",
  "StudioSplitSwitchRow", "StudioMeterRow", "StudioProgressBar", "StudioCounterSideToggleDesign",
])

const ProductionDesignRecord: React.FC<{ design: ProductionDesignSeed }> = ({ design }) => {
  const trueImport = DIRECT_IMPORT_REPRESENTATIVES.has(design.name)
  const hasRenderEntry = Boolean(PREVIEW_ENTRY_IDS[design.name])
  const followed = design.globalDefaultsFollowed ?? []
  const broken = design.globalDefaultsBroken ?? []
  return (
    <article data-vt-cpl-production-design={design.name} className="border border-black bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black bg-[#f3f4f6] px-2 py-1.5">
        <p className="text-[10px] font-black">{design.name}</p>
        <span className="border border-black bg-[#CCFF00] px-1.5 py-0.5 text-[8px] font-black uppercase">{design.kind}</span>
      </div>
      <details className="group" data-vt-cpl-settings-source>
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 px-2 py-1.5 text-[8px] font-black uppercase">
          <span>Settings &amp; Source</span>
          <span className="flex flex-wrap items-center gap-1">
            <span className={`border px-1.5 py-0.5 ${trueImport ? "border-black bg-[#CCFF00]" : "border-black bg-white"}`}>
              {trueImport ? "TRUE IMPORT REPRESENTATIVE" : hasRenderEntry ? "PRODUCTION RENDER ENTRY" : "INVENTORY ONLY"}
            </span>
            <span className="border border-black px-1.5 py-0.5">{followed.length && broken.length ? "DEFAULTS PARTIAL" : followed.length ? "DEFAULTS VERIFIED" : broken.length ? "DEFAULTS BROKEN" : "DEFAULTS PENDING"}</span>
            <span className={`border border-black px-1.5 py-0.5 ${broken.length ? "bg-[#ffb3b3]" : "bg-white"}`}>
              {broken.length ? `${broken.length} DEFAULT BREAKS` : followed.length ? "NO CONFIRMED BREAKS" : "BREAKS PENDING"}
            </span>
          </span>
        </summary>
        <div className="space-y-2 border-t border-black px-2 py-2">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-3">
            <div>
              <p className="text-[7px] font-black uppercase text-black/50">Export name</p>
              <p className="text-[8px] font-bold">{design.name}</p>
            </div>
            <div>
              <p className="text-[7px] font-black uppercase text-black/50">Export status</p>
              <p className="text-[8px] font-bold uppercase">{design.exportStatus}</p>
            </div>
            <div>
              <p className="text-[7px] font-black uppercase text-black/50">Representative type</p>
              <p className="text-[8px] font-bold">{trueImport ? "Production component rendered directly; no catalog geometry wrapper" : hasRenderEntry ? "Production layout-builder render entry" : "Source inventory record; no live specimen"}</p>
            </div>
          </div>
          <div>
            <p className="text-[7px] font-black uppercase text-black/50">Implementation owner</p>
            <p className="break-all font-mono text-[8px]">{design.source}</p>
          </div>
          <div>
            <p className="text-[7px] font-black uppercase text-black/50">CSS dependencies (entry roots)</p>
            <p className="break-all font-mono text-[8px]">{design.css.join(" · ")}</p>
          </div>
          <div>
            <p className="text-[7px] font-black uppercase text-black/50">Full dependency &amp; consumer map</p>
            <p className="break-all font-mono text-[8px]">{design.consumerEvidence}</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="border border-black p-1.5" data-vt-cpl-global-default-status="followed">
              <p className="text-[7px] font-black uppercase">Global defaults followed</p>
              {followed.length ? <ul className="mt-1 list-disc pl-3 text-[8px] leading-relaxed">{followed.map((rule) => <li key={rule}>{rule}</li>)}</ul> : <p className="mt-1 text-[8px]">Not yet verified for this design.</p>}
            </div>
            <div className="border border-black p-1.5" data-vt-cpl-global-default-status="broken">
              <p className="text-[7px] font-black uppercase">Global defaults broken</p>
              {broken.length ? <ul className="mt-1 list-disc pl-3 text-[8px] leading-relaxed">{broken.map((rule) => <li key={rule}>{rule}</li>)}</ul> : <p className="mt-1 text-[8px]">No confirmed break recorded{followed.length ? "." : "; verification pending."}</p>}
            </div>
          </div>
          {design.approvedOverrides?.length ? (
            <div className="border border-black bg-[#fff7cc] p-1.5">
              <p className="text-[7px] font-black uppercase">Approved variant overrides · not global-default failures</p>
              <ul className="mt-1 list-disc pl-3 text-[8px] leading-relaxed">{design.approvedOverrides.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            </div>
          ) : null}
          {design.note ? <p className="text-[8px] font-semibold leading-relaxed text-black/65">{design.note}</p> : null}
        </div>
      </details>
      {PREVIEW_ENTRY_IDS[design.name] ? <div className="border-t border-black p-2"><StudioCplLayoutEntrySpecimen entryId={PREVIEW_ENTRY_IDS[design.name]} /></div> : null}
    </article>
  )
}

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
    helpText="Incremental Studio Controls CPL. Each record shows the export name and disposition, implementation owner, CSS dependency entry points and generated dependency/consumer map. The Stage 2 report includes production and test consumers, export chains, direct and transitive source dependencies, CSS edges and unresolved imports."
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
          <div className="space-y-2 p-2" data-vt-cpl-group-body={group.id}>
            {group.subsections.length === 0 ? (
              <div className="space-y-2" data-vt-cpl-direct-group={group.id}>
                {PRODUCTION_DESIGNS.filter((design) => design.groupId === group.id).map((design) => (
                  <ProductionDesignRecord key={`${design.name}-${design.note ?? "base"}`} design={design} />
                ))}
                {group.id === "buttons" ? <StudioCplButtonsSpecimen /> : null}
                {group.id === "elements" ? <><StudioCplBarToggleTooltipSpecimen /><StudioCplSpectrumTagSpecimen /></> : null}
                {group.id === "compounds" ? <><StudioCplBadgeSwitchSpecimen /><StudioCplCheckboxCardSpecimen /></> : null}
              </div>
            ) : group.subsections.map((subsection) => {
              const designs = PRODUCTION_DESIGNS.filter((design) => design.groupId === group.id && design.module === subsection)
              return (
                <StudioInterModule
                  key={subsection}
                  title={subsection}
                  sizeVariant="compact"
                  collapsible={false}
                  className="vt-studio-inter-host--bleed"
                  data-vt-cpl-inner-module={subsection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                  data-vt-cpl-subsection={subsection.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                >
                  <div className="space-y-2 p-2" data-vt-cpl-group-body={group.id}>
                    {designs.length ? designs.map((design) => <ProductionDesignRecord key={`${design.name}-${design.note ?? "base"}`} design={design} />) : (
                      <p className="border border-dashed border-black/50 px-2 py-2 text-[9px] font-bold uppercase text-black/50">Production designs to be inventoried</p>
                    )}
                    {group.id === "text-fields" ? <StudioCplTextFieldsSpecimen module={subsection as "Text Inputs" | "Text Areas" | "Text Boxes"} /> : null}
                    {group.id === "buttons" && subsection === "Buttons" ? <StudioCplButtonsSpecimen /> : null}
                    {group.id === "controls" && subsection === "Binary Controls" ? <StudioCplBinaryControlsSpecimen /> : null}
                    {group.id === "controls" && subsection === "Word Toggles" ? <StudioCplWordTogglesSpecimen /> : null}
                    {group.id === "controls" && subsection === "Counters" ? <StudioCplCountersSpecimen /> : null}
                    {group.id === "controls" && subsection === "Sliders" ? <StudioCplSlidersSpecimen /> : null}
                    {group.id === "controls" && subsection === "Progress & Health" ? <><StudioCplMeterRowSpecimen /><StudioCplProgressBarSpecimen /></> : null}
                    {group.id === "controls" && subsection === "Dropdowns" ? <StudioCplDropdownsSpecimen /> : null}
                    {group.id === "controls" && subsection === "Toggles" ? <><StudioCplLabeledToggleSpecimen /><StudioCplSplitSwitchRowSpecimen /><StudioCplCounterSideToggleDesignSpecimen /></> : null}
                    {group.id === "compositions" && subsection === "Publishing Cards" ? <StudioCplPublishingCardSpecimen /> : null}
                    {group.id === "compositions" && subsection === "Tag Editors" ? <><StudioCplTagEditorBoxSpecimen /><StudioCplTagInputEditorSpecimen /></> : null}
                    {group.id === "compositions" && subsection === "Vault Compositions" ? <StudioCplVaultCompositionsSpecimen /> : null}
                    {group.id === "modules" && subsection === "Button Groups" ? <StudioCplLayoutEntrySpecimen entryId="square-icon-button-group" /> : null}
                    {group.id === "modules" && subsection === "Segmented Controls" ? <StudioCplSegmentedControlsSpecimen /> : null}
                    {group.id === "modules" && subsection === "Split Accordions" ? <StudioCplLayoutEntrySpecimen entryId="split-accordion" /> : null}
                    {group.id === "modules" && subsection === "Script Assembly & Timeline" ? <StudioScriptAssemblyModuleCatalogSpecimen /> : null}
                    {group.id === "elements" && subsection === "Elements" ? <><StudioCplBarToggleTooltipSpecimen /><StudioCplSpectrumTagSpecimen /></> : null}
                    {group.id === "compounds" && subsection === "Compounds" ? <><StudioCplBadgeSwitchSpecimen /><StudioCplCheckboxCardSpecimen /></> : null}
                    {group.id === "experiments" && subsection === "Beta Button Group" ? <StudioCplBetaButtonSpecimen /> : null}
                  </div>
                </StudioInterModule>
              )
            })}
          </div>
        </StudioCollapsingSplitModule>
      ))}
    </section>
  </ToolboxScaffold>
)

export default StudioControlsReconstructionLibrary
