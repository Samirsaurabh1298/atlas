import { describe, expect, it } from "vitest"
import type { OpportunityComparisonInput } from "@atlas/shared"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"
import { mapToOpportunityAnalysis } from "./mapToOpportunityAnalysis"

const input: OpportunityComparisonInput = {
  resume: {
    filename: "resume.pdf",
    rawText: "raw",
    name: "Samir Saurabh",
    experience: [],
    skills: [],
    projects: [],
    education: [],
    certifications: []
  },
  candidateProfile: {
    name: "Samir Saurabh",
    yearsOfExperience: 5,
    currentRole: "Senior Backend Engineer",
    previousCompanies: [],
    education: [],
    primaryTechnologies: [],
    secondaryTechnologies: [],
    frameworks: [],
    backendSkills: [],
    frontendSkills: [],
    cloud: [],
    testing: [],
    databases: [],
    architecture: [],
    leadership: [],
    openSource: [],
    domainExperience: [],
    projects: [],
    certifications: []
  },
  job: {
    title: "Senior Backend Engineer",
    url: "https://boards.greenhouse.io/acme/jobs/1",
    responsibilities: [],
    requiredSkills: [],
    preferredSkills: [],
    location: "Remote",
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: ""
  },
  company: { name: "Acme" }
}

function rawWithConfidence(confidence: number): RawRecommendation {
  return {
    recommendation: "Apply",
    confidence,
    summary: "Summary.",
    strengths: ["Strength one"],
    gaps: [{ category: "Backend", detail: "Gap one" }],
    applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
    nextActions: ["Apply now."]
  }
}

describe("mapToOpportunityAnalysis", () => {
  it("carries company/job/resume through from the input, not the AI response", () => {
    const analysis = mapToOpportunityAnalysis(rawWithConfidence(90), input)
    expect(analysis.company).toBe(input.company)
    expect(analysis.job).toBe(input.job)
    expect(analysis.resume).toBe(input.resume)
  })

  it("lowercases the recommendation value", () => {
    expect(mapToOpportunityAnalysis(rawWithConfidence(90), input).recommendation.value).toBe("apply")
    expect(mapToOpportunityAnalysis({ ...rawWithConfidence(90), recommendation: "Skip" }, input).recommendation.value).toBe(
      "skip"
    )
  })

  it("maps gaps/applicationEffort/nextActions/summary to the domain shape", () => {
    const analysis = mapToOpportunityAnalysis(rawWithConfidence(90), input)
    expect(analysis.missingSkills).toEqual([{ category: "Backend", detail: "Gap one" }])
    expect(analysis.strengths).toEqual(["Strength one"])
    expect(analysis.preparationEffort).toBe("Low")
    expect(analysis.prepTime).toBe("2-4 Hours")
    expect(analysis.interviewRounds).toBe("Likely 4")
    expect(analysis.nextBestAction).toEqual(["Apply now."])
    expect(analysis.recommendation.reasoning).toBe("Summary.")
  })

  it.each([
    [100, "high"],
    [80, "high"],
    [79, "medium"],
    [55, "medium"],
    [54, "low"],
    [0, "low"]
  ] as const)("bands confidence %d into tier %s", (confidence, tier) => {
    expect(mapToOpportunityAnalysis(rawWithConfidence(confidence), input).recommendation.confidence).toBe(tier)
  })

  it.each([
    [100, "strong"],
    [85, "strong"],
    [84, "good"],
    [65, "good"],
    [64, "moderate"],
    [45, "moderate"],
    [44, "weak"],
    [0, "weak"]
  ] as const)("bands confidence %d into overall fit %s", (confidence, fit) => {
    expect(mapToOpportunityAnalysis(rawWithConfidence(confidence), input).overallFit).toBe(fit)
  })
})
