import type { PreparationChecklistItem } from "@atlas/shared"
import { Square } from "lucide-react"

export function PreparationChecklistView({ preparationChecklist }: { preparationChecklist: PreparationChecklistItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {preparationChecklist.map((item, index) => (
        <li
          key={`${item.category}-${item.label}`}
          className="flex items-start gap-2.5 text-sm opacity-0 [animation-fill-mode:both]"
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
        >
          <Square className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
          <span>
            <span className="text-neutral-900 dark:text-neutral-50">{item.label}</span>
            <span className="block text-xs uppercase tracking-wide text-neutral-400">{item.category}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
