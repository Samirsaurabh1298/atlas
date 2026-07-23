import type { Job } from "@atlas/shared"
import { tokenize, tokensOverlap } from "../verification/textOverlap"

export interface TopicLikelihoodResult {
  likelihood: number
  reason: string
}

// How likely a topic is to come up in interviews, not how good the candidate is at it — this is
// a job-analysis signal, entirely independent of the candidate's resume. Weights favor required
// skills and responsibilities (what the role is actually built around) over preferred/nice-to-have
// mentions. Tunable heuristic, not an exact formula — retune if real job data skews differently.
const REQUIRED_SKILL_WEIGHT = 3
const RESPONSIBILITY_WEIGHT = 2
const TITLE_WEIGHT = 2
const PREFERRED_SKILL_WEIGHT = 1

function matchesText(topicTokens: Set<string>, text: string): boolean {
  return tokensOverlap(topicTokens, tokenize(text))
}

function scoreToLikelihood(score: number): number {
  if (score >= 5) return 5
  if (score >= 3) return 4
  if (score >= 2) return 3
  if (score >= 1) return 2
  return 1
}

function buildReason(evidence: string[], preferredOnly: boolean): string {
  if (evidence.length > 0) {
    return `the job explicitly emphasizes ${evidence.slice(0, 2).join(" and ")}.`
  }
  if (preferredOnly) {
    return "it's only listed under preferred/nice-to-have qualifications."
  }
  return "no strong signal was found for this topic in the job description."
}

export function calculateInterviewTopicLikelihood(topic: string, job: Job): TopicLikelihoodResult {
  const topicTokens = tokenize(topic)

  const matchedRequired = job.requiredSkills.filter((skill) => matchesText(topicTokens, skill))
  const matchedResponsibilities = job.responsibilities.filter((item) => matchesText(topicTokens, item))
  const matchedPreferred = job.preferredSkills.filter((skill) => matchesText(topicTokens, skill))
  const titleMatches = matchesText(topicTokens, job.title)

  const score =
    matchedRequired.length * REQUIRED_SKILL_WEIGHT +
    matchedResponsibilities.length * RESPONSIBILITY_WEIGHT +
    (titleMatches ? TITLE_WEIGHT : 0) +
    matchedPreferred.length * PREFERRED_SKILL_WEIGHT

  const evidence = [...matchedRequired, ...matchedResponsibilities, ...(titleMatches ? [job.title] : [])]

  return {
    likelihood: scoreToLikelihood(score),
    reason: buildReason(evidence, matchedPreferred.length > 0 && evidence.length === 0)
  }
}
