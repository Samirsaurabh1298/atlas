import type { TransferableSkill } from "@atlas/shared"
import { ArrowRight, Sparkle } from "lucide-react"

// Only rendered when at least one rule fired for this job — unlike the other analysis sections,
// there's no meaningful "no transferable skills" fallback to show here.
export function TransferableSkillsList({ transferableSkills }: { transferableSkills: TransferableSkill[] }) {
  if (transferableSkills.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="transferable-skills-heading" className="flex flex-col gap-3">
      <h2 id="transferable-skills-heading" className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
          <Sparkle className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
        </span>
        Transferable Skills
      </h2>
      <ul className="flex flex-col gap-3">
        {transferableSkills.map((item) => (
          <li key={item.from} className="flex flex-col gap-1 text-sm">
            <span className="flex items-start gap-2 font-semibold text-neutral-900 dark:text-neutral-50">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
              <span>
                {item.from} counts toward{" "}
                <span className="text-indigo-600 dark:text-indigo-400">{item.to}</span>
              </span>
            </span>
            <span className="pl-6 text-neutral-500 dark:text-neutral-400">{item.rationale}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
