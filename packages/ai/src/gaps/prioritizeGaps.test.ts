import { describe, expect, it } from "vitest"
import type { Job } from "@atlas/shared"
import { prioritizeGaps } from "./prioritizeGaps"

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

describe("prioritizeGaps", () => {
  it("marks a missing required skill as critical", () => {
    const job = buildJob({ requiredSkills: ["MongoDB"] })
    const result = prioritizeGaps(
      [{ category: "MongoDB", detail: "No MongoDB experience found." }],
      [{ skill: "MongoDB", tier: "missing" }],
      [],
      job
    )
    expect(result).toEqual([{ category: "MongoDB", detail: "No MongoDB experience found.", priority: "critical" }])
  })

  it("marks a weak required skill as important", () => {
    const job = buildJob({ requiredSkills: ["GraphQL"] })
    const result = prioritizeGaps(
      [{ category: "GraphQL", detail: "Only adjacent API experience found." }],
      [{ skill: "GraphQL", tier: "weak" }],
      [],
      job
    )
    expect(result[0]?.priority).toBe("important")
  })

  it("marks a missing preferred skill as important", () => {
    const job = buildJob({ preferredSkills: ["AWS Lambda"] })
    const result = prioritizeGaps(
      [{ category: "AWS Lambda", detail: "No serverless experience found." }],
      [],
      [{ skill: "AWS Lambda", tier: "missing" }],
      job
    )
    expect(result[0]?.priority).toBe("important")
  })

  it("marks a weak preferred skill as nice-to-have", () => {
    const job = buildJob({ preferredSkills: ["Terraform"] })
    const result = prioritizeGaps(
      [{ category: "Terraform", detail: "Only adjacent cloud experience found." }],
      [],
      [{ skill: "Terraform", tier: "weak" }],
      job
    )
    expect(result[0]?.priority).toBe("nice-to-have")
  })

  it("falls back to nice-to-have when the gap can't be confidently matched to any job skill", () => {
    const job = buildJob({ requiredSkills: ["React"] })
    const result = prioritizeGaps([{ category: "Salesforce Administration", detail: "Not mentioned." }], [], [], job)
    expect(result[0]?.priority).toBe("nice-to-have")
  })

  it("prioritizes multiple gaps independently, preserving order", () => {
    const job = buildJob({ requiredSkills: ["MongoDB", "GraphQL"], preferredSkills: ["AWS Lambda"] })
    const result = prioritizeGaps(
      [
        { category: "MongoDB", detail: "No MongoDB experience found." },
        { category: "GraphQL", detail: "Only adjacent API experience found." },
        { category: "AWS Lambda", detail: "No serverless experience found." }
      ],
      [
        { skill: "MongoDB", tier: "missing" },
        { skill: "GraphQL", tier: "weak" }
      ],
      [{ skill: "AWS Lambda", tier: "missing" }],
      job
    )
    expect(result.map((r) => r.priority)).toEqual(["critical", "important", "important"])
  })
})
