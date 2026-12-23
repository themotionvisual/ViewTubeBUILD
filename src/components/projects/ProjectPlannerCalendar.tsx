import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GripVertical,
} from "lucide-react"
import { useBrain } from "../../context/useBrain"
import { getContentBuild } from "../../services/asset-engine/ContentBuildRepository"
import { getProjectCalendarPublicationBadge } from "./projectCalendarPublicationState"
import { projectProjectsToCalendarEvents } from "../../services/calendar/projectCalendarEvents"
import {
  addCalendarDays,
  addCalendarMonths,
  buildCalendarDayIndex,
  calendarKeyToDate,
  calendarMonthGrid,
  isSameCalendarMonth,
  isValidCalendarDateKey,
  toCalendarDateKey,
  todayCalendarKey,
} from "../../services/calendar/calendarDates"
import {
  addProjectTaskOnCalendarDate,
  clearProjectCalendarDate,
  moveProjectTaskToCalendarDate,
  moveProjectToCalendarDate,
  toggleProjectTaskCompletion,
} from "../../services/calendar/calendarScheduleInteractions"
import type { CalendarDateKey, CalendarEventProjection } from "../../services/calendar/calendarEventContract"
import type { DayTask, Project } from "../../types"
import { SubToolboxSection, SubToolboxStack } from "../subtoolbox/SubToolboxLayouts"
import {
  StudioButton,
  StudioCalendarEventChip,
  StudioCalendarMediaRail,
  StudioCalendarMultiDayBar,
  StudioCalendarThumbnailEventChip,
  StudioCheckbox,
  StudioDropdown,
  StudioSplitLeftButton,
  StudioSquareIconButton,
  StudioTextInput,
} from "../../studio-ui"
import "../../styles/toolbox-entry.css"
import "./ProjectPlannerCalendar.css"

type ProjectPlannerCalendarProps = {
  onOpenProject?: (projectId: string) => void
}

type CalendarView = "month" | "agenda"

type DragPayload =
  | { type: "project"; projectId: string }
  | { type: "task"; projectId: string; taskId: string }

type UndoableChange = { message: string; undo?: () => void }

type CalendarTaskItem = DayTask & {
  projectId: string
  projectTitle: string
  dateKey: CalendarDateKey
  overdue: boolean
}

const DRAG_MIME = "application/x-viewtube-calendar"
const DAY_CHIP_LIMIT = 2

const longDateFormat = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })
const shortDateFormat = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" })
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" })
const weekdayFormat = new Intl.DateTimeFormat(undefined, { weekday: "short" })

const formatKey = (key: string, format: Intl.DateTimeFormat = longDateFormat) => {
  const date = calendarKeyToDate(key)
  return date ? format.format(date) : key
}

const WEEKDAY_LABELS = Array.from({ length: 7 }, (_, index) => weekdayFormat.format(new Date(2026, 0, 4 + index)))

const projectTitle = (project: Pick<Project, "videoTitle" | "name">) =>
  project.videoTitle?.trim() || project.name?.trim() || "Untitled project"

const isShortForm = (project: Project) =>
  project.plan?.format === "short" || project.plan?.videoFormat === "short"

const readDragPayload = (dataTransfer: DataTransfer | null): DragPayload | null => {
  if (!dataTransfer) return null
  const raw = dataTransfer.getData(DRAG_MIME) || dataTransfer.getData("text/plain")
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<DragPayload>
    if (parsed?.type === "project" && typeof parsed.projectId === "string") return { type: "project", projectId: parsed.projectId }
    if (parsed?.type === "task" && typeof parsed.projectId === "string" && typeof (parsed as { taskId?: unknown }).taskId === "string") {
      return { type: "task", projectId: parsed.projectId, taskId: (parsed as { taskId: string }).taskId }
    }
  } catch {
    // Legacy payload: a bare project id.
    return { type: "project", projectId: raw }
  }
  return null
}

const writeDragPayload = (event: React.DragEvent, payload: DragPayload) => {
  const raw = JSON.stringify(payload)
  event.dataTransfer.effectAllowed = "move"
  event.dataTransfer.setData(DRAG_MIME, raw)
  event.dataTransfer.setData("text/plain", raw)
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const ProjectPlannerCalendar: React.FC<ProjectPlannerCalendarProps> = ({ onOpenProject }) => {
  const { brain, updateProject } = useBrain()
  const projects = useMemo(() => (Array.isArray(brain.projects) ? brain.projects : []), [brain.projects])
  const todayKey = todayCalendarKey()
  const [view, setView] = useState<CalendarView>("month")
  const [cursor, setCursor] = useState<CalendarDateKey>(todayKey)
  const [selectedDate, setSelectedDate] = useState<CalendarDateKey>(todayKey)
  const [quickAddProjectId, setQuickAddProjectId] = useState("")
  const [taskProjectId, setTaskProjectId] = useState("")
  const [taskText, setTaskText] = useState("")
  const [feedback, setFeedback] = useState<UndoableChange | null>(null)
  const [dropTarget, setDropTarget] = useState<CalendarDateKey | null>(null)
  const dragPayloadRef = useRef<DragPayload | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const focusPendingRef = useRef(false)

  // ── Read model ──────────────────────────────────────────────────────────
  const calendarEvents = useMemo(() => projectProjectsToCalendarEvents(projects), [projects])
  const dayIndex = useMemo(() => buildCalendarDayIndex(calendarEvents), [calendarEvents])
  const projectById = useMemo(() => new Map(projects.map(project => [project.id, project])), [projects])
  const scheduledProjectIds = useMemo(
    () => new Set(calendarEvents.filter(event => event.source.recordType === "project").map(event => event.source.recordId)),
    [calendarEvents],
  )
  const unscheduledProjects = useMemo(
    () => projects.filter(project => !scheduledProjectIds.has(project.id) && project.status !== "archived"),
    [projects, scheduledProjectIds],
  )

  const resolveTask = useCallback((event: CalendarEventProjection): CalendarTaskItem | null => {
    const project = event.source.projectId ? projectById.get(event.source.projectId) : undefined
    const task = project?.tasks?.find(item => item.id === event.source.recordId)
    if (!project || !task) return null
    return {
      ...task,
      projectId: project.id,
      projectTitle: projectTitle(project),
      dateKey: event.startDate,
      overdue: !task.completed && event.startDate < todayKey,
    }
  }, [projectById, todayKey])

  const isOverdueEvent = useCallback(
    (event: CalendarEventProjection) => event.kind === "task" && event.status !== "completed" && event.startDate < todayKey,
    [todayKey],
  )

  const overdueTasks = useMemo(
    () => calendarEvents
      .filter(isOverdueEvent)
      .map(resolveTask)
      .filter((task): task is CalendarTaskItem => Boolean(task))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [calendarEvents, isOverdueEvent, resolveTask],
  )

  const selectedEvents = useMemo(() => dayIndex.get(selectedDate) ?? [], [dayIndex, selectedDate])
  const selectedProjects = useMemo(
    () => selectedEvents
      .filter(event => event.source.recordType === "project")
      .map(event => projectById.get(event.source.recordId))
      .filter((project): project is Project => Boolean(project)),
    [selectedEvents, projectById],
  )
  const selectedTasks = useMemo(
    () => selectedEvents
      .filter(event => event.source.recordType === "project_task")
      .map(resolveTask)
      .filter((task): task is CalendarTaskItem => Boolean(task))
      .sort((a, b) => Number(a.completed) - Number(b.completed)),
    [selectedEvents, resolveTask],
  )

  const days = useMemo(() => calendarMonthGrid(cursor), [cursor])
  const weeks = useMemo(() => Array.from({ length: 6 }, (_, index) => days.slice(index * 7, index * 7 + 7)), [days])

  const monthEvents = useMemo(
    () => calendarEvents
      .filter(event => isSameCalendarMonth(event.startDate, cursor))
      .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title)),
    [calendarEvents, cursor],
  )
  const monthAgenda = useMemo(() => {
    const groups = new Map<CalendarDateKey, CalendarEventProjection[]>()
    for (const event of monthEvents) {
      const bucket = groups.get(event.startDate)
      if (bucket) bucket.push(event)
      else groups.set(event.startDate, [event])
    }
    return [...groups.entries()]
  }, [monthEvents])

  // ── Navigation ──────────────────────────────────────────────────────────
  const selectDate = useCallback((key: CalendarDateKey, options: { focus?: boolean } = {}) => {
    setSelectedDate(key)
    setCursor(current => (isSameCalendarMonth(current, key) ? current : key))
    if (options.focus) focusPendingRef.current = true
  }, [])

  useEffect(() => {
    if (!focusPendingRef.current) return
    focusPendingRef.current = false
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date-key="${selectedDate}"]`)?.focus()
  }, [selectedDate, cursor])

  const goToMonth = (amount: number) => {
    const next = addCalendarMonths(cursor, amount)
    setCursor(next)
    // Keep the selection inside the visible month so the detail panel matches the grid.
    setSelectedDate(current => (isSameCalendarMonth(current, next) ? current : addCalendarMonths(current, amount)))
  }

  const goToToday = () => {
    selectDate(todayKey)
    setFeedback(null)
  }

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, key: CalendarDateKey) => {
    const date = calendarKeyToDate(key)
    if (!date) return
    let next: CalendarDateKey | null = null
    switch (event.key) {
      case "ArrowLeft": next = addCalendarDays(key, -1); break
      case "ArrowRight": next = addCalendarDays(key, 1); break
      case "ArrowUp": next = addCalendarDays(key, -7); break
      case "ArrowDown": next = addCalendarDays(key, 7); break
      case "Home": next = addCalendarDays(key, -date.getDay()); break
      case "End": next = addCalendarDays(key, 6 - date.getDay()); break
      case "PageUp": next = addCalendarMonths(key, event.shiftKey ? -12 : -1); break
      case "PageDown": next = addCalendarMonths(key, event.shiftKey ? 12 : 1); break
      default: return
    }
    event.preventDefault()
    selectDate(next, { focus: true })
  }

  // ── Writes (all through the Projects owner) ─────────────────────────────
  const rememberProjectDate = (project: Project) => {
    const previous = project.publishDate ?? ""
    return () => updateProject(project.id, { publishDate: previous, updatedAt: Date.now() })
  }
  const rememberProjectTasks = (project: Project) => {
    const previous = project.tasks ?? []
    return () => updateProject(project.id, { tasks: previous, updatedAt: Date.now() })
  }

  const scheduleProject = (projectId: string, date: CalendarDateKey) => {
    const project = projectById.get(projectId)
    if (!project) {
      setFeedback({ message: "Choose a project to schedule it for this date." })
      return false
    }
    if (toCalendarDateKey(project.publishDate) === date) {
      setFeedback({ message: `${projectTitle(project)} is already scheduled for ${formatKey(date)}.` })
      return false
    }
    const undo = rememberProjectDate(project)
    // Workflow status (active/completed/archived) stays independent from the schedule.
    if (!moveProjectToCalendarDate({ projectId: project.id, date, updateProject })) {
      setFeedback({ message: "Choose a valid date to schedule this project." })
      return false
    }
    setFeedback({ message: `${projectTitle(project)} scheduled for ${formatKey(date)}.`, undo })
    return true
  }

  const unscheduleProject = (project: Project) => {
    const undo = rememberProjectDate(project)
    if (clearProjectCalendarDate({ projectId: project.id, updateProject })) {
      setFeedback({ message: `${projectTitle(project)} removed from the publishing calendar.`, undo })
    }
  }

  const moveTask = (projectId: string, taskId: string, date: CalendarDateKey) => {
    const project = projectById.get(projectId)
    if (!project) return false
    const task = project.tasks?.find(item => item.id === taskId)
    const undo = rememberProjectTasks(project)
    const moved = moveProjectTaskToCalendarDate({ project, taskId, date, updateProject })
    if (moved) setFeedback({ message: `${task?.text?.trim() || "Task"} moved to ${formatKey(date)}.`, undo })
    return moved
  }

  const toggleTask = (projectId: string, taskId: string) => {
    const project = projectById.get(projectId)
    if (project) toggleProjectTaskCompletion({ project, taskId, updateProject })
  }

  const defaultTaskProjectId =
    (taskProjectId && projectById.has(taskProjectId) ? taskProjectId : "") ||
    selectedProjects[0]?.id ||
    (brain.activeProjectId && projectById.has(brain.activeProjectId) ? brain.activeProjectId : "") ||
    projects[0]?.id ||
    ""

  const addTask = (event: React.FormEvent) => {
    event.preventDefault()
    const project = projectById.get(defaultTaskProjectId)
    if (!project) {
      setFeedback({ message: "Create a project before adding calendar tasks." })
      return
    }
    if (!taskText.trim()) {
      setFeedback({ message: "Type a task name first." })
      return
    }
    const undo = rememberProjectTasks(project)
    const task = addProjectTaskOnCalendarDate({ project, text: taskText, date: selectedDate, updateProject })
    if (task) {
      setTaskText("")
      setFeedback({ message: `Task added to ${projectTitle(project)} for ${formatKey(selectedDate)}.`, undo })
    }
  }

  const handleDrop = (event: React.DragEvent, key: CalendarDateKey) => {
    event.preventDefault()
    const payload = readDragPayload(event.dataTransfer) ?? dragPayloadRef.current
    dragPayloadRef.current = null
    setDropTarget(null)
    if (!payload) return
    const moved = payload.type === "project"
      ? scheduleProject(payload.projectId, key)
      : moveTask(payload.projectId, payload.taskId, key)
    if (moved) selectDate(key)
  }

  const dragSourceProps = (payload: DragPayload) => ({
    draggable: true,
    onDragStart: (event: React.DragEvent) => {
      writeDragPayload(event, payload)
      dragPayloadRef.current = payload
    },
    onDragEnd: () => {
      dragPayloadRef.current = null
      setDropTarget(null)
    },
  })

  const publicationBadgeForProject = (project: Project) => {
    const plannedDateKey = toCalendarDateKey(project.publishDate)
    if (!project.contentBuildId) return null
    try {
      const binding = getContentBuild(project.contentBuildId)?.youtube ?? null
      return getProjectCalendarPublicationBadge({
        binding,
        plannedDateKey,
        remoteScheduledDateKey: binding?.scheduledAt ? toCalendarDateKey(binding.scheduledAt) : null,
      })
    } catch {
      return getProjectCalendarPublicationBadge({ binding: null, plannedDateKey, remoteScheduledDateKey: null, stateUnavailable: true })
    }
  }

  // ── Render helpers ──────────────────────────────────────────────────────
  const renderDayMarker = (event: CalendarEventProjection, key: CalendarDateKey, weekday: number) => {
    const hasRange = Boolean(event.endDate && event.endDate > event.startDate)
    const overdue = isOverdueEvent(event)
    const done = event.status === "completed"
    const state = overdue ? "overdue" : done ? "done" : undefined
    if (hasRange) {
      const startsSegment = key === event.startDate || weekday === 0
      const endsSegment = key === event.endDate || weekday === 6
      const segment = startsSegment && endsSegment ? "single" : startsSegment ? "start" : endsSegment ? "end" : "middle"
      return <StudioCalendarMultiDayBar key={event.id} label={event.title} kind={event.kind === "publish" ? "publish" : "task"} status={event.status} segment={segment} className="vt-project-planner-calendar__marker" />
    }
    if (event.source.recordType === "project") {
      const project = projectById.get(event.source.recordId)
      return <StudioCalendarThumbnailEventChip key={event.id} label={event.title} thumbnailSrc={project?.thumbnailUrl} kind="publish" status={event.status} className="vt-project-planner-calendar__marker" />
    }
    return (
      <span key={event.id} className="vt-project-planner-calendar__marker-wrap" data-state={state}>
        <StudioCalendarEventChip label={event.title} kind={overdue ? "deadline" : done ? "milestone" : "task"} sizeVariant="mini" className="vt-project-planner-calendar__marker" />
      </span>
    )
  }

  const dayAriaLabel = (key: CalendarDateKey, events: CalendarEventProjection[]) => {
    const publishCount = events.filter(event => event.source.recordType === "project").length
    const taskCount = events.length - publishCount
    const overdueCount = events.filter(isOverdueEvent).length
    return [
      formatKey(key),
      key === todayKey ? "today" : "",
      publishCount ? plural(publishCount, "scheduled project") : "",
      taskCount ? plural(taskCount, "task") : "",
      overdueCount ? `${overdueCount} overdue` : "",
      events.length ? "" : "nothing scheduled",
    ].filter(Boolean).join(", ")
  }

  const renderMonth = () => (
    <div className="vt-project-planner-calendar__month">
      <div className="vt-project-planner-calendar__weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map(day => <div className="vt-project-planner-calendar__weekday" key={day}>{day}</div>)}
      </div>
      <div ref={gridRef} className="vt-project-planner-calendar__days" role="grid" aria-label={`${monthFormat.format(calendarKeyToDate(cursor) ?? new Date())} publishing calendar`}>
        {weeks.map(week => (
          <div role="row" className="vt-project-planner-calendar__week" key={week[0]}>
            {week.map((key, weekday) => {
              const events = dayIndex.get(key) ?? []
              const currentMonth = isSameCalendarMonth(key, cursor)
              const selected = selectedDate === key
              const overdueCount = events.filter(isOverdueEvent).length
              const dayNumber = Number(key.slice(8, 10))
              return (
                <div role="gridcell" aria-selected={selected} key={key} className="vt-project-planner-calendar__day-wrap">
                  <button
                    type="button"
                    data-date-key={key}
                    tabIndex={selected ? 0 : -1}
                    className={[
                      "vt-project-planner-calendar__day",
                      currentMonth ? "" : "is-muted",
                      selected ? "is-selected" : "",
                      key === todayKey ? "is-today" : "",
                      dropTarget === key ? "is-drop-target" : "",
                    ].filter(Boolean).join(" ")}
                    aria-label={dayAriaLabel(key, events)}
                    aria-current={key === todayKey ? "date" : undefined}
                    onKeyDown={event => onGridKeyDown(event, key)}
                    onDragOver={event => {
                      event.preventDefault()
                      event.dataTransfer.dropEffect = "move"
                      if (dropTarget !== key) setDropTarget(key)
                    }}
                    onDragLeave={() => setDropTarget(current => (current === key ? null : current))}
                    onDrop={event => handleDrop(event, key)}
                    onClick={() => { selectDate(key); setFeedback(null) }}
                  >
                    <span className="vt-project-planner-calendar__day-head">
                      <span data-vt-studio-control="true" data-size="mini" data-vt-studio-width="content" className={`vt-project-planner-calendar__day-number ${key === todayKey ? "is-today" : ""}`}>{dayNumber}</span>
                      {overdueCount ? <span className="vt-project-planner-calendar__overdue-flag" aria-hidden="true">{overdueCount}</span> : null}
                    </span>
                    {events.length ? (
                      <>
                        <span className="vt-project-planner-calendar__markers" aria-hidden="true">
                          {events.slice(0, DAY_CHIP_LIMIT).map(event => renderDayMarker(event, key, weekday))}
                          {events.length > DAY_CHIP_LIMIT ? <span className="vt-project-planner-calendar__more">+{events.length - DAY_CHIP_LIMIT} more</span> : null}
                        </span>
                        <span className="vt-project-planner-calendar__dots" aria-hidden="true">
                          {events.slice(0, 4).map(event => (
                            <span
                              key={event.id}
                              className="vt-project-planner-calendar__dot"
                              data-kind={event.source.recordType === "project" ? "publish" : isOverdueEvent(event) ? "overdue" : event.status === "completed" ? "done" : "task"}
                            />
                          ))}
                          {events.length > 4 ? <span className="vt-project-planner-calendar__dot-more">+{events.length - 4}</span> : null}
                        </span>
                      </>
                    ) : null}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )

  const renderAgendaEvent = (event: CalendarEventProjection) => {
    if (event.source.recordType === "project") {
      const project = projectById.get(event.source.recordId)
      return (
        <li key={event.id} className="vt-project-planner-calendar__agenda-item" {...(project ? dragSourceProps({ type: "project", projectId: project.id }) : {})}>
          <StudioCalendarEventChip label="PUBLISH" kind="publish" sizeVariant="mini" />
          <button type="button" className="vt-project-planner-calendar__agenda-title" onClick={() => project && onOpenProject?.(project.id)}>{event.title}</button>
        </li>
      )
    }
    const task = resolveTask(event)
    if (!task) return null
    return (
      <li key={event.id} className="vt-project-planner-calendar__agenda-item" data-state={task.overdue ? "overdue" : task.completed ? "done" : undefined} {...dragSourceProps({ type: "task", projectId: task.projectId, taskId: task.id })}>
        <StudioCheckbox checked={Boolean(task.completed)} sizeVariant="mini" aria-label={`${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.text}`} onClick={() => toggleTask(task.projectId, task.id)} />
        <span className="vt-project-planner-calendar__agenda-title">
          <span className="vt-project-planner-calendar__task-text">{task.text}</span>
          <span className="vt-project-planner-calendar__project-meta">{task.projectTitle}{task.overdue ? " · overdue" : ""}</span>
        </span>
      </li>
    )
  }

  const renderAgenda = () => (
    <div className="vt-project-planner-calendar__agenda" aria-label={`${monthFormat.format(calendarKeyToDate(cursor) ?? new Date())} agenda`}>
      {overdueTasks.length ? (
        <section className="vt-project-planner-calendar__agenda-group" data-state="overdue">
          <h3 className="vt-project-planner-calendar__agenda-date"><AlertTriangle size={14} aria-hidden="true" /> Overdue · {overdueTasks.length}</h3>
          <ul className="vt-project-planner-calendar__agenda-list">
            {overdueTasks.map(task => (
              <li key={`${task.projectId}:${task.id}`} className="vt-project-planner-calendar__agenda-item" data-state="overdue" {...dragSourceProps({ type: "task", projectId: task.projectId, taskId: task.id })}>
                <StudioCheckbox checked={false} sizeVariant="mini" aria-label={`Mark complete: ${task.text}`} onClick={() => toggleTask(task.projectId, task.id)} />
                <button type="button" className="vt-project-planner-calendar__agenda-title" onClick={() => selectDate(task.dateKey)}>
                  <span className="vt-project-planner-calendar__task-text">{task.text}</span>
                  <span className="vt-project-planner-calendar__project-meta">{task.projectTitle} · due {formatKey(task.dateKey, shortDateFormat)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {monthAgenda.length ? monthAgenda.map(([key, events]) => (
        <section key={key} className="vt-project-planner-calendar__agenda-group" data-selected={key === selectedDate ? "true" : undefined}>
          <h3 className="vt-project-planner-calendar__agenda-date">
            <button type="button" onClick={() => selectDate(key)} aria-pressed={key === selectedDate}>
              {formatKey(key, shortDateFormat)}{key === todayKey ? " · Today" : ""}
            </button>
          </h3>
          <ul className="vt-project-planner-calendar__agenda-list">{events.map(renderAgendaEvent)}</ul>
        </section>
      )) : (
        <div className="vt-project-planner-calendar__empty">Nothing scheduled in {monthFormat.format(calendarKeyToDate(cursor) ?? new Date())}. Pick a day to schedule a project or add a task.</div>
      )}
    </div>
  )

  const scheduleOptions = useMemo(() => {
    const ordered = [...projects].sort((a, b) => Number(scheduledProjectIds.has(a.id)) - Number(scheduledProjectIds.has(b.id)))
    return [
      { value: "", label: "Choose a project" },
      ...ordered.map(project => {
        const existing = toCalendarDateKey(project.publishDate)
        return { value: project.id, label: `${projectTitle(project)} · ${existing ? `currently ${formatKey(existing, shortDateFormat)}` : "not scheduled"}` }
      }),
    ]
  }, [projects, scheduledProjectIds])

  const taskProjectOptions = useMemo(
    () => projects.map(project => ({ value: project.id, label: projectTitle(project) })),
    [projects],
  )

  const selectedProjectToSchedule = projectById.get(quickAddProjectId)

  const renderDetail = () => (
    <section className="vt-project-planner-calendar__detail" aria-label="Selected date details">
      <header className="vt-project-planner-calendar__detail-head">
        <div className="vt-project-planner-calendar__selected-label"><CalendarDays size={15} aria-hidden="true" /><strong>{selectedDate === todayKey ? "Today" : "Selected day"}</strong></div>
        <h3 className="vt-project-planner-calendar__selected-date">{formatKey(selectedDate)}</h3>
        <div className="vt-project-planner-calendar__selected-count">{plural(selectedProjects.length, "scheduled project")} · {plural(selectedTasks.length, "task")}</div>
      </header>

      <div className="vt-project-planner-calendar__detail-list">
        {selectedProjects.map(project => {
          const badge = publicationBadgeForProject(project)
          return (
            <div
              key={project.id}
              className="vt-project-planner-calendar__project-row"
              title="Drag onto a calendar day to move the publish date"
              {...dragSourceProps({ type: "project", projectId: project.id })}
            >
              <GripVertical size={14} aria-hidden="true" className="vt-project-planner-calendar__grip" />
              <StudioCalendarMediaRail
                aspectRatio={isShortForm(project) ? "9:16" : "16:9"}
                split="left"
                thumbnailSrc={project.thumbnailUrl}
                label={projectTitle(project)}
                leftLabel={isShortForm(project) ? "SHORT" : "VIDEO"}
                className="vt-project-planner-calendar__media-rail"
              />
              <div className="vt-project-planner-calendar__row-body">
                <button type="button" className="vt-project-planner-calendar__project-open" onClick={() => onOpenProject?.(project.id)}>
                  <span className="vt-project-planner-calendar__project-title">{projectTitle(project)}</span>
                  <span className="vt-project-planner-calendar__project-meta">{project.status || "Project"} · Open project</span>
                </button>
                {badge ? <StudioCalendarEventChip label={badge.label} kind={badge.kind} status={badge.status} sizeVariant="mini" /> : null}
                <div className="vt-project-planner-calendar__row-actions">
                  <StudioTextInput
                    type="date"
                    sizeVariant="mini"
                    value={selectedDate}
                    aria-label={`Move ${projectTitle(project)} to another date`}
                    className="vt-project-planner-calendar__date-input"
                    onChange={event => {
                      const next = event.currentTarget.value
                      if (isValidCalendarDateKey(next) && scheduleProject(project.id, next)) selectDate(next)
                    }}
                  />
                  <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone="neutral" onClick={() => unscheduleProject(project)} aria-label={`Unschedule ${projectTitle(project)}`}>Unschedule</StudioButton>
                </div>
              </div>
            </div>
          )
        })}

        {selectedTasks.map(task => (
          <div
            key={`${task.projectId}:${task.id}`}
            className="vt-project-planner-calendar__task-row"
            data-state={task.overdue ? "overdue" : task.completed ? "done" : undefined}
            {...dragSourceProps({ type: "task", projectId: task.projectId, taskId: task.id })}
          >
            <StudioCheckbox checked={Boolean(task.completed)} sizeVariant="compact" aria-label={`${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.text}`} onClick={() => toggleTask(task.projectId, task.id)} />
            <div className="vt-project-planner-calendar__row-body">
              <span className="vt-project-planner-calendar__task-text">{task.text}</span>
              <button type="button" className="vt-project-planner-calendar__project-meta vt-project-planner-calendar__link" onClick={() => onOpenProject?.(task.projectId)}>{task.projectTitle}</button>
              {task.overdue ? <StudioCalendarEventChip label="OVERDUE" kind="deadline" sizeVariant="mini" /> : null}
            </div>
            <StudioTextInput
              type="date"
              sizeVariant="mini"
              value={task.dateKey}
              aria-label={`Move task ${task.text} to another date`}
              className="vt-project-planner-calendar__date-input"
              onChange={event => {
                const next = event.currentTarget.value
                if (isValidCalendarDateKey(next) && moveTask(task.projectId, task.id, next)) selectDate(next)
              }}
            />
          </div>
        ))}

        {!selectedProjects.length && !selectedTasks.length ? (
          <div className="vt-project-planner-calendar__empty">Nothing planned for this day. Schedule a project or add a task below, or drag one onto any day.</div>
        ) : null}
      </div>

      <form className="vt-project-planner-calendar__quick-add" onSubmit={addTask} aria-label="Add a task on this date">
        <SubToolboxSection label="Add a task">
          <div className="vt-project-planner-calendar__field-stack">
            <StudioDropdown
              value={defaultTaskProjectId}
              onChange={value => setTaskProjectId(value)}
              ariaLabel="Project for the new task"
              placeholder="PROJECT"
              sizeVariant="mini"
              disabled={!projects.length}
              options={taskProjectOptions}
            />
            <StudioTextInput
              sizeVariant="mini"
              value={taskText}
              placeholder="Task name"
              aria-label="Task name"
              disabled={!projects.length}
              onChange={event => setTaskText(event.currentTarget.value)}
            />
            <StudioButton data-vt-studio-width="content" type="submit" sizeVariant="compact" tone="accent" disabled={!projects.length || !taskText.trim()}>Add task</StudioButton>
          </div>
        </SubToolboxSection>
      </form>

      <div className="vt-project-planner-calendar__quick-add">
        <SubToolboxSection label="Schedule a project">
          <div className="vt-project-planner-calendar__field-stack">
            <StudioDropdown
              value={quickAddProjectId}
              onChange={value => { setQuickAddProjectId(value); setFeedback(null) }}
              ariaLabel="Choose project to schedule or move"
              placeholder="CHOOSE A PROJECT"
              sizeVariant="mini"
              disabled={!projects.length}
              options={scheduleOptions}
            />
            <StudioSplitLeftButton
              sizeVariant="compact"
              tone="accent"
              icon={<Clock3 size={14} />}
              disabled={!selectedProjectToSchedule}
              onClick={() => { if (scheduleProject(quickAddProjectId, selectedDate)) setQuickAddProjectId("") }}
            >
              {selectedProjectToSchedule && scheduledProjectIds.has(selectedProjectToSchedule.id) ? "Move here" : "Schedule here"}
            </StudioSplitLeftButton>
          </div>
        </SubToolboxSection>
        {!projects.length ? <StudioCalendarEventChip label="NO PROJECTS YET" kind="reminder" status="create a project first" sizeVariant="mini" /> : null}
      </div>

      {unscheduledProjects.length ? (
        <div className="vt-project-planner-calendar__tray" aria-label="Unscheduled projects">
          <SubToolboxSection label={`Unscheduled · ${unscheduledProjects.length}`}>
            <ul className="vt-project-planner-calendar__tray-list">
              {unscheduledProjects.map(project => (
                <li key={project.id} {...dragSourceProps({ type: "project", projectId: project.id })}>
                  <GripVertical size={12} aria-hidden="true" className="vt-project-planner-calendar__grip" />
                  <span className="vt-project-planner-calendar__tray-title" title={projectTitle(project)}>{projectTitle(project)}</span>
                  <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone="neutral" onClick={() => scheduleProject(project.id, selectedDate)} aria-label={`Schedule ${projectTitle(project)} on ${formatKey(selectedDate)}`}>
                    Schedule
                  </StudioButton>
                </li>
              ))}
            </ul>
          </SubToolboxSection>
        </div>
      ) : null}
    </section>
  )

  return (
    <SubToolboxStack density="comfortable" className="vt-project-planner-calendar">
      <div className="vt-project-planner-calendar__shell" data-view={view}>
        <header className="vt-project-planner-calendar__toolbar">
          <div className="vt-project-planner-calendar__month-nav">
            <StudioSquareIconButton label="Previous month" icon={<ChevronLeft size={15} />} sizeVariant="compact" onClick={() => goToMonth(-1)} />
            <h2 className="vt-project-planner-calendar__month-title" aria-live="polite">{monthFormat.format(calendarKeyToDate(cursor) ?? new Date())}</h2>
            <StudioSquareIconButton label="Next month" icon={<ChevronRight size={15} />} sizeVariant="compact" onClick={() => goToMonth(1)} />
          </div>
          <div className="vt-project-planner-calendar__toolbar-actions">
            <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone="neutral" onClick={goToToday} disabled={selectedDate === todayKey && isSameCalendarMonth(cursor, todayKey)}>Today</StudioButton>
            <div className="vt-project-planner-calendar__view-switch" role="group" aria-label="Calendar view">
              <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone={view === "month" ? "accent" : "neutral"} selected={view === "month"} aria-pressed={view === "month"} onClick={() => setView("month")}>
                Month
              </StudioButton>
              <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone={view === "agenda" ? "accent" : "neutral"} selected={view === "agenda"} aria-pressed={view === "agenda"} onClick={() => setView("agenda")}>
                Agenda
              </StudioButton>
            </div>
          </div>
        </header>

        <div className="vt-project-planner-calendar__body">
          <div className="vt-project-planner-calendar__main">
            {view === "month" ? renderMonth() : renderAgenda()}
          </div>
          {renderDetail()}
        </div>

        <footer className="vt-project-planner-calendar__footer">
          <div className="vt-project-planner-calendar__stats">
            <span>{scheduledProjectIds.size} scheduled</span>
            <span>{unscheduledProjects.length} unscheduled</span>
            <span data-state={overdueTasks.length ? "overdue" : undefined}>{overdueTasks.length} overdue</span>
          </div>
          <div role="status" aria-live="polite" className="vt-project-planner-calendar__feedback" data-empty={feedback ? undefined : "true"}>
            {feedback ? (
              <>
                <span>{feedback.message}</span>
                {feedback.undo ? (
                  <StudioButton data-vt-studio-width="content" sizeVariant="compact" tone="neutral" onClick={() => { feedback.undo?.(); setFeedback({ message: "Change undone." }) }}>Undo</StudioButton>
                ) : null}
              </>
            ) : <span>Drag items between days, or use arrow keys to move through dates. Changes save to the project.</span>}
          </div>
        </footer>
      </div>
    </SubToolboxStack>
  )
}

export default ProjectPlannerCalendar
