"use client"

import { useEffect, useState } from "react"
import { Circle, CircleCheckBig, LoaderCircle } from "lucide-react"

const LOADING_STAGES = [
  "Analyzing Resume",
  "Understanding Job Requirements",
  "Researching Company",
  "Preparing Recommendation"
]

const STAGE_INTERVAL_MS = 1000

type StageStatus = "done" | "current" | "pending"

export default function AnalysisLoading() {
  const [stageIndex, setStageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((current) => Math.min(current + 1, LOADING_STAGES.length - 1))
    }, STAGE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-12"
    >
      <ul className="flex flex-col gap-3">
        {LOADING_STAGES.map((stage, index) => {
          const status: StageStatus = index < stageIndex ? "done" : index === stageIndex ? "current" : "pending"

          return (
            <li key={stage} data-status={status} className="flex items-center gap-3 text-base">
              {status === "done" && (
                <CircleCheckBig className="h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
              )}
              {status === "current" && (
                <LoaderCircle className="h-5 w-5 shrink-0 animate-spin text-blue-600" aria-hidden="true" />
              )}
              {status === "pending" && <Circle className="h-5 w-5 shrink-0 text-neutral-300" aria-hidden="true" />}
              <span className={status === "pending" ? "text-neutral-400" : "text-neutral-900 dark:text-neutral-50"}>
                {stage}
              </span>
              {status !== "pending" && (
                <span className="sr-only">{status === "done" ? "(completed)" : "(in progress)"}</span>
              )}
            </li>
          )
        })}
      </ul>
    </main>
  )
}
