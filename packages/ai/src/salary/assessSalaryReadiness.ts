import type { CandidateProfile, Job, SalaryReadiness } from "@atlas/shared"
import { parseExperienceRequirement } from "../confidence/parseExperienceRequirement"

const BELOW_PREP = [
  "Be ready to explain how your project depth compensates for fewer years of experience.",
  "Research typical compensation bands for this seniority level before your first conversation."
]
const ALIGNED_PREP = ["Know your target range going in — your experience is well aligned with what this level typically pays."]
const ABOVE_PREP = [
  "Be ready to explain your interest in a role at this level despite your additional experience.",
  "Confirm the role's actual scope and seniority aren't understated before negotiating."
]

// Fully deterministic and never a number: "likelyLevel" is restated directly from the job posting's
// own stated seniority (never invented), and the alignment band compares years directly — no market
// or compensation data is available or claimed.
export function assessSalaryReadiness(candidateProfile: CandidateProfile, job: Job): SalaryReadiness {
  const required = parseExperienceRequirement(job.experienceRequired)

  const experienceAlignment: SalaryReadiness["experienceAlignment"] =
    required === null
      ? "aligned"
      : candidateProfile.yearsOfExperience < required
        ? "below"
        : candidateProfile.yearsOfExperience > required + 3
          ? "above"
          : "aligned"

  const negotiationPrepNeeded =
    experienceAlignment === "below" ? BELOW_PREP : experienceAlignment === "above" ? ABOVE_PREP : ALIGNED_PREP

  return {
    experienceAlignment,
    likelyLevel: job.seniority,
    negotiationPrepNeeded
  }
}
