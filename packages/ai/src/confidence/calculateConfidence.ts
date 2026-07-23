import type { CandidateProfile, ConfidenceBreakdown, ConfidenceFactor, ConfidenceValue, Job } from "@atlas/shared"
import type { SkillComparison } from "../matching/types"
import { assessJobParsingCompleteness } from "./assessJobParsingCompleteness"
import { bandConfidenceScore } from "./bandConfidence"
import { parseExperienceRequirement } from "./parseExperienceRequirement"

const RESUME_ARRAY_FIELDS = [
  "previousCompanies",
  "education",
  "primaryTechnologies",
  "secondaryTechnologies",
  "frameworks",
  "backendSkills",
  "frontendSkills",
  "cloud",
  "testing",
  "databases",
  "architecture",
  "leadership",
  "openSource",
  "domainExperience",
  "projects",
  "certifications"
] as const

const TIER_WEIGHT: Record<SkillComparison["tier"], number> = { strong: 1, partial: 0.6, weak: 0.3, missing: 0 }

export interface ConfidenceInputs {
  candidateProfile: CandidateProfile
  job: Job
  requiredComparisons: SkillComparison[]
  preferredComparisons: SkillComparison[]
  attemptCount: number
}

function calculateSkillCoverage(comparisons: SkillComparison[]): number {
  if (comparisons.length === 0) return 100
  const total = comparisons.reduce((sum, c) => sum + TIER_WEIGHT[c.tier], 0)
  return Math.round((total / comparisons.length) * 100)
}

function calculateYearsAlignment(candidateProfile: CandidateProfile, job: Job): number {
  const required = parseExperienceRequirement(job.experienceRequired)
  if (required === null || required === 0) return 100
  if (candidateProfile.yearsOfExperience >= required) return 100
  return Math.round((candidateProfile.yearsOfExperience / required) * 100)
}

function calculateTechOverlap(preferredComparisons: SkillComparison[]): number {
  if (preferredComparisons.length === 0) return 100
  const matched = preferredComparisons.filter((c) => c.tier === "strong" || c.tier === "partial").length
  return Math.round((matched / preferredComparisons.length) * 100)
}

function calculateResumeCompleteness(candidateProfile: CandidateProfile): number {
  const populated = RESUME_ARRAY_FIELDS.filter((field) => candidateProfile[field].length > 0).length
  return Math.round((populated / RESUME_ARRAY_FIELDS.length) * 100)
}

function calculateProviderReliability(attemptCount: number): number {
  if (attemptCount <= 0) return 100
  if (attemptCount === 1) return 60
  return 30
}

// Qualitative, never a raw number — Atlas never shows a numeric confidence/match percentage to
// the user, and that rule extends to the sentence explaining the confidence, not just the badge.
function skillCoverageNote(score: number): string {
  if (score >= 80) return "your skills strongly cover this role's required skills"
  if (score >= 50) return "your skills only partially cover this role's required skills"
  return "your skills cover very little of this role's required skills"
}

function techOverlapNote(score: number): string {
  if (score >= 80) return "your skills strongly overlap with this role's nice-to-have skills"
  if (score >= 50) return "your skills partially overlap with this role's nice-to-have skills"
  return "your skills have limited overlap with this role's nice-to-have skills"
}

function resumeCompletenessNote(score: number): string {
  if (score >= 80) return "your resume profile is thorough and detailed"
  if (score >= 50) return "your resume profile has some gaps in detail"
  return "your resume profile is missing several details our matching relies on"
}

function jobParsingNote(score: number): string {
  if (score >= 80) return "the job description was detailed and specific"
  if (score >= 50) return "the job description had moderate detail"
  return "the job description contained limited technical detail"
}

function buildYearsAlignmentNote(candidateProfile: CandidateProfile, job: Job): string {
  const required = parseExperienceRequirement(job.experienceRequired)
  if (required === null) {
    return "the job's experience requirement wasn't clearly specified"
  }
  if (candidateProfile.yearsOfExperience >= required) {
    return `your ${candidateProfile.yearsOfExperience} years of experience meets this role's ${required}+ year requirement`
  }
  return `this role typically requires ${required}+ years, while your resume shows ${candidateProfile.yearsOfExperience}`
}

function pickDominantFactor(factors: ConfidenceFactor[], scoring: (factor: ConfidenceFactor) => number): ConfidenceFactor {
  return factors.reduce((best, current) => (scoring(current) > scoring(best) ? current : best))
}

// A single-clause explanation ("...because X") often leaves a medium/low score unexplained when
// the picture is actually mixed — e.g. strong tech overlap dragged down by missing layout skills.
// When there's a genuinely distinct strong point worth citing alongside the weak one, name both.
function buildExplanation(band: ConfidenceValue, factors: ConfidenceFactor[]): string {
  const strongest = pickDominantFactor(factors, (f) => f.weight * f.score)

  if (band === "high") {
    return `This recommendation has high confidence because ${strongest.note}.`
  }

  const weakest = pickDominantFactor(factors, (f) => f.weight * (100 - f.score))

  if (strongest.factor !== weakest.factor && strongest.score >= 50) {
    return `This recommendation has ${band} confidence because ${strongest.note}, but ${weakest.note}.`
  }

  return `This recommendation has ${band} confidence because ${weakest.note}.`
}

export function calculateConfidence(inputs: ConfidenceInputs): ConfidenceBreakdown {
  const skillCoverage = calculateSkillCoverage(inputs.requiredComparisons)
  const techOverlap = calculateTechOverlap(inputs.preferredComparisons)

  const resumeCompleteness = calculateResumeCompleteness(inputs.candidateProfile)
  const jobParsingConfidence = assessJobParsingCompleteness(inputs.job)

  const factors: ConfidenceFactor[] = [
    {
      factor: "Skill coverage",
      weight: 0.35,
      score: skillCoverage,
      note: skillCoverageNote(skillCoverage)
    },
    {
      factor: "Years of experience alignment",
      weight: 0.15,
      score: calculateYearsAlignment(inputs.candidateProfile, inputs.job),
      note: buildYearsAlignmentNote(inputs.candidateProfile, inputs.job)
    },
    {
      factor: "Technology overlap",
      weight: 0.15,
      score: techOverlap,
      note: techOverlapNote(techOverlap)
    },
    {
      factor: "Resume completeness",
      weight: 0.15,
      score: resumeCompleteness,
      note: resumeCompletenessNote(resumeCompleteness)
    },
    {
      factor: "Job parsing confidence",
      weight: 0.1,
      score: jobParsingConfidence,
      note: jobParsingNote(jobParsingConfidence)
    },
    {
      factor: "Provider reliability",
      weight: 0.1,
      score: calculateProviderReliability(inputs.attemptCount),
      note:
        inputs.attemptCount > 0
          ? "our AI needed a retry to produce a fully grounded recommendation"
          : "our AI produced a grounded recommendation on the first attempt"
    }
  ]

  const score = Math.max(
    0,
    Math.min(100, Math.round(factors.reduce((sum, f) => sum + f.weight * f.score, 0)))
  )
  const band = bandConfidenceScore(score)

  return { score, band, explanation: buildExplanation(band, factors), factors }
}
