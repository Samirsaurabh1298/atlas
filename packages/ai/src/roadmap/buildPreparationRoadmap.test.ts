import { describe, expect, it } from "vitest"
import { buildPreparationRoadmap } from "./buildPreparationRoadmap"

describe("buildPreparationRoadmap", () => {
  it("assigns sequential 1-based order in the given order, never re-sorted", () => {
    const result = buildPreparationRoadmap([
      { action: "Review GraphQL", hoursEstimate: 2 },
      { action: "Prepare WebSocket architecture discussion", hoursEstimate: 1 },
      { action: "Revise Core Web Vitals improvements", hoursEstimate: 3 }
    ])

    expect(result.tasks.map((t) => t.order)).toEqual([1, 2, 3])
    expect(result.tasks.map((t) => t.action)).toEqual([
      "Review GraphQL",
      "Prepare WebSocket architecture discussion",
      "Revise Core Web Vitals improvements"
    ])
  })

  it("sums hoursEstimate across all tasks into totalHoursEstimate", () => {
    const result = buildPreparationRoadmap([
      { action: "Review GraphQL", hoursEstimate: 2 },
      { action: "Prepare WebSocket architecture discussion", hoursEstimate: 1.5 },
      { action: "Revise Core Web Vitals improvements", hoursEstimate: 2.5 }
    ])

    expect(result.totalHoursEstimate).toBe(6)
  })

  it("handles the minimum boundary of 2 tasks", () => {
    const result = buildPreparationRoadmap([
      { action: "Review GraphQL", hoursEstimate: 2 },
      { action: "Revise Core Web Vitals improvements", hoursEstimate: 3 }
    ])

    expect(result.tasks).toHaveLength(2)
    expect(result.totalHoursEstimate).toBe(5)
  })

  it("handles the maximum boundary of 5 tasks", () => {
    const rawTasks = Array.from({ length: 5 }, (_, i) => ({ action: `Task ${i + 1}`, hoursEstimate: 1 }))
    const result = buildPreparationRoadmap(rawTasks)

    expect(result.tasks).toHaveLength(5)
    expect(result.tasks.map((t) => t.order)).toEqual([1, 2, 3, 4, 5])
    expect(result.totalHoursEstimate).toBe(5)
  })
})
