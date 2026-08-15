import type { Gap, InterviewTopicPrediction, PreparationChecklistItem } from "@atlas/shared"

const MAX_GAP_ITEMS = 3
const MAX_TOPIC_ITEMS = 2

// Fully deterministic template composition — every line traces to a gap or topic the user already
// sees elsewhere on the report, plus two fixed, always-true prep tasks.
export function buildPreparationChecklist(
  companyName: string,
  gaps: Gap[],
  interviewTopics: InterviewTopicPrediction[]
): PreparationChecklistItem[] {
  const gapItems: PreparationChecklistItem[] = gaps
    .filter((gap) => gap.priority !== "nice-to-have")
    .slice(0, MAX_GAP_ITEMS)
    .map((gap) => ({ label: `Review ${gap.category}`, category: "Skill Gaps" }))

  const topicItems: PreparationChecklistItem[] = [...interviewTopics]
    .sort((a, b) => b.likelihood - a.likelihood)
    .slice(0, MAX_TOPIC_ITEMS)
    .map((topic) => ({ label: `Practice ${topic.topic}`, category: "Interview Topics" }))

  return [
    ...gapItems,
    ...topicItems,
    { label: "Prepare 2-3 STAR stories from your recent projects", category: "Behavioral Prep" },
    { label: `Research ${companyName}`, category: "Company Research" }
  ]
}
