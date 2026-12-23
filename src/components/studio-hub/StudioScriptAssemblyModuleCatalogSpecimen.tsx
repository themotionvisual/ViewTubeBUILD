import React from "react"
import { StudioScriptAssemblyModule } from "../../studio-ui/primitives/StudioScriptAssemblyModule"

export const StudioScriptAssemblyModuleCatalogSpecimen: React.FC = () => (
  <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioScriptAssemblyModule" data-vt-library-version="standard">
    <span>Script Assembly Module · STANDARD · FOUR BANDS</span>
    <StudioScriptAssemblyModule
      inventoryCount={6}
      chapters={[
        { id: "hook", label: "HOOK", durationSec: 25, tone: "hook" },
        { id: "context", label: "CONTEXT", durationSec: 55, tone: "body" },
        { id: "analysis", label: "ANALYSIS", durationSec: 110, tone: "body" },
        { id: "outro", label: "OUTRO", durationSec: 30, tone: "outro" },
      ]}
      targetSec={210}
      onExpandInventory={() => undefined}
      onHelpInventory={() => undefined}
      onHelpSection={() => undefined}
      onChapterClick={() => undefined}
      onAssemble={() => undefined}
    />
    <span>Compact · proportional control geometry</span>
    <StudioScriptAssemblyModule
      sizeVariant="compact"
      inventoryLabel="SCRIPT PIECES"
      inventoryCount={3}
      chapters={[
        { id: "intro", label: "INTRO", durationSec: 20, tone: "hook" },
        { id: "main", label: "MAIN", durationSec: 80, tone: "body" },
        { id: "end", label: "END", durationSec: 20, tone: "outro" },
      ]}
      targetSec={120}
      onAssemble={() => undefined}
    />
  </div>
)
