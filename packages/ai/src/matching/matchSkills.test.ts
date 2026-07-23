import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { matchPreferredSkills, matchSkills } from "./matchSkills"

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

function buildJob(requiredSkills: string[]): Job {
  return {
    title: "Senior Engineer",
    url: "https://example.com",
    responsibilities: [],
    requiredSkills,
    preferredSkills: [],
    location: "",
    remoteType: "",
    employmentType: "",
    seniority: "",
    experienceRequired: "",
    benefits: [],
    industry: ""
  }
}

function buildJobWithPreferred(preferredSkills: string[]): Job {
  return { ...buildJob([]), preferredSkills }
}

describe("matchSkills", () => {
  it("tiers an exact match in the primary pool (primaryTechnologies/frameworks/backend/frontend) as strong", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["React", "TypeScript"] })
    const job = buildJob(["React"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "React", tier: "strong" }])
  })

  it("tiers an exact match in the secondary pool (secondaryTechnologies/cloud/testing/databases) as partial", () => {
    const profile = buildCandidateProfile({ cloud: ["AWS"] })
    const job = buildJob(["AWS"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "AWS", tier: "partial" }])
  })

  it("tiers a category-adjacent (but not exact) skill as weak", () => {
    // Candidate has some testing experience (Jest) but not the specific tool the job asks for.
    const profile = buildCandidateProfile({ testing: ["Jest"] })
    const job = buildJob(["Cypress"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "Cypress", tier: "weak" }])
  })

  it("tiers a skill with no match anywhere and no category overlap as missing", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["Python"] })
    const job = buildJob(["Kubernetes"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "Kubernetes", tier: "missing" }])
  })

  it("resolves common naming variants to the same skill (React.js/ReactJS/React)", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["React.js"] })
    const job = buildJob(["ReactJS"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "ReactJS", tier: "strong" }])
  })

  it("resolves abbreviations via the alias map (K8s <-> Kubernetes, TS <-> TypeScript)", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["Kubernetes", "TypeScript"] })
    const job = buildJob(["K8s", "TS"])

    expect(matchSkills(profile, job)).toEqual([
      { skill: "K8s", tier: "strong" },
      { skill: "TS", tier: "strong" }
    ])
  })

  it("prefers strong over partial when a skill appears in both pools", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["Docker"], cloud: ["Docker"] })
    const job = buildJob(["Docker"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "Docker", tier: "strong" }])
  })

  it("is case- and whitespace-insensitive", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["  typescript  "] })
    const job = buildJob(["TYPESCRIPT"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "TYPESCRIPT", tier: "strong" }])
  })

  it("returns one comparison per required skill, preserving the original (non-normalized) skill text", () => {
    const profile = buildCandidateProfile()
    const job = buildJob(["GraphQL", "Rust"])

    const result = matchSkills(profile, job)

    expect(result.map((r) => r.skill)).toEqual(["GraphQL", "Rust"])
  })

  it("returns an empty array when the job has no required skills", () => {
    expect(matchSkills(buildCandidateProfile(), buildJob([]))).toEqual([])
  })

  it("matches Git exactly when the candidate has it listed, regardless of which field it landed in", () => {
    const profile = buildCandidateProfile({ secondaryTechnologies: ["Git"] })
    const job = buildJob(["Git"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "Git", tier: "partial" }])
  })

  it("credits a tools-category skill (e.g. Git) toward weak-tier coverage even from a general field, not just a dedicated one", () => {
    // Git lands in secondaryTechnologies (there's no dedicated "tools" field), and should still
    // count as category coverage for an adjacent-but-not-exact required skill like GitHub Actions.
    const profile = buildCandidateProfile({ secondaryTechnologies: ["Git"] })
    const job = buildJob(["GitHub Actions"])

    expect(matchSkills(profile, job)).toEqual([{ skill: "GitHub Actions", tier: "weak" }])
  })

  it("never drops a candidate's exact skill match just because it also appears in a job's combined-looking requirement", () => {
    // Regression check for the "structured extraction placed the skill, matching honors it" chain —
    // NestJS/Node.js/REST APIs in the primary pool, Git/CI-CD/Docker in the secondary pool.
    const profile = buildCandidateProfile({
      primaryTechnologies: ["Node.js"],
      frameworks: ["NestJS"],
      backendSkills: ["REST APIs"],
      secondaryTechnologies: ["Git", "CI/CD", "Docker"]
    })
    const job = buildJob(["Node.js", "Express.js", "Git", "MongoDB"])

    expect(matchSkills(profile, job)).toEqual([
      { skill: "Node.js", tier: "strong" },
      { skill: "Express.js", tier: "weak" },
      { skill: "Git", tier: "partial" },
      { skill: "MongoDB", tier: "missing" }
    ])
  })
})

describe("matchPreferredSkills", () => {
  it("tiers the job's preferredSkills using the same rules as matchSkills, ignoring requiredSkills entirely", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["React"], cloud: ["AWS"] })
    const job = buildJobWithPreferred(["React", "AWS", "GraphQL"])

    expect(matchPreferredSkills(profile, job)).toEqual([
      { skill: "React", tier: "strong" },
      { skill: "AWS", tier: "partial" },
      { skill: "GraphQL", tier: "missing" }
    ])
  })

  it("returns an empty array when the job has no preferred skills", () => {
    expect(matchPreferredSkills(buildCandidateProfile(), buildJobWithPreferred([]))).toEqual([])
  })
})
