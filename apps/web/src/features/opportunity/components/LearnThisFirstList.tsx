"use client"

import { useState } from "react"
import type { Gap, GapLearningResources, GapPriority, LearningResource } from "@atlas/shared"
import { ChevronDown } from "lucide-react"
import { Accordion, cn } from "@atlas/ui"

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

const TYPE_LABELS: Record<LearningResource["type"], string> = {
  documentation: "Documentation",
  video: "Video",
  article: "Article",
  practice_project: "Practice Project"
}

const TYPE_STYLES: Record<LearningResource["type"], string> = {
  documentation: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  video: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  article: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  practice_project: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
}

const INITIAL_VISIBLE_RESOURCES = 3

function ConceptBody({ gap, resources }: { gap: Gap; resources: LearningResource[] }) {
  const [showAllResources, setShowAllResources] = useState(false)
  const hasMoreResources = resources.length > INITIAL_VISIBLE_RESOURCES
  const visibleResources = showAllResources ? resources : resources.slice(0, INITIAL_VISIBLE_RESOURCES)
  // Every resource already carries its own estimatedTime, computed independently — using the
  // first one as a single representative figure rather than summing free-text ranges (which can't
  // be added reliably) or inventing a new aggregate the underlying data doesn't have.
  const primaryEstimatedTime = resources[0]?.estimatedTime

  return (
    <div className="flex flex-col gap-4 pl-9">
      <div className="flex flex-col gap-1">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Why this matters</h4>
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{gap.detail}</p>
      </div>

      {primaryEstimatedTime && (
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Estimated time</h4>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">{primaryEstimatedTime}</p>
        </div>
      )}

      {resources.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Recommended resources</h4>
          <ul className="flex flex-col gap-1.5">
            {visibleResources.map((resource) => (
              <li key={resource.type} className="flex items-center gap-2 text-sm">
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", TYPE_STYLES[resource.type])}>
                  {TYPE_LABELS[resource.type]}
                </span>
                <span className="truncate text-neutral-700 dark:text-neutral-300">{resource.title}</span>
              </li>
            ))}
          </ul>
          {hasMoreResources && (
            <button
              type="button"
              onClick={() => setShowAllResources((prev) => !prev)}
              className="w-fit text-sm font-medium text-indigo-600 transition-colors duration-200 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {showAllResources ? "Show fewer resources" : `View ${resources.length - INITIAL_VISIBLE_RESOURCES} more resources`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

interface LearnThisFirstListProps {
  gapLearningOrder: Gap[]
  learningResources: GapLearningResources[]
}

// Each gap becomes one independently-expandable concept — merging what used to be two separate,
// always-fully-rendered blocks (the ordered gap list, and a per-skill resource dump) into a single
// curated list where only one concept is open at a time. This is what keeps "Learn This First"
// scannable even though it's expanded by default.
export function LearnThisFirstList({ gapLearningOrder, learningResources }: LearnThisFirstListProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(gapLearningOrder[0]?.category ?? null)

  if (gapLearningOrder.length === 0) {
    return null
  }

  return (
    <ol className="flex flex-col gap-2">
      {gapLearningOrder.map((gap, index) => {
        const resources = learningResources.find((group) => group.skill === gap.category)?.resources ?? []
        const isOpen = expandedCategory === gap.category

        return (
          <li key={gap.category}>
            <Accordion
              headingLevel={3}
              ariaLabel={gap.category}
              open={isOpen}
              onOpenChange={(open) => setExpandedCategory(open ? gap.category : null)}
              className="rounded-xl border border-neutral-100 dark:border-neutral-800"
              headerClassName="p-3.5"
              contentClassName="px-3.5 pb-4 pt-1"
              header={({ open }) => (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                        {gap.category}
                        {gap.priority !== "nice-to-have" && (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                              PRIORITY_STYLES[gap.priority]
                            )}
                          >
                            {PRIORITY_LABELS[gap.priority]}
                          </span>
                        )}
                      </span>
                      {!open && <span className="text-sm text-neutral-500 dark:text-neutral-400">{gap.detail}</span>}
                    </div>
                  </div>
                  <ChevronDown
                    className={cn("mt-0.5 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200", open && "rotate-180")}
                    aria-hidden="true"
                  />
                </div>
              )}
            >
              <ConceptBody gap={gap} resources={resources} />
            </Accordion>
          </li>
        )
      })}
    </ol>
  )
}
