"use client"

import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { Spinner } from "@atlas/ui"

const LOADING_STAGES = [
  "Analyzing Resume…",
  "Understanding Job Requirements…",
  "Researching Company…",
  "Preparing Recommendation…"
]

const STAGE_INTERVAL_MS = 700

export default function AnalysisLoading() {
  const [stageIndex, setStageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      flushSync(() => {
        setStageIndex((current) => Math.min(current + 1, LOADING_STAGES.length - 1))
      })
    }, STAGE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <Spinner className="h-6 w-6" />
      <p className="text-base text-neutral-600 dark:text-neutral-400">{LOADING_STAGES[stageIndex]}</p>
    </main>
  )
}
