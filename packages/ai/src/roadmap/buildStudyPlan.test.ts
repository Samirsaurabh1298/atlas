import { describe, expect, it } from "vitest"
import type { PreparationTask } from "@atlas/shared"
import { buildStudyPlan } from "./buildStudyPlan"

function buildTask(overrides: Partial<PreparationTask> = {}): PreparationTask {
  return { order: 1, action: "Review GraphQL", hoursEstimate: 1, ...overrides }
}

describe("buildStudyPlan", () => {
  it("packs tasks under the 3-hour daily cap onto the same day", () => {
    const tasks = [buildTask({ order: 1, action: "A", hoursEstimate: 1 }), buildTask({ order: 2, action: "B", hoursEstimate: 1.5 })]

    const plan = buildStudyPlan(tasks)

    const studyDays = plan.days.filter((day) => !day.isMockInterview)
    expect(studyDays).toHaveLength(1)
    expect(studyDays[0]).toMatchObject({ day: 1, hoursEstimate: 2.5, focus: "A; B" })
  })

  it("starts a new day once adding a task would exceed the 3-hour cap", () => {
    const tasks = [buildTask({ order: 1, action: "A", hoursEstimate: 2 }), buildTask({ order: 2, action: "B", hoursEstimate: 2 })]

    const plan = buildStudyPlan(tasks)

    const studyDays = plan.days.filter((day) => !day.isMockInterview)
    expect(studyDays.map((d) => d.day)).toEqual([1, 2])
    expect(studyDays[0]?.focus).toBe("A")
    expect(studyDays[1]?.focus).toBe("B")
  })

  it("sorts tasks by their existing order before bin-packing", () => {
    const tasks = [buildTask({ order: 2, action: "Second" }), buildTask({ order: 1, action: "First" })]

    const plan = buildStudyPlan(tasks)

    expect(plan.days[0]?.focus).toBe("First; Second")
  })

  it("always appends a final mock-interview day", () => {
    const plan = buildStudyPlan([buildTask()])

    const lastDay = plan.days.at(-1)
    expect(lastDay?.isMockInterview).toBe(true)
    expect(lastDay?.focus).toBe("Mock interview practice")
  })

  it("appends only the mock-interview day when there are no tasks", () => {
    const plan = buildStudyPlan([])

    expect(plan.days).toEqual([{ day: 1, focus: "Mock interview practice", hoursEstimate: 1, isMockInterview: true }])
  })
})
