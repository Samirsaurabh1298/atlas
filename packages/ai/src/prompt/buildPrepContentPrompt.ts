import type { OpportunityComparisonInput } from "@atlas/shared"
import { debugLog } from "../debug/debugLog"
import { buildResumeContextSection } from "./sections/buildResumeContextSection"
import { buildJobContextSection } from "./sections/buildJobContextSection"
import { buildSkillsNeedingResourcesSection } from "./sections/buildSkillsNeedingResourcesSection"
import { PREP_CONTENT_SYSTEM_PROMPT } from "./sections/prepContentSystemPrompt"
import { PREP_CONTENT_INSTRUCTIONS } from "./sections/prepContentInstructions"
import { PREP_CONTENT_JSON_SCHEMA_SECTION } from "./sections/prepContentJsonSchemaSection"

export function buildPrepContentPrompt(
  { candidateProfile, job, company }: OpportunityComparisonInput,
  skillsNeedingResources: string[]
) {
  const resumeSection = buildResumeContextSection(candidateProfile)
  const jobSection = buildJobContextSection(job, company)
  const resourcesSection = buildSkillsNeedingResourcesSection(skillsNeedingResources)

  const systemMessage = [PREP_CONTENT_SYSTEM_PROMPT, PREP_CONTENT_INSTRUCTIONS, PREP_CONTENT_JSON_SCHEMA_SECTION].join(
    "\n\n"
  )

  const userMessage = [
    `${resumeSection.heading}\n${JSON.stringify(resumeSection.data)}`,
    `${jobSection.heading}\n${JSON.stringify(jobSection.data)}`,
    `${resourcesSection.heading}\n${JSON.stringify(resourcesSection.data)}`
  ].join("\n\n")

  const messages = [
    { role: "system" as const, content: systemMessage },
    { role: "user" as const, content: userMessage }
  ]

  debugLog("Prep Content Input", messages)

  return { messages }
}
