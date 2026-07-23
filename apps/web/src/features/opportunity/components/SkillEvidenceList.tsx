"use client"

import { useState } from "react"
import type { SkillEvidence } from "@atlas/shared"
import { ArrowRight, Atom, Box, Gauge, LayoutDashboard, ListChecks } from "lucide-react"
import { cn } from "@atlas/ui"

const TIER_LABELS: Record<SkillEvidence["tier"], string> = {
  strong: "Strong Match",
  partial: "Partial Match",
  weak: "Weak Match",
  missing: "Missing"
}

// Static design tokens keyed by match tier — the bar width and color are never computed per-skill,
// only ever looked up from the deterministic tier the matching engine already assigned.
const TIER_TEXT_STYLES: Record<SkillEvidence["tier"], string> = {
  strong: "text-green-700 dark:text-green-400",
  partial: "text-blue-600 dark:text-blue-400",
  weak: "text-orange-600 dark:text-orange-400",
  missing: "text-neutral-400"
}

const TIER_BAR_STYLES: Record<SkillEvidence["tier"], string> = {
  strong: "w-full bg-green-500",
  partial: "w-[65%] bg-blue-500",
  weak: "w-[30%] bg-orange-500",
  missing: "w-0 bg-neutral-300 dark:bg-neutral-600"
}

// A small, deliberately simple keyword-based icon picker — not a full brand-icon library, just
// enough visual variety to make the skill list scannable, matching the reference design.
function SkillIcon({ skill }: { skill: string }) {
  const normalized = skill.trim().toLowerCase()

  if (normalized === "javascript" || normalized === "js") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-[10px] font-bold text-neutral-900">
        JS
      </span>
    )
  }
  if (normalized === "typescript" || normalized === "ts") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-bold text-white">
        TS
      </span>
    )
  }
  if (normalized.includes("react")) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950">
        <Atom className="h-4 w-4 text-sky-500" aria-hidden="true" />
      </span>
    )
  }
  if (normalized.includes("performance")) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
        <Gauge className="h-4 w-4 text-neutral-500" aria-hidden="true" />
      </span>
    )
  }
  if (normalized.includes("architecture") || normalized.includes("state")) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
        <LayoutDashboard className="h-4 w-4 text-neutral-500" aria-hidden="true" />
      </span>
    )
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800">
      <Box className="h-4 w-4 text-neutral-500" aria-hidden="true" />
    </span>
  )
}

const INITIAL_VISIBLE_COUNT = 8

export function SkillEvidenceList({ skillEvidence }: { skillEvidence: SkillEvidence[] }) {
  const [expanded, setExpanded] = useState(false)

  const hasMore = skillEvidence.length > INITIAL_VISIBLE_COUNT
  const visibleSkills = expanded ? skillEvidence : skillEvidence.slice(0, INITIAL_VISIBLE_COUNT)

  return (
    <section aria-labelledby="skill-evidence-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="skill-evidence-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
            <ListChecks className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          </span>
          How We Compared Your Skills
        </h2>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            {expanded ? "Show fewer skills" : `View all skills (${skillEvidence.length})`}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      {skillEvidence.length > 0 ? (
        <ul className="flex flex-col gap-3 text-sm">
          {visibleSkills.map((item) => (
            <li
              key={item.skill}
              className="flex items-center gap-3 border-b border-neutral-100 pb-3 last:border-0 last:pb-0 dark:border-neutral-800"
            >
              <SkillIcon skill={item.skill} />
              <div className="min-w-0 flex-1">
                <span className="block font-semibold text-neutral-900 dark:text-neutral-50">{item.skill}</span>
                <span className="block truncate text-neutral-500 dark:text-neutral-400">
                  {item.evidence ? `Your resume: ${item.evidence}` : "Not found in your resume."}
                </span>
              </div>
              <div className="flex w-28 shrink-0 flex-col items-end gap-1 sm:w-32">
                <span className={cn("text-xs font-medium", TIER_TEXT_STYLES[item.tier])}>{TIER_LABELS[item.tier]}</span>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <span className={cn("block h-full rounded-full", TIER_BAR_STYLES[item.tier])} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-400">No required skills were listed for this role.</p>
      )}
    </section>
  )
}
