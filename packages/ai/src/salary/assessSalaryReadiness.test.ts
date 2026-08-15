import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { assessSalaryReadiness } from "./assessSalaryReadiness"

function buildCandidateProfile(overrides: Partial<CandidateProfile> = {}): CandidateProfile {
  return {
    name: "Samir Saurabh",
    yearsOfExperience: 5,
    currentRole: "Senior Engineer",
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
    certifications: [],
    ...overrides
  }
}

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Engineer",
    url: "https://example.com",
    responsibilities: [],
    requiredSkills: [],
    preferredSkills: [],
    location: "",
    remoteType: "",
    employmentType: "",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: "",
    ...overrides
  }
}

describe("assessSalaryReadiness", () => {
  it("bands as aligned when years of experience meets the requirement without greatly exceeding it", () => {
    const result = assessSalaryReadiness(buildCandidateProfile({ yearsOfExperience: 5 }), buildJob({ experienceRequired: "5+ years" }))

    expect(result.experienceAlignment).toBe("aligned")
  })

  it("bands as below when the candidate has fewer years than required", () => {
    const result = assessSalaryReadiness(buildCandidateProfile({ yearsOfExperience: 2 }), buildJob({ experienceRequired: "5+ years" }))

    expect(result.experienceAlignment).toBe("below")
    expect(result.negotiationPrepNeeded[0]).toMatch(/fewer years/i)
  })

  it("bands as above when the candidate significantly exceeds the requirement", () => {
    const result = assessSalaryReadiness(buildCandidateProfile({ yearsOfExperience: 12 }), buildJob({ experienceRequired: "5+ years" }))

    expect(result.experienceAlignment).toBe("above")
  })

  it("treats an unparseable experience requirement as aligned rather than penalizing", () => {
    const result = assessSalaryReadiness(buildCandidateProfile(), buildJob({ experienceRequired: "Not specified" }))

    expect(result.experienceAlignment).toBe("aligned")
  })

  it("restates the job's own stated seniority as the likely level, never inventing one", () => {
    const result = assessSalaryReadiness(buildCandidateProfile(), buildJob({ seniority: "Staff" }))

    expect(result.likelyLevel).toBe("Staff")
  })

  it("never includes a numeric salary figure or percentage", () => {
    const below = assessSalaryReadiness(buildCandidateProfile({ yearsOfExperience: 1 }), buildJob())
    const above = assessSalaryReadiness(buildCandidateProfile({ yearsOfExperience: 20 }), buildJob())

    for (const readiness of [below, above]) {
      for (const line of readiness.negotiationPrepNeeded) {
        expect(line).not.toMatch(/\$|%|\d/)
      }
    }
  })
})
