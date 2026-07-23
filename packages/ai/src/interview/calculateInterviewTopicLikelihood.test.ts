import { describe, expect, it } from "vitest"
import type { Job } from "@atlas/shared"
import { calculateInterviewTopicLikelihood } from "./calculateInterviewTopicLikelihood"

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Frontend Engineer",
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

describe("calculateInterviewTopicLikelihood", () => {
  it("rates a topic highly when it's a required skill and also shows up in responsibilities", () => {
    const job = buildJob({
      requiredSkills: ["React"],
      responsibilities: ["Own component architecture and performance for our React apps"]
    })

    const result = calculateInterviewTopicLikelihood("React Architecture", job)

    expect(result.likelihood).toBe(5)
    expect(result.reason).toContain("the job explicitly emphasizes")
  })

  it("rates a topic that only appears as a preferred/nice-to-have skill lower than a required one", () => {
    const requiredJob = buildJob({ requiredSkills: ["GraphQL"] })
    const preferredJob = buildJob({ preferredSkills: ["GraphQL"] })

    const requiredResult = calculateInterviewTopicLikelihood("GraphQL", requiredJob)
    const preferredResult = calculateInterviewTopicLikelihood("GraphQL", preferredJob)

    expect(requiredResult.likelihood).toBeGreaterThan(preferredResult.likelihood)
    expect(preferredResult.reason).toContain("preferred/nice-to-have")
  })

  it("rates a topic with zero evidence anywhere in the job at the lowest likelihood", () => {
    const job = buildJob({ requiredSkills: ["React"], responsibilities: ["Own the design system"] })

    const result = calculateInterviewTopicLikelihood("Cobol Mainframe Migration", job)

    expect(result.likelihood).toBe(1)
    expect(result.reason).toContain("no strong signal")
  })

  it("credits a title match toward the likelihood score", () => {
    const job = buildJob({ title: "Senior React Engineer" })

    const result = calculateInterviewTopicLikelihood("React", job)

    expect(result.likelihood).toBeGreaterThan(1)
  })

  it("cites the specific matched terms as evidence, not a generic statement", () => {
    const job = buildJob({ requiredSkills: ["System Design"] })

    const result = calculateInterviewTopicLikelihood("System Design", job)

    expect(result.reason).toContain("System Design")
  })

  it("never produces a likelihood outside the 1-5 range", () => {
    const job = buildJob({
      requiredSkills: ["React", "React Hooks", "React Performance"],
      responsibilities: ["React component architecture", "React design patterns", "React best practices"],
      title: "React Engineer"
    })

    const result = calculateInterviewTopicLikelihood("React", job)

    expect(result.likelihood).toBeLessThanOrEqual(5)
    expect(result.likelihood).toBeGreaterThanOrEqual(1)
  })
})
