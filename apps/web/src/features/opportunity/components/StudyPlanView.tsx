import type { StudyPlan } from "@atlas/shared"
import { Mic } from "lucide-react"
import { cn } from "@atlas/ui"

export function StudyPlanView({ studyPlan }: { studyPlan: StudyPlan }) {
  return (
    <ol className="flex flex-col gap-3">
      {studyPlan.days.map((day, index) => (
        <li
          key={day.day}
          className={cn(
            "flex items-start gap-3 rounded-xl border border-neutral-100 p-3 text-sm opacity-0 [animation-fill-mode:both] dark:border-neutral-800/60",
            day.isMockInterview && "border-indigo-100 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/30"
          )}
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
        >
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              day.isMockInterview ? "bg-indigo-600 text-white" : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            )}
            aria-hidden="true"
          >
            {day.isMockInterview ? <Mic className="h-3.5 w-3.5" aria-hidden="true" /> : `D${day.day}`}
          </span>
          <span className="flex flex-1 flex-col">
            <span className="font-semibold text-neutral-900 dark:text-neutral-50">{day.focus}</span>
            <span className="text-neutral-500 dark:text-neutral-400">
              {day.hoursEstimate} hour{day.hoursEstimate === 1 ? "" : "s"}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
