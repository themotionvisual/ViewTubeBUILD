import React from "react"
import EmbeddedProjectKanbanWorkspace from "./EmbeddedProjectKanbanWorkspace"
import EmbeddedPublishingSchedule from "./EmbeddedPublishingSchedule"
import { SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import { ToolboxHeaderToggle } from "../subtoolbox/SubToolboxPrimitives"
import { useProjectsWorkspace } from "./ProjectsWorkspaceContext"

export const ProjectBoardViewToggle: React.FC = () => {
 const { boardView, setBoardView } = useProjectsWorkspace()
 return (
  <ToolboxHeaderToggle
   value={boardView}
   onValueChange={value => setBoardView(value as "board" | "calendar")}
   aria-label="Choose Project Board view"
   options={[
    { value: "board", label: "Board", ariaLabel: "Show Project Board" },
    { value: "calendar", label: "Calendar", ariaLabel: "Show publishing calendar" },
   ]}
  />
 )
}

const ProjectBoardWorkspace: React.FC = () => {
 const { boardView, openProject } = useProjectsWorkspace()
 return (
  <SubToolboxStack density="comfortable" className="w-full min-w-0">
   {boardView === "board" ? <EmbeddedProjectKanbanWorkspace/> : <EmbeddedPublishingSchedule onOpenProject={openProject}/>}
  </SubToolboxStack>
 )
}

export default ProjectBoardWorkspace
