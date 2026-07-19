"use client"

import { useEffect, useState } from "react"
import { BarChart3, Briefcase, Check, Clock, FileText, User, Zap } from "lucide-react"

const LOADING_STAGES = [
  { title: "Reading your resume", subtitle: "Extracting your experience and skills" },
  { title: "Extracting job requirements", subtitle: "Understanding role and key expectations" },
  { title: "Comparing your experience", subtitle: "Matching your profile with this role" },
  { title: "Generating recommendation", subtitle: "Preparing insights and next best action" }
]

const STAGE_INTERVAL_MS = 1000
const RING_RADIUS = 90
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

type StageStatus = "done" | "current" | "pending"

function RadialProgress({ fraction }: { fraction: number }) {
  return (
    <div className="relative flex h-64 w-64 shrink-0 items-center justify-center" aria-hidden="true">
      <div className="absolute h-48 w-48 rounded-full bg-indigo-100/60 blur-2xl dark:bg-indigo-500/10" />

      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        <circle
          cx="100"
          cy="100"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="3"
          className="stroke-neutral-200 dark:stroke-neutral-800"
        />
        <circle
          cx="100"
          cy="100"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-indigo-600 transition-[stroke-dashoffset] duration-500 ease-out"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - fraction)}
        />
        <line
          x1="100"
          y1="100"
          x2="30"
          y2="30"
          strokeDasharray="4 5"
          strokeWidth="1.5"
          className="stroke-neutral-300 dark:stroke-neutral-700"
        />
        <line
          x1="100"
          y1="100"
          x2="170"
          y2="30"
          strokeDasharray="4 5"
          strokeWidth="1.5"
          className="stroke-neutral-300 dark:stroke-neutral-700"
        />
        <line
          x1="100"
          y1="100"
          x2="30"
          y2="170"
          strokeDasharray="4 5"
          strokeWidth="1.5"
          className="stroke-neutral-300 dark:stroke-neutral-700"
        />
        <line
          x1="100"
          y1="100"
          x2="170"
          y2="170"
          strokeDasharray="4 5"
          strokeWidth="1.5"
          className="stroke-neutral-300 dark:stroke-neutral-700"
        />
      </svg>

      <span className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm dark:bg-neutral-900">
        <Zap className="h-7 w-7 text-indigo-600" />
      </span>

      {[
        { Icon: FileText, position: "left-0 top-0 -translate-x-1/2 -translate-y-1/2" },
        { Icon: Briefcase, position: "right-0 top-0 translate-x-1/2 -translate-y-1/2" },
        { Icon: User, position: "left-0 bottom-0 -translate-x-1/2 translate-y-1/2" },
        { Icon: BarChart3, position: "right-0 bottom-0 translate-x-1/2 translate-y-1/2" }
      ].map(({ Icon, position }, index) => (
        <span
          key={index}
          className={`absolute flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm dark:bg-neutral-900 ${position}`}
        >
          <Icon className="h-4 w-4 text-neutral-500" />
        </span>
      ))}
    </div>
  )
}

function StageMarker({ status }: { status: StageStatus }) {
  if (status === "done") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600">
        <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
      </span>
    )
  }
  if (status === "current") {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-indigo-600">
        <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
      </span>
    )
  }
  return <span className="h-6 w-6 shrink-0 rounded-full bg-neutral-300 dark:bg-neutral-700" aria-hidden="true" />
}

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
      className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-8 px-4 py-12 text-center sm:py-16"
    >
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Evaluating your profile</h1>
        <p className="max-w-md text-base text-neutral-500">
          We&apos;re comparing your resume against the job requirements to determine whether this opportunity is
          worth your time.
        </p>
      </div>

      <RadialProgress fraction={(stageIndex + 1) / LOADING_STAGES.length} />

      <ol className="flex w-full max-w-xs flex-col text-left">
        {LOADING_STAGES.map((stage, index) => {
          const status: StageStatus = index < stageIndex ? "done" : index === stageIndex ? "current" : "pending"
          const isLast = index === LOADING_STAGES.length - 1

          return (
            <li key={stage.title} data-status={status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <StageMarker status={status} />
                {!isLast && <div className="my-1 w-px flex-1 bg-neutral-200 dark:bg-neutral-800" />}
              </div>
              <div className="pb-8">
                <p
                  className={
                    status === "current"
                      ? "font-semibold text-indigo-600 dark:text-indigo-400"
                      : status === "pending"
                        ? "font-semibold text-neutral-400"
                        : "font-semibold text-neutral-900 dark:text-neutral-50"
                  }
                >
                  {stage.title}
                </p>
                {status !== "pending" && (
                  <span className="sr-only">{status === "done" ? "(completed)" : "(in progress)"}</span>
                )}
                <p className={status === "current" ? "text-sm text-indigo-500" : "text-sm text-neutral-400"}>
                  {stage.subtitle}
                </p>
              </div>
            </li>
          )
        })}
      </ol>

      <p className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        This usually takes less than 10 seconds.
      </p>
    </main>
  )
}
