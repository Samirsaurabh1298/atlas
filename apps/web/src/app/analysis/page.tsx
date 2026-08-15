"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ANALYSIS_STAGE_KEYS, type AnalysisStreamEvent, type OpportunityAnalysis } from "@atlas/shared"
import { Button } from "@atlas/ui"
import { AnalysisProgress } from "@/features/opportunity/components/AnalysisProgress"
import { AnalysisErrorState } from "@/features/opportunity/components/AnalysisErrorState"
import { OpportunityAnalysisView } from "@/features/opportunity/components/OpportunityAnalysisView"
import { getPendingAnalysisRequest } from "@/features/opportunity/lib/pendingAnalysisRequest"

type ViewState =
  | { status: "no-pending-request" }
  | { status: "loading"; stageIndex: number }
  | { status: "success"; analysis: OpportunityAnalysis }
  | { status: "error"; message: string }

export default function AnalysisPage() {
  const router = useRouter()
  const [state, setState] = useState<ViewState>(() =>
    getPendingAnalysisRequest() ? { status: "loading", stageIndex: 0 } : { status: "no-pending-request" }
  )
  const hasStartedRef = useRef(false)

  async function runAnalysis() {
    const pending = getPendingAnalysisRequest()
    if (!pending) {
      setState({ status: "no-pending-request" })
      return
    }

    setState({ status: "loading", stageIndex: 0 })

    const formData = new FormData()
    formData.append("jobUrl", pending.jobUrl)
    formData.append("resume", pending.file)

    try {
      const response = await fetch("/api/analyze", { method: "POST", body: formData })
      if (!response.body) {
        throw new Error("The server response had no body.")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.trim()) continue
          handleEvent(JSON.parse(line) as AnalysisStreamEvent)
        }
      }
    } catch {
      setState({ status: "error", message: "Something went wrong. Please try again." })
    }
  }

  function handleEvent(event: AnalysisStreamEvent) {
    if (event.type === "stage" && event.status === "current") {
      setState({ status: "loading", stageIndex: ANALYSIS_STAGE_KEYS.indexOf(event.stage) })
    } else if (event.type === "result") {
      setState({ status: "success", analysis: event.data })
    } else if (event.type === "error") {
      setState({ status: "error", message: event.message })
    }
  }

  useEffect(() => {
    if (hasStartedRef.current) return
    hasStartedRef.current = true
    void runAnalysis()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (state.status === "no-pending-request") {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-12 text-center sm:py-16">
        <h1 className="text-2xl font-semibold tracking-tight">Start a new analysis</h1>
        <p className="max-w-md text-base text-neutral-500">
          We couldn&apos;t find your resume for this session. Head back to upload it again.
        </p>
        <Button type="button" onClick={() => router.push("/")} className="sm:w-auto">
          Back to Homepage
        </Button>
      </main>
    )
  }

  if (state.status === "loading") {
    return <AnalysisProgress stageIndex={state.stageIndex} />
  }

  if (state.status === "error") {
    return <AnalysisErrorState message={state.message} onRetry={runAnalysis} />
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 bg-[radial-gradient(ellipse_at_top,_#f5f0fa_0%,_#faf9fb_50%,_#ffffff_100%)] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 xl:px-12 dark:bg-none">
      <h1 className="sr-only">Opportunity Analysis</h1>
      <OpportunityAnalysisView analysis={state.analysis} />
    </main>
  )
}
