import type { Gap } from "@atlas/shared"
import { CircleCheckBig, Info, TriangleAlert, Zap } from "lucide-react"

interface StrengthsAndGapsProps {
  strengths: string[]
  gaps: Gap[]
}

export function StrengthsAndGaps({ strengths, gaps }: StrengthsAndGapsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <section aria-labelledby="strengths-heading" className="flex flex-col gap-3">
        <h2 id="strengths-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <Zap className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          Key Strengths
        </h2>
        {strengths.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {strengths.map((strength) => (
              <li key={strength} className="flex items-start gap-2 text-sm text-indigo-700 dark:text-indigo-300">
                <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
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
          <TriangleAlert className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          Potential Gaps
        </h2>
        {gaps.length > 0 ? (
          <ul className="flex flex-col gap-2.5">
            {gaps.map((gap) => (
              <li key={gap.category} className="flex items-start gap-2 text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-50">{gap.category}</span>
                  <span className="block text-neutral-500 dark:text-neutral-400">{gap.detail}</span>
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
