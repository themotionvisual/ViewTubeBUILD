import React, { useMemo } from "react"
import { CalendarDays, Clock3, ListChecks } from "lucide-react"
import { useBrain } from "../../context/useBrain"
import type { Project } from "../../types"
import { SubToolbox } from "../Toolbox"
import { SubToolboxGrid, SubToolboxSection, SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import { SubToolboxBadge, SubToolboxButton, SubToolboxStatePanel, SubToolboxSurface } from "../subtoolbox/SubToolboxPrimitives"
import { useProjectsWorkspace } from "./ProjectsWorkspaceContext"
import { calendarKeyToDate, toCalendarDateKey, todayCalendarKey } from "../../services/calendar/calendarDates"

const shortDate = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" })
const keyTime = (key: string | null) => {
 const date = key ? calendarKeyToDate(key) : null
 return date ? date.getTime() : Number.POSITIVE_INFINITY
}
const formatKey = (key: string | null) => {
 const date = key ? calendarKeyToDate(key) : null
 return date ? shortDate.format(date) : "Unscheduled"
}

const ProjectScheduleContextSubtoolbox: React.FC<{ project: Project }> = ({ project }) => {
 const { brain } = useBrain()
 const { openCalendar } = useProjectsWorkspace()
 const todayKey = todayCalendarKey()
 const publishKey = toCalendarDateKey(project.publishDate)

 const nearbyProjects = useMemo(() => {
  const projects = Array.isArray(brain.projects) ? brain.projects : []
  // Unscheduled projects compare against today so the list still shows what is coming up.
  const target = keyTime(publishKey ?? todayKey)
  return projects
   .filter(candidate => candidate.id !== project.id)
   .map(candidate => ({ candidate, key: toCalendarDateKey(candidate.publishDate) }))
   .filter((entry): entry is { candidate: Project; key: NonNullable<typeof entry.key> } => Boolean(entry.key))
   .sort((a, b) => Math.abs(keyTime(a.key) - target) - Math.abs(keyTime(b.key) - target) || a.key.localeCompare(b.key))
   .slice(0, 3)
 }, [brain.projects, project.id, publishKey, todayKey])

 const deadlines = useMemo(() => (project.tasks || [])
  .map(task => ({ task, key: toCalendarDateKey(task.dueDate) }))
  .filter((entry): entry is { task: NonNullable<Project["tasks"]>[number]; key: NonNullable<typeof entry.key> } => Boolean(entry.key))
  // Open work first, then by due date.
  .sort((a, b) => Number(a.task.completed) - Number(b.task.completed) || a.key.localeCompare(b.key))
  .slice(0, 4), [project.tasks])

 const overdueCount = (project.tasks || []).filter(task => {
  const key = toCalendarDateKey(task.dueDate)
  return Boolean(key && !task.completed && key < todayKey)
 }).length

 return <SubToolbox
  title="SCHEDULE CONTEXT"
  subtitle="Project target, nearest deadlines and nearby publishing work"
  icon={<CalendarDays />}
  collapsible
  isOpenInitial
  openUnits={4}
 >
  <SubToolboxStack density="comfortable">
   <SubToolboxGrid minItemWidth="compact" density="dense">
    <SubToolboxSurface tone="accent">
     <div className="grid gap-1 p-2">
      <span className="text-[9px] font-black uppercase opacity-50">Publish target</span>
      <strong className="text-[15px] font-[1000] uppercase">{publishKey ? formatKey(publishKey) : "UNSCHEDULED"}</strong>
     </div>
    </SubToolboxSurface>
    <SubToolboxSurface tone="subtle">
     <div className="grid gap-1 p-2">
      <span className="text-[9px] font-black uppercase opacity-50">Open deadlines</span>
      <strong className="text-[15px] font-[1000] uppercase">{deadlines.filter(entry => !entry.task.completed).length}{overdueCount ? ` · ${overdueCount} overdue` : ""}</strong>
     </div>
    </SubToolboxSurface>
   </SubToolboxGrid>

   <SubToolboxGrid minItemWidth="wide" density="dense">
    <SubToolboxSection label="Nearest project deadlines">
     {deadlines.length ? <SubToolboxStack density="dense">
      {deadlines.map(({ task, key }) => <SubToolboxSurface key={task.id} tone={!task.completed && key < todayKey ? "accent" : "subtle"}>
       <div className="flex items-center justify-between gap-3 p-1">
        <span className={`min-w-0 truncate text-[11px] font-black ${task.completed ? "line-through opacity-40" : ""}`}>{task.text}</span>
        <SubToolboxBadge><Clock3 size={10} className="mr-1 inline"/>{!task.completed && key < todayKey ? "Overdue · " : ""}{formatKey(key)}</SubToolboxBadge>
       </div>
      </SubToolboxSurface>)}
     </SubToolboxStack> : <SubToolboxStatePanel state="empty" message="No dated project tasks yet." />}
    </SubToolboxSection>

    <SubToolboxSection label="Nearby scheduled projects">
     {nearbyProjects.length ? <SubToolboxStack density="dense">
      {nearbyProjects.map(({ candidate, key }) => <SubToolboxSurface key={candidate.id} tone="subtle">
       <div className="flex items-center justify-between gap-3 p-1">
        <span className="min-w-0 truncate text-[11px] font-black">{candidate.videoTitle || candidate.name}</span>
        <SubToolboxBadge>{formatKey(key)}</SubToolboxBadge>
       </div>
      </SubToolboxSurface>)}
     </SubToolboxStack> : <SubToolboxStatePanel state="empty" message="No nearby scheduled projects." />}
    </SubToolboxSection>
   </SubToolboxGrid>

   <SubToolboxButton tone="accent" icon={<ListChecks size={15}/>} onClick={openCalendar}>Open Full Calendar</SubToolboxButton>
  </SubToolboxStack>
 </SubToolbox>
}

export default ProjectScheduleContextSubtoolbox
