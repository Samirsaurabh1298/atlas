import type { Gap, InterviewTopicPrediction } from "@atlas/shared"
import { textOverlaps } from "../verification/textOverlap"

const PRIORITY_ORDER: Record<Gap["priority"], number> = { critical: 0, important: 1, "nice-to-have": 2 }

function interviewLikelihood(gap: Gap, interviewTopics: InterviewTopicPrediction[]): number {
  const topic = interviewTopics.find((t) => textOverlaps(t.topic, gap.category))
  return topic?.likelihood ?? 0
}

// "Learn these first" — the same priority ranking already shown in Strengths & Gaps, tie-broken by
// how likely the gap is to actually come up in interviews (already computed, never re-guessed).
export function orderGapsByLearningPriority(gaps: Gap[], interviewTopics: InterviewTopicPrediction[]): Gap[] {
  return [...gaps].sort((a, b) => {
    const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    if (priorityDiff !== 0) return priorityDiff
    return interviewLikelihood(b, interviewTopics) - interviewLikelihood(a, interviewTopics)
  })
}
