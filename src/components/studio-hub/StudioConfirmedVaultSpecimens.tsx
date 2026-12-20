import React from "react"
import {
  StudioAdjustmentSliders,
  StudioAssetModule,
  StudioMeterRow,
  StudioProgressBar,
  StudioSettingsPanel,
  StudioSplitSwitchRow,
  StudioStoryboardReel,
  StudioSubToolboxMaker,
} from "../../studio-ui"

export type ConfirmedVaultSpecimenId =
  | "StudioSplitSwitchRow"
  | "StudioProgressBar"
  | "StudioMeterRow"
  | "StudioSettingsPanel"
  | "StudioAssetModule"
  | "StudioStoryboardReel"
  | "StudioAdjustmentSliders"
  | "StudioSubToolboxMaker"

export interface ConfirmedVaultSpecimensProps {
  /** Render only the requested specimen when used in a direct row or a family module. */
  only?: readonly ConfirmedVaultSpecimenId[]
}

/** Standard-size Vault specimens using the implementations and prop contracts already on the target branch. */
export const ConfirmedVaultSpecimens: React.FC<ConfirmedVaultSpecimensProps> = ({ only }) => {
  const includes = (id: ConfirmedVaultSpecimenId) => !only || only.includes(id)
  const [switches, setSwitches] = React.useState({ start: true, end: false })
  const [selectedShot, setSelectedShot] = React.useState("shot-2")
  const [adjustments, setAdjustments] = React.useState({ exposure: 50, contrast: 50, saturation: 50 })
  const [created, setCreated] = React.useState("")
  const shots = [
    { id: "shot-1", title: "OPENING" },
    { id: "shot-2", title: "DETAIL" },
    { id: "shot-3", title: "MAIN" },
    { id: "shot-4", title: "OUTRO" },
  ].map(shot => ({ ...shot, selected: shot.id === selectedShot }))

  return (
    <div className="vt-confirmed-vault-specimens" style={{ display: "grid", gap: 12 }}>
      {includes("StudioSplitSwitchRow") ? (
        <div data-vt-library-specimen="StudioSplitSwitchRow" data-vt-specimen-size="standard" className="grid gap-2">
          <StudioSplitSwitchRow label="SHOW HINTS" side="start" checked={switches.start} onCheckedChange={value => setSwitches(current => ({ ...current, start: value }))} sizeVariant="standard" />
          <StudioSplitSwitchRow label="COMPACT CARDS" side="end" checked={switches.end} onCheckedChange={value => setSwitches(current => ({ ...current, end: value }))} sizeVariant="standard" />
        </div>
      ) : null}

      {includes("StudioProgressBar") ? (
        <div data-vt-library-specimen="StudioProgressBar" data-vt-specimen-size="standard" className="grid gap-2">
          <StudioProgressBar aria-label="Upload progress" label="UPLOAD" value={32} sizeVariant="standard" />
          <StudioProgressBar aria-label="Asset generation progress" label="ASSET GENERATION" value={68} sizeVariant="standard" tone="secondary" />
        </div>
      ) : null}

      {includes("StudioMeterRow") ? (
        <div data-vt-library-specimen="StudioMeterRow" data-vt-specimen-size="standard" className="grid gap-2">
          <StudioMeterRow sizeVariant="standard" label="TAGGED" value={90} detail="9 / 10" />
          <StudioMeterRow sizeVariant="standard" label="ALT TEXT" value={30} detail="3 / 10" />
        </div>
      ) : null}

      {includes("StudioSettingsPanel") ? (
        <div data-vt-library-specimen="StudioSettingsPanel" data-vt-specimen-size="standard">
          <StudioSettingsPanel title="VAULT DISPLAY SETTINGS" defaultOpen />
        </div>
      ) : null}

      {includes("StudioAssetModule") ? (
        <div data-vt-library-specimen="StudioAssetModule" data-vt-specimen-size="standard" className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
          {(["media", "square", "tall", "half"] as const).map((layout, index) => (
            <div key={layout} data-vt-asset-layout={layout}>
              <span className="mb-1 block text-[8px] font-black uppercase">{layout} asset layout</span>
              <StudioAssetModule
                title={layout.toUpperCase() + " ASSET"}
                kind={layout === "half" ? "audio" : "image"}
                layout={layout}
                subtitle="Vault production specimen"
                tags={["CREATOR", "READY"]}
                count={index + 1}
                selected={index === 1}
              />
            </div>
          ))}
        </div>
      ) : null}

      {includes("StudioStoryboardReel") ? (
        <div data-vt-library-specimen="StudioStoryboardReel" data-vt-specimen-size="standard">
          <StudioStoryboardReel
            shots={shots}
            columns={4}
            onSelect={setSelectedShot}
          />
        </div>
      ) : null}

      {includes("StudioAdjustmentSliders") ? (
        <div data-vt-library-specimen="StudioAdjustmentSliders" data-vt-specimen-size="standard">
          <StudioAdjustmentSliders values={adjustments} onChange={setAdjustments} />
        </div>
      ) : null}

      {includes("StudioSubToolboxMaker") ? (
        <div data-vt-library-specimen="StudioSubToolboxMaker" data-vt-specimen-size="standard">
          <StudioSubToolboxMaker onCreate={(title) => setCreated(title.toUpperCase())} />
          {created ? <p className="text-[8px] font-black uppercase">CREATED: {created}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
