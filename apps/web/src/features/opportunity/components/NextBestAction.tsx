"use client"

import { useRouter } from "next/navigation"
import { ArrowRight, Clock, ListTodo } from "lucide-react"
import { Button } from "@atlas/ui"

interface NextBestActionProps {
  actions: string[]
  totalHoursEstimate: number
  readinessExplanation: string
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

export function NextBestAction({ actions, totalHoursEstimate, readinessExplanation }: NextBestActionProps) {
  const router = useRouter()

  function scrollToPreparationPlan() {
    document.getElementById("prepare-section")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <section
      aria-labelledby="next-best-action-heading"
      className="flex flex-col gap-5 rounded-2xl bg-neutral-900 p-7 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-8px_rgba(0,0,0,0.45)] dark:bg-black sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-3 sm:max-w-md">
        <h2 id="next-best-action-heading" className="flex items-center gap-2.5 text-base font-semibold text-white">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white">
            <ListTodo className="h-3.5 w-3.5 text-neutral-900" aria-hidden="true" />
          </span>
          Next Best Action
        </h2>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-medium text-neutral-300">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Estimated preparation: {totalHoursEstimate} hour{totalHoursEstimate === 1 ? "" : "s"}
        </span>
        <p className="text-sm leading-relaxed text-neutral-400">{readinessExplanation}</p>
        <p className="text-sm font-medium text-neutral-400">Before applying:</p>
        <ol className="flex flex-col gap-2.5">
          {actions.map((action, index) => (
            <li
              key={action}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-neutral-300 opacity-0 [animation-fill-mode:both]"
              style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
            >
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
        <div className="mt-2 flex flex-col items-start gap-3">
          <Button
            type="button"
            onClick={scrollToPreparationPlan}
            className="shadow-[0_0_0_1px_rgba(99,102,241,0.4),0_8px_24px_-6px_rgba(99,102,241,0.55)] transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(99,102,241,0.5),0_12px_32px_-6px_rgba(99,102,241,0.65)] sm:w-auto"
          >
            Start Preparation Plan
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-sm font-medium text-neutral-400 underline-offset-4 transition-colors duration-200 hover:text-white hover:underline"
          >
            Analyze Another Opportunity
          </button>
        </div>
      </div>

      <DecorativeIllustration />
    </section>
  )
}
