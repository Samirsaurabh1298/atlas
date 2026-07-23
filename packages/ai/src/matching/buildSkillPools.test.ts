import { describe, expect, it } from "vitest"
import type { CandidateProfile } from "@atlas/shared"
import { buildSkillPools } from "./buildSkillPools"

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

describe("buildSkillPools", () => {
  it("assigns primary-field skills to the primary pool, annotated with their source field", () => {
    const pools = buildSkillPools(buildCandidateProfile({ primaryTechnologies: ["React"], frameworks: ["NestJS"] }))

    expect(pools.primary.get("react")).toEqual([{ raw: "React", field: "primaryTechnologies" }])
    // "NestJS" normalizes to "nest" (normalizeSkill strips the trailing "js" suffix family).
    expect(pools.primary.get("nest")).toEqual([{ raw: "NestJS", field: "frameworks" }])
    expect(pools.secondary.size).toBe(0)
  })

  it("assigns secondary-field skills to the secondary pool, annotated with their source field", () => {
    const pools = buildSkillPools(buildCandidateProfile({ cloud: ["AWS"] }))

    expect(pools.secondary.get("aws")).toEqual([{ raw: "AWS", field: "cloud" }])
    expect(pools.primary.size).toBe(0)
  })

  it("accumulates multiple entries under the same normalized key across different fields", () => {
    const pools = buildSkillPools(buildCandidateProfile({ primaryTechnologies: ["Docker"], frontendSkills: ["docker"] }))

    expect(pools.primary.get("docker")).toEqual([
      { raw: "Docker", field: "primaryTechnologies" },
      { raw: "docker", field: "frontendSkills" }
    ])
  })

  it("groups skills by category across every technology field, not just the field that obviously matches", () => {
    const pools = buildSkillPools(buildCandidateProfile({ secondaryTechnologies: ["Git"] }))

    expect(pools.byCategory.get("tools")).toEqual([{ raw: "Git", field: "secondaryTechnologies" }])
  })

  it("omits skills that don't categorize into any known category from byCategory", () => {
    const pools = buildSkillPools(buildCandidateProfile({ primaryTechnologies: ["Python"] }))

    expect([...pools.byCategory.values()].flat()).not.toContainEqual(
      expect.objectContaining({ raw: "Python" })
    )
  })

  it("returns empty pools for an empty candidate profile", () => {
    const pools = buildSkillPools(buildCandidateProfile())

    expect(pools.primary.size).toBe(0)
    expect(pools.secondary.size).toBe(0)
    expect(pools.byCategory.size).toBe(0)
  })
})
