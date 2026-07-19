"use client"

import { useEffect, useState } from "react"
import { AnalysisProgress } from "@/features/opportunity/components/AnalysisProgress"
import { ORDERED_ANALYSIS_STAGES } from "@/features/opportunity/lib/analysisStages"

const STAGE_INTERVAL_MS = 1000

export default function AnalysisLoading() {
  const [stageIndex, setStageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((current) => Math.min(current + 1, ORDERED_ANALYSIS_STAGES.length - 1))
    }, STAGE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  return <AnalysisProgress stageIndex={stageIndex} />
}
