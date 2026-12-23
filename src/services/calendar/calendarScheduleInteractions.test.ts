import { describe, expect, it, vi } from "vitest"
import {
  addProjectTaskOnCalendarDate,
  clearProjectCalendarDate,
  moveProjectTaskToCalendarDate,
  moveProjectToCalendarDate,
  toggleProjectTaskCompletion,
} from "./calendarScheduleInteractions"

describe("moveProjectToCalendarDate", () => {
  it("persists a dropped project date through the existing Projects owner callback", () => {
    const updateProject = vi.fn()
    const moved = moveProjectToCalendarDate({
      projectId: "project-1",
      date: "2026-11-18",
      updatedAt: 123,
      updateProject,
    })

    expect(moved).toBe(true)
    expect(updateProject).toHaveBeenCalledOnce()
    expect(updateProject).toHaveBeenCalledWith("project-1", {
      publishDate: "2026-11-18",
      updatedAt: 123,
    })
  })

  it("rejects invalid dates and missing project identity without writing", () => {
    const updateProject = vi.fn()
    expect(moveProjectToCalendarDate({ projectId: "", date: "2026-11-18", updateProject })).toBe(false)
    expect(moveProjectToCalendarDate({ projectId: "project-1", date: "2026-02-30", updateProject })).toBe(false)
    expect(moveProjectToCalendarDate({ projectId: "project-1", date: "", updateProject })).toBe(false)
    expect(updateProject).not.toHaveBeenCalled()
  })

  it("does not mutate or require a calendar-owned record", () => {
    const updateProject = vi.fn()
    const input = { projectId: "project-1", date: "2026-11-18", updatedAt: 456, updateProject }
    expect(moveProjectToCalendarDate(input)).toBe(true)
    expect(input).toEqual({ projectId: "project-1", date: "2026-11-18", updatedAt: 456, updateProject })
  })
})

const ownerProject = () => ({
  id: "project-1",
  tasks: [
    { id: "task-1", text: "Edit", completed: false, dueDate: "2026-11-18" },
    { id: "task-2", text: "Upload", completed: true },
  ],
})

describe("calendar task and schedule writes", () => {
  it("clears a publish date through the Projects owner", () => {
    const updateProject = vi.fn()
    expect(clearProjectCalendarDate({ projectId: "project-1", updatedAt: 9, updateProject })).toBe(true)
    expect(updateProject).toHaveBeenCalledWith("project-1", { publishDate: "", updatedAt: 9 })
    expect(clearProjectCalendarDate({ projectId: " ", updateProject })).toBe(false)
  })

  it("moves one task without touching siblings or mutating the input", () => {
    const updateProject = vi.fn()
    const project = ownerProject()
    const snapshot = structuredClone(project)
    expect(moveProjectTaskToCalendarDate({ project, taskId: "task-1", date: "2026-11-20", updatedAt: 5, updateProject })).toBe(true)
    expect(updateProject).toHaveBeenCalledWith("project-1", {
      tasks: [
        { id: "task-1", text: "Edit", completed: false, dueDate: "2026-11-20" },
        { id: "task-2", text: "Upload", completed: true },
      ],
      updatedAt: 5,
    })
    expect(project).toEqual(snapshot)
  })

  it("ignores no-op, unknown and invalid task moves", () => {
    const updateProject = vi.fn()
    const project = ownerProject()
    expect(moveProjectTaskToCalendarDate({ project, taskId: "task-1", date: "2026-11-18", updateProject })).toBe(false)
    expect(moveProjectTaskToCalendarDate({ project, taskId: "missing", date: "2026-11-19", updateProject })).toBe(false)
    expect(moveProjectTaskToCalendarDate({ project, taskId: "task-1", date: "2026-02-30", updateProject })).toBe(false)
    expect(updateProject).not.toHaveBeenCalled()
  })

  it("toggles task completion", () => {
    const updateProject = vi.fn()
    expect(toggleProjectTaskCompletion({ project: ownerProject(), taskId: "task-2", updatedAt: 1, updateProject })).toBe(true)
    expect(updateProject.mock.calls[0][1].tasks[1].completed).toBe(false)
    expect(toggleProjectTaskCompletion({ project: ownerProject(), taskId: "nope", updateProject })).toBe(false)
  })

  it("adds a trimmed task due on the chosen date", () => {
    const updateProject = vi.fn()
    const task = addProjectTaskOnCalendarDate({ project: ownerProject(), text: "  Write script ", date: "2026-11-21", id: "new", updatedAt: 3, updateProject })
    expect(task).toEqual({ id: "new", text: "Write script", completed: false, dueDate: "2026-11-21" })
    expect(updateProject.mock.calls[0][1].tasks).toHaveLength(3)
    expect(addProjectTaskOnCalendarDate({ project: ownerProject(), text: "  ", date: "2026-11-21", updateProject })).toBeNull()
    expect(addProjectTaskOnCalendarDate({ project: ownerProject(), text: "x", date: "bad", updateProject })).toBeNull()
    expect(updateProject).toHaveBeenCalledOnce()
  })
})
