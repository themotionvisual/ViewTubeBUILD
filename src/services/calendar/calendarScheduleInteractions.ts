import { isValidCalendarDateKey } from "./calendarDates"

export type ProjectCalendarSchedulePatch = {
  publishDate: string
  updatedAt: number
}

export type ProjectCalendarScheduleUpdater = (
  projectId: string,
  patch: ProjectCalendarSchedulePatch,
) => unknown

/** Minimal task shape the calendar writes back to Project.tasks. */
export interface ProjectCalendarTaskRecord {
  id: string
  text: string
  completed: boolean
  dueDate?: string
  isPublishEvent?: boolean
}

export type ProjectCalendarTaskPatch<Task extends ProjectCalendarTaskRecord = ProjectCalendarTaskRecord> = {
  tasks: Task[]
  updatedAt: number
}

export type ProjectCalendarTaskUpdater<Task extends ProjectCalendarTaskRecord = ProjectCalendarTaskRecord> = (
  projectId: string,
  patch: ProjectCalendarTaskPatch<Task>,
) => unknown

export interface ProjectCalendarTaskOwner<Task extends ProjectCalendarTaskRecord = ProjectCalendarTaskRecord> {
  id: string
  tasks?: readonly Task[] | null
}

/**
 * Move a Project publication date through the existing Projects owner callback.
 * This deliberately does not create calendar records or write range fields.
 */
export const moveProjectToCalendarDate = ({
  projectId,
  date,
  updateProject,
  updatedAt = Date.now(),
}: {
  projectId: string
  date: string
  updateProject: ProjectCalendarScheduleUpdater
  updatedAt?: number
}): boolean => {
  if (!projectId.trim() || !isValidCalendarDateKey(date)) return false
  updateProject(projectId, { publishDate: date, updatedAt })
  return true
}

/** Remove a Project publication date (the project returns to the unscheduled tray). */
export const clearProjectCalendarDate = ({
  projectId,
  updateProject,
  updatedAt = Date.now(),
}: {
  projectId: string
  updateProject: ProjectCalendarScheduleUpdater
  updatedAt?: number
}): boolean => {
  if (!projectId.trim()) return false
  updateProject(projectId, { publishDate: "", updatedAt })
  return true
}

const writeTasks = <Task extends ProjectCalendarTaskRecord>(
  project: ProjectCalendarTaskOwner<Task>,
  tasks: Task[],
  updateProject: ProjectCalendarTaskUpdater<Task>,
  updatedAt: number,
) => {
  updateProject(project.id, { tasks, updatedAt })
  return true
}

/** Reschedule one Project task. Pass `date: ""` to clear its due date. */
export const moveProjectTaskToCalendarDate = <Task extends ProjectCalendarTaskRecord>({
  project,
  taskId,
  date,
  updateProject,
  updatedAt = Date.now(),
}: {
  project: ProjectCalendarTaskOwner<Task>
  taskId: string
  date: string
  updateProject: ProjectCalendarTaskUpdater<Task>
  updatedAt?: number
}): boolean => {
  if (!project.id.trim() || (date !== "" && !isValidCalendarDateKey(date))) return false
  const tasks = project.tasks ?? []
  const current = tasks.find(task => task.id === taskId)
  if (!current || (current.dueDate ?? "") === date) return false
  return writeTasks(
    project,
    tasks.map(task => (task.id === taskId ? { ...task, dueDate: date || undefined } : task)),
    updateProject,
    updatedAt,
  )
}

export const toggleProjectTaskCompletion = <Task extends ProjectCalendarTaskRecord>({
  project,
  taskId,
  updateProject,
  updatedAt = Date.now(),
}: {
  project: ProjectCalendarTaskOwner<Task>
  taskId: string
  updateProject: ProjectCalendarTaskUpdater<Task>
  updatedAt?: number
}): boolean => {
  const tasks = project.tasks ?? []
  if (!tasks.some(task => task.id === taskId)) return false
  return writeTasks(
    project,
    tasks.map(task => (task.id === taskId ? { ...task, completed: !task.completed } : task)),
    updateProject,
    updatedAt,
  )
}

const createTaskId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** Append a new task due on `date` to an existing Project. */
export const addProjectTaskOnCalendarDate = ({
  project,
  text,
  date,
  updateProject,
  updatedAt = Date.now(),
  id = createTaskId(),
}: {
  project: ProjectCalendarTaskOwner<ProjectCalendarTaskRecord>
  text: string
  date: string
  updateProject: ProjectCalendarTaskUpdater<ProjectCalendarTaskRecord>
  updatedAt?: number
  id?: string
}): ProjectCalendarTaskRecord | null => {
  const label = text.trim()
  if (!project.id.trim() || !label || !isValidCalendarDateKey(date)) return null
  const task: ProjectCalendarTaskRecord = { id, text: label, completed: false, dueDate: date }
  writeTasks(project, [...(project.tasks ?? []), task], updateProject, updatedAt)
  return task
}
