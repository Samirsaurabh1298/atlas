import { describe, expect, it } from "vitest"
import type { CandidateProfile } from "@atlas/shared"
import { generateSkillEvidence } from "./generateSkillEvidence"

function buildCandidateProfile(overrides: Partial<CandidateProfile> = {}): CandidateProfile {
  return {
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
    certifications: [],
    ...overrides
  }
}

describe("generateSkillEvidence", () => {
  it("cites the matched primary-pool entry and its field for a strong match", () => {
    const profile = buildCandidateProfile({ frameworks: ["NestJS"] })

    expect(generateSkillEvidence([{ skill: "NestJS", tier: "strong" }], profile)).toEqual([
      { skill: "NestJS", tier: "strong", evidence: "NestJS", sourceField: "frameworks" }
    ])
  })

  it("cites the matched secondary-pool entry and its field for a partial match", () => {
    const profile = buildCandidateProfile({ cloud: ["AWS"] })

    expect(generateSkillEvidence([{ skill: "AWS", tier: "partial" }], profile)).toEqual([
      { skill: "AWS", tier: "partial", evidence: "AWS", sourceField: "cloud" }
    ])
  })

  it("cites up to 3 category-adjacent entries as evidence for a weak match", () => {
    const profile = buildCandidateProfile({ testing: ["Jest", "Mocha", "Playwright", "Selenium"] })

    const result = generateSkillEvidence([{ skill: "Cypress", tier: "weak" }], profile)

    expect(result).toEqual([
      {
        skill: "Cypress",
        tier: "weak",
        evidence: "Adjacent experience: Jest, Mocha, Playwright",
        sourceField: "testing"
      }
    ])
  })

  it("returns null evidence and null sourceField for a missing skill", () => {
    const profile = buildCandidateProfile()

    expect(generateSkillEvidence([{ skill: "Kubernetes", tier: "missing" }], profile)).toEqual([
      { skill: "Kubernetes", tier: "missing", evidence: null, sourceField: null }
    ])
  })

  it("processes multiple comparisons independently, preserving order", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["React"] })
    const comparisons = [
      { skill: "React", tier: "strong" as const },
      { skill: "MongoDB", tier: "missing" as const }
    ]

    expect(generateSkillEvidence(comparisons, profile).map((e) => e.skill)).toEqual(["React", "MongoDB"])
  })
})
