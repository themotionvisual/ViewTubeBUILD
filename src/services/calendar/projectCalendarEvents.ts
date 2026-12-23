import type { CalendarEventProjection } from "./calendarEventContract"
import { toCalendarDateKey } from "./calendarDates"

export interface ProjectCalendarTaskSource {
  id: string
  text?: string | null
  dueDate?: string | Date | number | null
  completed?: boolean
}

export interface ProjectCalendarProjectSource {
  id: string
  name?: string | null
  videoTitle?: string | null
  publishDate?: string | Date | number | null
  tasks?: ProjectCalendarTaskSource[] | null
}

export { toCalendarDateKey }

const projectTitle = (project: ProjectCalendarProjectSource) =>
  project.videoTitle?.trim() || project.name?.trim() || "Untitled project"

/**
 * Read-only projection of existing Project and Project.tasks records.
 *
 * This adapter never creates calendar-owned records and never mutates its
 * inputs. Schedule/task changes must continue to be written through the
 * existing Projects owner APIs.
 */
export const projectProjectsToCalendarEvents = (
  projects: readonly ProjectCalendarProjectSource[],
): CalendarEventProjection[] => {
  const events: CalendarEventProjection[] = []

  for (const project of projects) {
    const publishDate = toCalendarDateKey(project.publishDate)
    if (publishDate) {
      events.push({
        id: `projects:${project.id}:publish`,
        source: {
          owner: "projects",
          recordType: "project",
          recordId: project.id,
          projectId: project.id,
        },
        kind: "publish",
        title: projectTitle(project),
        status: "scheduled",
        startDate: publishDate,
      })
    }

    for (const task of project.tasks ?? []) {
      const dueDate = toCalendarDateKey(task.dueDate)
      if (!dueDate) continue

      events.push({
        // Task ids are only unique inside their project; scope the projection id.
        id: `projects:${project.id}:task:${task.id}`,
        source: {
          owner: "projects",
          recordType: "project_task",
          recordId: task.id,
          projectId: project.id,
        },
        kind: "task",
        title: task.text?.trim() || "Untitled task",
        status: task.completed ? "completed" : "planned",
        startDate: dueDate,
      })
    }
  }

  return events
}

export interface PublisherCalendarScheduleSource {
  recordId: string
  projectId?: string
  title: string
  scheduledAt?: string | Date | number | null
  verifiedAt?: string | Date | number | null
  status?: "scheduled" | "published"
}

const toVerifiedTimestamp = (value?: string | Date | number | null): string | null => {
  if (value == null || value === "") return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/**
 * Projects a Publisher/ContentBuild schedule only when both the external
 * schedule timestamp and its verification timestamp are present and valid.
 * An unverified or missing remote schedule is deliberately not an event.
 */
export const publisherScheduleToCalendarEvent = (
  source: PublisherCalendarScheduleSource,
): CalendarEventProjection | null => {
  const externalScheduledAt = toVerifiedTimestamp(source.scheduledAt)
  const externalVerifiedAt = toVerifiedTimestamp(source.verifiedAt)
  const startDate = toCalendarDateKey(source.scheduledAt)
  if (!externalScheduledAt || !externalVerifiedAt || !startDate) return null

  return {
    id: `publisher:${source.recordId}:publish`,
    source: {
      owner: "publisher",
      recordType: "content_build",
      recordId: source.recordId,
      projectId: source.projectId,
      contentBuildId: source.recordId,
    },
    kind: "publish",
    title: source.title.trim() || "Scheduled publication",
    status: source.status ?? "scheduled",
    startDate,
    externalScheduledAt,
    externalVerifiedAt,
  }
}
