import type { OpportunityComparisonInput } from "@atlas/shared"
import { debugLog } from "../debug/debugLog"
import { buildResumeContextSection } from "./sections/buildResumeContextSection"
import { buildJobContextSection } from "./sections/buildJobContextSection"
import { PERSPECTIVE_SYSTEM_PROMPT } from "./sections/perspectiveSystemPrompt"
import { PERSPECTIVE_INSTRUCTIONS } from "./sections/perspectiveInstructions"
import { PERSPECTIVE_JSON_SCHEMA_SECTION } from "./sections/perspectiveJsonSchemaSection"

export function buildPerspectivePrompt({ candidateProfile, job, company }: OpportunityComparisonInput) {
  const resumeSection = buildResumeContextSection(candidateProfile)
  const jobSection = buildJobContextSection(job, company)

  const systemMessage = [PERSPECTIVE_SYSTEM_PROMPT, PERSPECTIVE_INSTRUCTIONS, PERSPECTIVE_JSON_SCHEMA_SECTION].join(
    "\n\n"
  )

  const userMessage = [
    `${resumeSection.heading}\n${JSON.stringify(resumeSection.data)}`,
    `${jobSection.heading}\n${JSON.stringify(jobSection.data)}`
  ].join("\n\n")

  const messages = [
    { role: "system" as const, content: systemMessage },
    { role: "user" as const, content: userMessage }
  ]

  debugLog("Perspective Content Input", messages)

  return { messages }
}
