import type { Gap, GapPriority } from "@atlas/shared"
import { Circle, ShieldCheck, TriangleAlert, Zap } from "lucide-react"
import { cn } from "@atlas/ui"

const PRIORITY_ORDER: Record<GapPriority, number> = { critical: 0, important: 1, "nice-to-have": 2 }

const PRIORITY_LABELS: Record<GapPriority, string> = {
  critical: "Critical",
  important: "Important",
  "nice-to-have": "Nice to Have"
}

const PRIORITY_STYLES: Record<GapPriority, string> = {
  critical: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  important: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "nice-to-have": "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
}

interface StrengthsAndGapsProps {
  strengths: string[]
  gaps: Gap[]
}

export function StrengthsAndGaps({ strengths, gaps }: StrengthsAndGapsProps) {
  const sortedGaps = [...gaps].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <section aria-labelledby="strengths-heading" className="flex flex-col gap-3">
        <h2 id="strengths-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
            <Zap className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
          </span>
          Key Strengths
        </h2>
        {strengths.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {strengths.map((strength) => (
              <li key={strength} className="flex items-start gap-2 text-sm text-indigo-700 dark:text-indigo-300">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-600">
                  <ShieldCheck className="h-2.5 w-2.5 text-white" aria-hidden="true" />
                </span>
                {strength}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-400">No strong matches identified for this specific role.</p>
        )}
      </section>

      <section aria-labelledby="gaps-heading" className="flex flex-col gap-3">
        <h2 id="gaps-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500">
            <TriangleAlert className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          </span>
          Potential Gaps
        </h2>
        {sortedGaps.length > 0 ? (
          <ul className="flex flex-col gap-2.5">
            {sortedGaps.map((gap) => (
              <li key={gap.category} className="flex items-start gap-2 text-sm">
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
                <span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-neutral-900 dark:text-neutral-50">{gap.category}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                        PRIORITY_STYLES[gap.priority]
                      )}
                    >
                      {PRIORITY_LABELS[gap.priority]}
                    </span>
                  </span>
                  <span className="block text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium">Reason:</span> {gap.detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-400">No significant gaps identified.</p>
        )}
      </section>
    </div>
  )
}
