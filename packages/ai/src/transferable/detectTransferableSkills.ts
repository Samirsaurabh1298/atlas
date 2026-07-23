import type { CandidateProfile, Job, TransferableSkill } from "@atlas/shared"
import { normalizeAndAlias } from "../matching/buildSkillPools"
import { TRANSFERABLE_SKILL_MAP } from "./transferableSkillMap"

const CANDIDATE_SKILL_FIELDS = [
  "primaryTechnologies",
  "secondaryTechnologies",
  "frameworks",
  "backendSkills",
  "frontendSkills",
  "cloud",
  "testing",
  "databases"
] as const

function candidateHasSkill(candidateProfile: CandidateProfile, skill: string): boolean {
  const normalized = normalizeAndAlias(skill)
  return CANDIDATE_SKILL_FIELDS.some((field) =>
    candidateProfile[field].some((entry) => normalizeAndAlias(entry) === normalized)
  )
}

function jobMentionsKeyword(job: Job, keywords: string[]): boolean {
  const jobText = [job.title, ...job.requiredSkills, ...job.preferredSkills, ...job.responsibilities]
    .join(" ")
    .toLowerCase()
  return keywords.some((keyword) => jobText.includes(keyword.toLowerCase()))
}

// Only surfaces a relationship when BOTH the candidate has the underlying skill AND the job
// actually cares about the target ecosystem — keeps this specific to the job, not a fixed list
// shown on every single analysis.
export function detectTransferableSkills(candidateProfile: CandidateProfile, job: Job): TransferableSkill[] {
  return TRANSFERABLE_SKILL_MAP.filter(
    (rule) => candidateHasSkill(candidateProfile, rule.from) && jobMentionsKeyword(job, rule.jobKeywords)
  ).map((rule) => ({ from: rule.from, to: rule.to, rationale: rule.rationale }))
}
