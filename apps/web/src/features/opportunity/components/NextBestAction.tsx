"use client"

import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { Button } from "@atlas/ui"

export function NextBestAction({ actions }: { actions: string[] }) {
  const router = useRouter()

  return (
    <section
      aria-labelledby="next-best-action-heading"
      className="flex flex-col gap-4 rounded-xl bg-neutral-900 p-6 dark:bg-black"
    >
      <div className="flex flex-col gap-2">
        <h2 id="next-best-action-heading" className="text-base font-semibold text-white">
          Next Best Action
        </h2>
        <p className="text-sm font-medium text-neutral-400">Before applying:</p>
        <ul className="flex flex-col gap-1.5">
          {actions.map((action) => (
            <li key={action} className="flex items-start gap-2 text-sm text-neutral-300">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-neutral-500" aria-hidden="true" />
              {action}
            </li>
          ))}
        </ul>
      </div>
      <Button type="button" onClick={() => router.push("/")} className="sm:w-auto">
        Analyze Another Opportunity
        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
      </Button>
    </section>
  )
}
