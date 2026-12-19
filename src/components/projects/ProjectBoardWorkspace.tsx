import React from "react"
import { CalendarDays, Columns3 } from "lucide-react"
import EmbeddedProjectKanbanWorkspace from "./EmbeddedProjectKanbanWorkspace"
import EmbeddedPublishingSchedule from "./EmbeddedPublishingSchedule"
import { SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import { ToolboxBodyModeSwitch } from "../subtoolbox/ToolboxBodyModeSwitch"
import { useProjectsWorkspace } from "./ProjectsWorkspaceContext"

const ProjectBoardWorkspace: React.FC = () => {
 const { boardView, setBoardView, openProject } = useProjectsWorkspace()
 return (
  <>
   <ToolboxBodyModeSwitch
    ariaLabel="Choose Project Board view"
    value={boardView}
    onValueChange={value => setBoardView(value as "board" | "calendar")}
    options={[
     { value: "board", label: "Board", icon: <Columns3 aria-hidden="true" /> },
     { value: "calendar", label: "Calendar", icon: <CalendarDays aria-hidden="true" /> },
    ]}
   />
   <SubToolboxStack density="comfortable" className="w-full min-w-0">
    {boardView === "board" ? <EmbeddedProjectKanbanWorkspace/> : <EmbeddedPublishingSchedule onOpenProject={openProject}/>}
   </SubToolboxStack>
  </>
 )
}

export default ProjectBoardWorkspace
