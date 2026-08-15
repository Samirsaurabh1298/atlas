import type { ConfidenceValue, ReadinessSummary } from "@atlas/shared"
import { ArrowRight, Clock, TrendingUp } from "lucide-react"
import { cn } from "@atlas/ui"

// Same qualitative-band vocabulary and styling as ConfidenceBadge/FitBadge — never a raw number.
const READINESS_LABELS: Record<ConfidenceValue, string> = {
  high: "Strong",
  medium: "Building",
  low: "Early Stage"
}

const READINESS_TEXT_STYLES: Record<ConfidenceValue, string> = {
  high: "text-green-700 dark:text-green-400",
  medium: "text-amber-700 dark:text-amber-400",
  low: "text-neutral-500 dark:text-neutral-400"
}

interface ReadinessSummaryViewProps {
  readiness: ReadinessSummary
  totalHoursEstimate: number
  importantGapCount: number
}

// This is the "can I become ready?" answer, not just another card — the band transition is the
// visual headline here (bigger than the confidence/fit pills elsewhere), with the gap count and
// prep time as one concrete stat line backing it up, then one sentence of explanation (the real,
// calculated explanation from the readiness engine — never a fixed, generic sentence).
export function ReadinessSummaryView({ readiness, totalHoursEstimate, importantGapCount }: ReadinessSummaryViewProps) {
  return (
    <section aria-labelledby="readiness-summary-heading" className="flex flex-col gap-3">
      <h2 id="readiness-summary-heading" className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
          <TrendingUp className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        </span>
        Your Readiness
      </h2>
      <div className="flex items-center gap-3">
        <span className={cn("text-2xl font-semibold tracking-tight", READINESS_TEXT_STYLES[readiness.currentReadiness])}>
          {READINESS_LABELS[readiness.currentReadiness]}
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
        <span className={cn("text-2xl font-semibold tracking-tight", READINESS_TEXT_STYLES[readiness.potentialReadiness])}>
          {READINESS_LABELS[readiness.potentialReadiness]}
        </span>
      </div>
      <p className="flex flex-wrap items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        <span>
          {importantGapCount} gap{importantGapCount === 1 ? "" : "s"} to close
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />~{totalHoursEstimate} hour{totalHoursEstimate === 1 ? "" : "s"} preparation
        </span>
      </p>
      <p className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">{readiness.explanation}</p>
    </section>
  )
}
