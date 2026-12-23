// @vitest-environment jsdom

import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Project } from "../../types"

const store = vi.hoisted(() => {
  const listeners = new Set<() => void>()
  const state = { projects: [] as unknown[], updates: [] as Array<[string, Record<string, unknown>]> }
  return {
    state,
    listeners,
    reset(projects: unknown[]) {
      state.projects = projects
      state.updates = []
    },
    update(id: string, patch: Record<string, unknown>) {
      state.updates.push([id, patch])
      state.projects = state.projects.map(item => {
        const project = item as { id: string }
        return project.id === id ? { ...project, ...patch } : project
      })
      listeners.forEach(listener => listener())
    },
  }
})

vi.mock("../../context/useBrain", async () => {
  const ReactModule = await import("react")
  return {
    useBrain: () => {
      const projects = ReactModule.useSyncExternalStore(
        listener => { store.listeners.add(listener); return () => store.listeners.delete(listener) },
        () => store.state.projects,
      )
      return { brain: { projects, activeProjectId: "p1" }, updateProject: store.update }
    },
  }
})
vi.mock("../../services/asset-engine/ContentBuildRepository", () => ({ getContentBuild: () => null }))

import ProjectPlannerCalendar from "./ProjectPlannerCalendar"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const pad = (value: number) => String(value).padStart(2, "0")
const keyFor = (offset: number) => {
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const seed = (): Project[] => [
  {
    id: "p1", name: "One", videoTitle: "Alpha Video", status: "active", publishDate: keyFor(0),
    tasks: [
      { id: "t1", text: "Overdue edit", completed: false, dueDate: keyFor(-3) },
      { id: "t2", text: "Record", completed: false, dueDate: keyFor(0) },
    ],
  } as Project,
  { id: "p2", name: "Two", videoTitle: "Bravo Video", status: "active", publishDate: "", tasks: [] } as Project,
]

describe("ProjectPlannerCalendar behavior", () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(async () => {
    store.reset(seed())
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => root.render(<ProjectPlannerCalendar onOpenProject={() => undefined} />))
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  const selectedKey = () => container.querySelector<HTMLButtonElement>('[role="grid"] button[tabindex="0"]')?.dataset.dateKey
  const button = (name: RegExp | string) => [...container.querySelectorAll("button")].find(item =>
    typeof name === "string" ? item.textContent?.trim() === name || item.getAttribute("aria-label") === name : name.test(item.getAttribute("aria-label") || item.textContent || ""))

  it("renders a labelled 6x7 grid with today selected and focusable", () => {
    const grid = container.querySelector('[role="grid"]')
    expect(grid?.querySelectorAll('[role="row"]').length).toBe(6)
    expect(grid?.querySelectorAll('[role="gridcell"]').length).toBe(42)
    expect(grid?.querySelectorAll('button[tabindex="0"]').length).toBe(1)
    expect(selectedKey()).toBe(keyFor(0))
    const today = container.querySelector(`[data-date-key="${keyFor(0)}"]`)
    expect(today?.getAttribute("aria-current")).toBe("date")
    expect(today?.getAttribute("aria-label")).toMatch(/today, 1 scheduled project, 1 task/)
  })

  it("moves the roving focus with arrow and page keys", async () => {
    const today = container.querySelector<HTMLButtonElement>(`[data-date-key="${keyFor(0)}"]`)!
    await act(async () => { today.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })) })
    expect(selectedKey()).toBe(keyFor(1))
    expect(document.activeElement?.getAttribute("data-date-key")).toBe(keyFor(1))
    const next = container.querySelector<HTMLButtonElement>(`[data-date-key="${keyFor(1)}"]`)!
    await act(async () => { next.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })) })
    expect(selectedKey()).toBe(keyFor(-6))
  })

  it("flags overdue tasks and counts them in the footer", () => {
    expect(container.querySelector(".vt-project-planner-calendar__stats")?.textContent).toContain("1 overdue")
    const overdueDay = container.querySelector(`[data-date-key="${keyFor(-3)}"]`)
    // The overdue day may fall in the previous month's trailing row; it still renders when visible.
    if (overdueDay) expect(overdueDay.getAttribute("aria-label")).toContain("1 overdue")
  })

  it("toggles a task through the Projects owner", async () => {
    const checkbox = button("Mark complete: Record")!
    await act(async () => checkbox.click())
    const [id, patch] = store.state.updates.at(-1)!
    expect(id).toBe("p1")
    expect((patch.tasks as Array<{ id: string; completed: boolean }>).find(task => task.id === "t2")?.completed).toBe(true)
  })

  it("schedules an unscheduled project from the tray and supports undo", async () => {
    await act(async () => button(/^Schedule Bravo Video on/)!.click())
    expect(store.state.updates.at(-1)).toEqual(["p2", expect.objectContaining({ publishDate: keyFor(0) })])
    expect(container.querySelector('[role="status"]')?.textContent).toContain("Bravo Video scheduled for")
    await act(async () => button("Undo")!.click())
    expect(store.state.updates.at(-1)).toEqual(["p2", expect.objectContaining({ publishDate: "" })])
  })

  it("unschedules a project", async () => {
    await act(async () => button("Unschedule Alpha Video")!.click())
    expect(store.state.updates.at(-1)).toEqual(["p1", expect.objectContaining({ publishDate: "" })])
  })

  it("switches to the agenda view with an overdue group", async () => {
    await act(async () => button("Agenda")!.click())
    const agenda = container.querySelector(".vt-project-planner-calendar__agenda")
    expect(agenda?.textContent).toContain("Overdue · 1")
    expect(agenda?.textContent).toContain("Alpha Video")
  })
})
