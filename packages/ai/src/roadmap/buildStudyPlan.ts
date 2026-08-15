import type { PreparationTask, StudyDay, StudyPlan } from "@atlas/shared"

const MAX_HOURS_PER_DAY = 3

// Fully deterministic day-by-day bin-packing of the existing (already-ordered, already-estimated)
// preparation roadmap — no AI involved, so identical input always produces an identical plan. Ends
// with a fixed mock-interview day.
export function buildStudyPlan(tasks: PreparationTask[]): StudyPlan {
  const sorted = [...tasks].sort((a, b) => a.order - b.order)
  const days: StudyDay[] = []
  let dayNumber = 1
  let dayHours = 0
  let dayFocuses: string[] = []

  function flushDay(): void {
    if (dayFocuses.length === 0) return
    days.push({ day: dayNumber, focus: dayFocuses.join("; "), hoursEstimate: dayHours, isMockInterview: false })
    dayNumber += 1
    dayHours = 0
    dayFocuses = []
  }

  for (const task of sorted) {
    if (dayHours > 0 && dayHours + task.hoursEstimate > MAX_HOURS_PER_DAY) {
      flushDay()
    }
    dayFocuses.push(task.action)
    dayHours += task.hoursEstimate
  }
  flushDay()

  days.push({ day: dayNumber, focus: "Mock interview practice", hoursEstimate: 1, isMockInterview: true })

  return { days }
}
