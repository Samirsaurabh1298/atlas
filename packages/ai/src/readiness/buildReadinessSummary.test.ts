import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { buildReadinessSummary, type ReadinessSummaryInputs } from "./buildReadinessSummary"

function buildFullCandidateProfile(overrides: Partial<CandidateProfile> = {}): CandidateProfile {
  return {
    name: "Samir Saurabh",
    yearsOfExperience: 10,
    currentRole: "Senior Engineer",
    previousCompanies: ["Acme"],
    education: ["BTech"],
    primaryTechnologies: ["React"],
    secondaryTechnologies: ["AWS"],
    frameworks: ["Next.js"],
    backendSkills: ["REST APIs"],
    frontendSkills: ["CSS"],
    cloud: ["AWS"],
    testing: ["Jest"],
    databases: ["PostgreSQL"],
    architecture: ["Microservices"],
    leadership: ["Team Lead"],
    openSource: ["some-project"],
    domainExperience: ["Fintech"],
    projects: ["Built X"],
    certifications: ["AWS Certified"],
    ...overrides
  }
}

function buildFullJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Engineer",
    url: "https://example.com",
    responsibilities: ["Build things"],
    requiredSkills: ["React"],
    preferredSkills: ["GraphQL"],
    location: "Remote",
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: "Fintech",
    ...overrides
  }
}

function buildBaselineInputs(overrides: Partial<ReadinessSummaryInputs> = {}): ReadinessSummaryInputs {
  return {
    candidateProfile: buildFullCandidateProfile(),
    job: buildFullJob(),
    requiredComparisons: [{ skill: "React", tier: "strong" }],
    preferredComparisons: [{ skill: "GraphQL", tier: "strong" }],
    attemptCount: 0,
    ...overrides
  }
}

describe("buildReadinessSummary", () => {
  it("bands both current and potential readiness using the same vocabulary as the Confidence badge", () => {
    const result = buildReadinessSummary(buildBaselineInputs())

    expect(result.currentReadiness).toBe("high")
    expect(result.potentialReadiness).toBe("high")
  })

  it("shows a higher potential readiness than current when closing gaps would meaningfully help", () => {
    const result = buildReadinessSummary(buildBaselineInputs({ requiredComparisons: [{ skill: "React", tier: "missing" }] }))

    expect(result.currentReadiness).toBe("medium")
    expect(result.potentialReadiness).toBe("high")
    expect(result.explanation).toContain("would likely move your readiness from medium to high")
  })

  it("never mentions a raw score or percentage in the explanation", () => {
    const result = buildReadinessSummary(buildBaselineInputs({ requiredComparisons: [{ skill: "React", tier: "weak" }] }))

    expect(result.explanation).not.toMatch(/%/)
    expect(result.explanation).not.toMatch(/\d/)
  })

  it("notes no meaningful change when current and potential land in the same band", () => {
    const result = buildReadinessSummary(buildBaselineInputs())

    expect(result.explanation).toContain("wouldn't meaningfully change your readiness band")
  })
})
