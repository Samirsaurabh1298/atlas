import type { ResumeOptimizationSuggestion } from "@atlas/shared"

const TYPE_LABELS: Record<ResumeOptimizationSuggestion["type"], string> = {
  highlight_experience: "Highlight Experience",
  reorder_project: "Reorder Project",
  emphasize_skill: "Emphasize Skill",
  add_keyword: "Add Keyword",
  surface_achievement: "Surface Achievement"
}

// Recommendations only — Atlas never rewrites the resume itself.
export function ResumeOptimizationList({ resumeOptimization }: { resumeOptimization: ResumeOptimizationSuggestion[] }) {
  if (resumeOptimization.length === 0) {
    return null
  }

  return (
    <ul className="flex flex-col gap-3">
      {resumeOptimization.map((suggestion, index) => (
        <li
          key={`${suggestion.type}-${suggestion.suggestion}`}
          className="flex flex-col gap-1 text-sm opacity-0 [animation-fill-mode:both]"
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
        >
          <span className="w-fit rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {TYPE_LABELS[suggestion.type]}
          </span>
          <span className="text-neutral-900 dark:text-neutral-50">{suggestion.suggestion}</span>
          <span className="text-neutral-500 dark:text-neutral-400">{suggestion.rationale}</span>
        </li>
      ))}
    </ul>
  )
}
