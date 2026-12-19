import React from "react"
import { StudioSettingsPanel } from "../../studio-ui/compositions/StudioSettingsPanel"
import { StudioAssetModule } from "../../studio-ui/compositions/StudioAssetModule"
import { StudioStoryboardReel } from "../../studio-ui/compositions/StudioStoryboardReel"
import { StudioAdjustmentSliders } from "../../studio-ui/compositions/StudioAdjustmentSliders"
import { StudioSubToolboxMaker } from "../../studio-ui/compositions/StudioSubToolboxMaker"
import { StudioScriptAssemblyModuleCatalogSpecimen } from "../../components/studio-hub/StudioScriptAssemblyModuleCatalogSpecimen"

export const StudioCplVaultCompositionsSpecimen: React.FC = () => (
  <div className="grid min-w-0 gap-3" data-vt-cpl-live-family="vault-compositions">
    <div data-vt-library-specimen="StudioSettingsPanel" data-vt-library-component="StudioSettingsPanel">
      <StudioSettingsPanel title="VAULT DISPLAY SETTINGS" />
    </div>
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2" data-vt-library-component="StudioAssetModule">
      {(["media", "square", "tall", "half"] as const).map((layout) => (
        <div key={layout} data-vt-library-specimen="StudioAssetModule" data-vt-asset-layout={layout}>
          <span className="mb-1 block text-[8px] font-black uppercase">{layout} asset layout</span>
          <StudioAssetModule title={layout.toUpperCase() + " ASSET"} kind="image" layout={layout} subtitle="Vault production specimen" tags={["CREATOR", "READY"]} count={3} />
        </div>
      ))}
    </div>
    <div data-vt-library-specimen="StudioStoryboardReel" data-vt-library-component="StudioStoryboardReel">
      <StudioStoryboardReel shots={[
        { id: "shot-1", title: "OPENING" },
        { id: "shot-2", title: "DETAIL" },
        { id: "shot-3", title: "MAIN" },
        { id: "shot-4", title: "OUTRO" },
      ]} />
    </div>
    <div data-vt-library-specimen="StudioAdjustmentSliders" data-vt-library-component="StudioAdjustmentSliders">
      <StudioAdjustmentSliders />
    </div>
    <div data-vt-library-specimen="StudioSubToolboxMaker" data-vt-library-component="StudioSubToolboxMaker">
      <StudioSubToolboxMaker />
    </div>
    <StudioScriptAssemblyModuleCatalogSpecimen />
  </div>
)

export default StudioCplVaultCompositionsSpecimen
