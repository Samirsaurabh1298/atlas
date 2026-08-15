import type { TransferableSkill } from "@atlas/shared"
import { ArrowRight } from "lucide-react"

// Only rendered when at least one rule fired for this job — there's no meaningful "no transferable
// skills" fallback to show here.
export function TransferableSkillsList({ transferableSkills }: { transferableSkills: TransferableSkill[] }) {
  if (transferableSkills.length === 0) {
    return null
  }

  return (
    <ul className="flex flex-col gap-4">
      {transferableSkills.map((item, index) => (
        <li
          key={item.from}
          className="flex flex-col gap-1.5 text-sm opacity-0 [animation-fill-mode:both]"
          style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
        >
          <span className="flex items-start gap-2.5 font-semibold text-neutral-900 dark:text-neutral-50">
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>
              {item.from} counts toward{" "}
              <span className="text-indigo-600 dark:text-indigo-400">{item.to}</span>
            </span>
          </span>
          <span className="pl-6 leading-relaxed text-neutral-500 dark:text-neutral-400">{item.rationale}</span>
        </li>
      ))}
    </ul>
  )
}
