import { describe, expect, it } from "vitest"
import type { Job } from "@atlas/shared"
import { matchGapToJobSkill } from "./matchGapToJobSkill"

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
    seniority: "",
    experienceRequired: "",
    benefits: [],
    industry: "",
    ...overrides
  }
}

describe("matchGapToJobSkill", () => {
  it("matches an exact required-skill category", () => {
    const job = buildJob({ requiredSkills: ["MongoDB"] })
    expect(matchGapToJobSkill("MongoDB", job)).toEqual({ skill: "MongoDB", source: "required" })
  })

  it("matches via token overlap when the gap category is a fuller phrase than the job's skill entry", () => {
    const job = buildJob({ requiredSkills: ["Cypress"] })
    expect(matchGapToJobSkill("End-to-end testing (Cypress)", job)).toEqual({ skill: "Cypress", source: "required" })
  })

  it("is case-insensitive", () => {
    const job = buildJob({ requiredSkills: ["GRAPHQL"] })
    expect(matchGapToJobSkill("graphql", job)).toEqual({ skill: "GRAPHQL", source: "required" })
  })

  it("falls back to preferredSkills when there is no requiredSkills match", () => {
    const job = buildJob({ requiredSkills: ["React"], preferredSkills: ["AWS Lambda"] })
    expect(matchGapToJobSkill("AWS Lambda experience", job)).toEqual({ skill: "AWS Lambda", source: "preferred" })
  })

  it("returns null when nothing in the job matches", () => {
    const job = buildJob({ requiredSkills: ["React"], preferredSkills: ["AWS"] })
    expect(matchGapToJobSkill("Salesforce Administration", job)).toBeNull()
  })

  it("returns null for an empty gap category", () => {
    const job = buildJob({ requiredSkills: ["React"] })
    expect(matchGapToJobSkill("", job)).toBeNull()
  })
})
