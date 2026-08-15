"use client"

import type { ComponentType, ReactNode } from "react"
import { Minus, Plus } from "lucide-react"
import { Accordion, cn } from "@atlas/ui"
import { CARD } from "./OpportunityAnalysisView"

interface AnalysisAccordionProps {
  title: string
  summary?: string
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  badge?: string
  defaultOpen?: boolean
  children: ReactNode
}

// The page-specific accordion header (icon-in-circle + title + badge + collapsed-state summary +
// +/- indicator) built on top of the headless `Accordion` primitive from @atlas/ui. Every "Prepare"
// section on the report uses this, so the toggle mechanics, keyboard behavior, and card chrome
// never get duplicated per-section — only `title`/`summary`/`icon`/`badge`/`children` differ.
export function AnalysisAccordion({ title, summary, icon: Icon, badge, defaultOpen = false, children }: AnalysisAccordionProps) {
  return (
    <Accordion
      className={CARD}
      defaultOpen={defaultOpen}
      headingLevel={2}
      ariaLabel={title}
      contentClassName="pt-5"
      header={({ open }) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
              <Icon className="h-3.5 w-3.5 text-white" aria-hidden={true} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-2 text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                {title}
                {badge && (
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {badge}
                  </span>
                )}
              </span>
              {!open && summary && <span className="truncate text-sm text-neutral-500 dark:text-neutral-400">{summary}</span>}
            </span>
          </div>
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors duration-200",
              open && "text-indigo-600"
            )}
            aria-hidden="true"
          >
            {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </span>
        </div>
      )}
    >
      {children}
    </Accordion>
  )
}
