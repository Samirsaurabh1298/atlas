import type { PreparationRoadmap } from "@atlas/shared"

export interface RawPreparationTask {
  action: string
  hoursEstimate: number
}

// Purely mechanical: assigns sequential order in the given order (never re-sorted) and sums the
// total estimate. All judgment about what the tasks are lives upstream in the AI's response.
export function buildPreparationRoadmap(rawTasks: RawPreparationTask[]): PreparationRoadmap {
  const tasks = rawTasks.map((task, index) => ({
    order: index + 1,
    action: task.action,
    hoursEstimate: task.hoursEstimate
  }))

  return {
    tasks,
    totalHoursEstimate: tasks.reduce((sum, task) => sum + task.hoursEstimate, 0)
  }
}
