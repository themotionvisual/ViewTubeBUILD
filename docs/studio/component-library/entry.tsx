import React from "react"
import { createRoot } from "react-dom/client"
import "./tw.css"
import "./index-converted.css"
import "@/styles/studio-control-system.css"
import "@/styles/studio-control-vars.generated.css"
import "@/styles/studio-control-core.css"
import "@/styles/studio-control-split.css"
import "@/styles/studio-control-fields.css"
import "@/styles/studio-control-motion.css"
import "@/styles/studio-text-input.css"
import "@/styles/studio-dropdown-geometry.css"
import "@/styles/studio-upload-geometry.css"
import "@/components/studio-hub/studio-hub-confirmed-full-width.css"
import "@/components/studio-hub/studio-hub-primitive-catalogs.css"
import "@/styles/studio-confirmed-catalog-modules.css"
import "@/styles/studio-control-entry.css"
import { StudioHubConfirmedPrimitiveCatalog } from "@/components/studio-hub/StudioHubConfirmedPrimitiveCatalog"

/*
 * The standalone library renders the REAL confirmed catalog component from the repository, so every
 * added, changed or removed design follows the source automatically. Nothing is redrawn here.
 */
createRoot(document.getElementById("root")!).render(<StudioHubConfirmedPrimitiveCatalog />)
