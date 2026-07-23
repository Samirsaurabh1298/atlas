import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { calculateConfidence, type ConfidenceInputs } from "./calculateConfidence"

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

const EMPTY_ARRAY_FIELDS: Partial<CandidateProfile> = {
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

function buildBaselineInputs(overrides: Partial<ConfidenceInputs> = {}): ConfidenceInputs {
  return {
    candidateProfile: buildFullCandidateProfile(),
    job: buildFullJob(),
    requiredComparisons: [{ skill: "React", tier: "strong" }],
    preferredComparisons: [{ skill: "GraphQL", tier: "strong" }],
    attemptCount: 0,
    ...overrides
  }
}

describe("calculateConfidence", () => {
  it("returns a perfect score with high band when every factor is maximally satisfied", () => {
    const result = calculateConfidence(buildBaselineInputs())

    expect(result.score).toBe(100)
    expect(result.band).toBe("high")
    expect(result.factors).toHaveLength(6)
  })

  it("weights skill coverage at 0.35 — a fully missing required skill alone drops the score by 35 points", () => {
    const result = calculateConfidence(buildBaselineInputs({ requiredComparisons: [{ skill: "React", tier: "missing" }] }))

    expect(result.score).toBe(65)
    expect(result.band).toBe("medium")
  })

  it("treats an empty requiredComparisons list as full skill coverage (nothing to fail)", () => {
    const result = calculateConfidence(buildBaselineInputs({ requiredComparisons: [] }))

    expect(result.factors.find((f) => f.factor === "Skill coverage")?.score).toBe(100)
  })

  it("scales years-of-experience alignment proportionally when the candidate falls short", () => {
    const result = calculateConfidence(
      buildBaselineInputs({
        candidateProfile: buildFullCandidateProfile({ yearsOfExperience: 1 }),
        job: buildFullJob({ experienceRequired: "5+ years" })
      })
    )

    expect(result.factors.find((f) => f.factor === "Years of experience alignment")?.score).toBe(20)
  })

  it("treats an unparseable experience requirement as neutral (never penalizes unknown data)", () => {
    const result = calculateConfidence(
      buildBaselineInputs({
        candidateProfile: buildFullCandidateProfile({ yearsOfExperience: 0 }),
        job: buildFullJob({ experienceRequired: "Not specified" })
      })
    )

    expect(result.factors.find((f) => f.factor === "Years of experience alignment")?.score).toBe(100)
  })

  it("treats an empty preferredSkills list as full technology overlap", () => {
    const result = calculateConfidence(buildBaselineInputs({ preferredComparisons: [] }))

    expect(result.factors.find((f) => f.factor === "Technology overlap")?.score).toBe(100)
  })

  it("scores resume completeness as the fraction of populated CandidateProfile array fields", () => {
    const result = calculateConfidence(
      buildBaselineInputs({ candidateProfile: buildFullCandidateProfile(EMPTY_ARRAY_FIELDS) })
    )

    expect(result.factors.find((f) => f.factor === "Resume completeness")?.score).toBe(0)
  })

  it("scores provider reliability at 100 on the first attempt, lower after retries", () => {
    expect(calculateConfidence(buildBaselineInputs({ attemptCount: 0 })).factors.find((f) => f.factor === "Provider reliability")?.score).toBe(100)
    expect(calculateConfidence(buildBaselineInputs({ attemptCount: 1 })).factors.find((f) => f.factor === "Provider reliability")?.score).toBe(60)
    expect(calculateConfidence(buildBaselineInputs({ attemptCount: 2 })).factors.find((f) => f.factor === "Provider reliability")?.score).toBe(30)
  })

  it("names skill coverage as the weakest factor in the explanation, without ever showing a raw percentage", () => {
    const result = calculateConfidence(buildBaselineInputs({ requiredComparisons: [{ skill: "React", tier: "missing" }] }))

    expect(result.band).toBe("medium")
    expect(result.explanation).toContain("skills cover very little of this role's required skills")
    expect(result.explanation).not.toMatch(/%/)
  })

  it("cites both a strong factor and the weak factor together when the picture is mixed, proving the explanation isn't hardcoded to one factor", () => {
    const result = calculateConfidence(
      buildBaselineInputs({
        requiredComparisons: [{ skill: "React", tier: "partial" }],
        preferredComparisons: [],
        candidateProfile: buildFullCandidateProfile(EMPTY_ARRAY_FIELDS)
      })
    )

    expect(result.score).toBe(71)
    expect(result.band).toBe("medium")
    expect(result.explanation).toContain("your skills only partially cover this role's required skills")
    expect(result.explanation).toContain("but your resume profile is missing several details our matching relies on")
  })
})
