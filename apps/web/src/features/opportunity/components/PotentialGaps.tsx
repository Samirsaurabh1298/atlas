import type { Gap, GapPriority } from "@atlas/shared"
import { Circle, TriangleAlert } from "lucide-react"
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

const MARKER_STYLES: Record<GapPriority, string> = {
  critical: "text-red-300 dark:text-red-700",
  important: "text-neutral-300 dark:text-neutral-600",
  "nice-to-have": "text-neutral-300 dark:text-neutral-600"
}

export function PotentialGaps({ gaps }: { gaps: Gap[] }) {
  const sortedGaps = [...gaps].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])

  return (
    <section aria-labelledby="gaps-heading" className="flex flex-col gap-4">
      <h2 id="gaps-heading" className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500">
          <TriangleAlert className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        </span>
        Potential Gaps
      </h2>
      {sortedGaps.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {sortedGaps.map((gap, index) => (
            <li
              key={gap.category}
              className={cn(
                "flex items-start gap-2.5 text-sm opacity-0 [animation-fill-mode:both]",
                gap.priority === "critical" && "-ml-px border-l-2 border-red-300 pl-3 dark:border-red-800"
              )}
              style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
            >
              <Circle className={cn("mt-0.5 h-4 w-4 shrink-0", MARKER_STYLES[gap.priority])} aria-hidden="true" />
              <span>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">{gap.category}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                      PRIORITY_STYLES[gap.priority]
                    )}
                  >
                    {PRIORITY_LABELS[gap.priority]}
                  </span>
                </span>
                <span className="block leading-relaxed text-neutral-500 dark:text-neutral-400">{gap.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-500">No significant gaps identified.</p>
      )}
    </section>
  )
}
