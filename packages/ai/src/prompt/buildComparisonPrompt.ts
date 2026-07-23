import type { OpportunityComparisonInput } from "@atlas/shared"
import { debugLog } from "../debug/debugLog"
import { matchSkills } from "../matching/matchSkills"
import { SYSTEM_PROMPT } from "./sections/systemPrompt"
import { buildResumeContextSection } from "./sections/buildResumeContextSection"
import { buildJobContextSection } from "./sections/buildJobContextSection"
import { buildSkillComparisonSection } from "./sections/buildSkillComparisonSection"
import { RECOMMENDATION_INSTRUCTIONS } from "./sections/recommendationInstructions"
import { JSON_SCHEMA_SECTION } from "./sections/jsonSchemaSection"

export function buildComparisonPrompt({ candidateProfile, job, company }: OpportunityComparisonInput) {
  const skillComparisons = matchSkills(candidateProfile, job)

  const resumeSection = buildResumeContextSection(candidateProfile)
  const jobSection = buildJobContextSection(job, company)
  const skillSection = buildSkillComparisonSection(skillComparisons)

  const systemMessage = [SYSTEM_PROMPT, RECOMMENDATION_INSTRUCTIONS, JSON_SCHEMA_SECTION].join("\n\n")

  const userMessage = [
    `${resumeSection.heading}\n${JSON.stringify(resumeSection.data)}`,
    `${jobSection.heading}\n${JSON.stringify(jobSection.data)}`,
    `${skillSection.heading}\n${JSON.stringify(skillSection.data)}`
  ].join("\n\n")

  const messages = [
    { role: "system" as const, content: systemMessage },
    { role: "user" as const, content: userMessage }
  ]

  debugLog("Final Recommendation Input", messages)

  return { messages, requiredComparisons: skillComparisons }
}
