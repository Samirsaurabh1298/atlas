"use client"

import { useRouter } from "next/navigation"
import { ArrowRight, Clock, ListTodo } from "lucide-react"
import { Button } from "@atlas/ui"

interface NextBestActionProps {
  actions: string[]
  totalHoursEstimate: number
}

function DecorativeIllustration() {
  return (
    <svg
      width="140"
      height="140"
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
      className="hidden shrink-0 opacity-90 sm:block"
    >
      <g transform="rotate(-8 70 70)">
        <rect x="30" y="20" width="80" height="100" rx="12" fill="#312e81" opacity="0.6" />
        <rect x="45" y="45" width="50" height="6" rx="3" fill="#818cf8" opacity="0.8" />
        <rect x="45" y="60" width="40" height="6" rx="3" fill="#818cf8" opacity="0.6" />
        <rect x="45" y="75" width="45" height="6" rx="3" fill="#818cf8" opacity="0.4" />
      </g>
      <circle cx="105" cy="100" r="22" fill="#6366f1" />
      <path d="M96 100 L102 106 L114 92" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="30" cy="30" r="3" fill="#ec4899" />
      <circle cx="115" cy="25" r="2" fill="#a5b4fc" />
    </svg>
  )
}

export function NextBestAction({ actions, totalHoursEstimate }: NextBestActionProps) {
  const router = useRouter()

  return (
    <section
      aria-labelledby="next-best-action-heading"
      className="flex flex-col gap-4 rounded-xl bg-neutral-900 p-6 dark:bg-black sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-2 sm:max-w-md">
        <h2 id="next-best-action-heading" className="flex items-center gap-2 text-base font-semibold text-white">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
            <ListTodo className="h-3.5 w-3.5 text-neutral-900" aria-hidden="true" />
          </span>
          Next Best Action
        </h2>
        <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-400">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Estimated preparation: {totalHoursEstimate} hour{totalHoursEstimate === 1 ? "" : "s"}
        </p>
        <p className="text-sm font-medium text-neutral-400">Before applying:</p>
        <ol className="flex flex-col gap-2">
          {actions.map((action, index) => (
            <li key={action} className="flex items-start gap-2.5 text-sm text-neutral-300">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              {action}
            </li>
          ))}
        </ol>
        <Button type="button" onClick={() => router.push("/")} className="mt-2 sm:w-auto">
          Analyze Another Opportunity
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <DecorativeIllustration />
    </section>
  )
}
