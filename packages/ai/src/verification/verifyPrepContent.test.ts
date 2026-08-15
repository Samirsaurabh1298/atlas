import { describe, expect, it } from "vitest"
import type { Job } from "@atlas/shared"
import { verifyPrepContent } from "./verifyPrepContent"
import type { RawPrepContent } from "../validation/rawPrepContentSchema"

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Backend Engineer",
    url: "https://example.com",
    responsibilities: [],
    requiredSkills: ["React"],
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

function buildQuestion(overrides: Partial<RawPrepContent["interviewQuestions"][number]> = {}): RawPrepContent["interviewQuestions"][number] {
  return { category: "Technical", question: "Explain React reconciliation.", difficulty: "Medium", whyAsked: "x", whatTheyExpect: "x", ...overrides }
}

describe("verifyPrepContent", () => {
  it("accepts a Technical question that traces to a required skill", () => {
    const result = verifyPrepContent(
      { interviewQuestions: [buildQuestion()], learningResources: [] },
      buildJob(),
      "Acme",
      []
    )
    expect(result.valid).toBe(true)
  })

  it("rejects a Technical question that traces to nothing in the job", () => {
    const result = verifyPrepContent(
      { interviewQuestions: [buildQuestion({ question: "Explain Kubernetes networking." })], learningResources: [] },
      buildJob(),
      "Acme",
      []
    )
    expect(result.valid).toBe(false)
    expect(result.issues[0]?.field).toBe("interviewQuestion")
  })

  it("exempts Behavioral questions from the topical-grounding check", () => {
    const result = verifyPrepContent(
      {
        interviewQuestions: [buildQuestion({ category: "Behavioral", question: "Tell me about a conflict with a teammate." })],
        learningResources: []
      },
      buildJob(),
      "Acme",
      []
    )
    expect(result.valid).toBe(true)
  })

  it("accepts a Company-specific question that mentions the company name", () => {
    const result = verifyPrepContent(
      { interviewQuestions: [buildQuestion({ category: "Company-specific", question: "Why do you want to join Acme?" })], learningResources: [] },
      buildJob(),
      "Acme",
      []
    )
    expect(result.valid).toBe(true)
  })

  it("rejects when the learning-resource skill list doesn't exactly match what was requested", () => {
    const result = verifyPrepContent(
      {
        interviewQuestions: [],
        learningResources: [{ skill: "GraphQL", resources: [] }]
      },
      buildJob(),
      "Acme",
      ["MongoDB"]
    )
    expect(result.valid).toBe(false)
    expect(result.issues[0]?.field).toBe("learningResource")
  })

  it("rejects when the learning-resource count doesn't match the requested skill count", () => {
    const result = verifyPrepContent({ interviewQuestions: [], learningResources: [] }, buildJob(), "Acme", ["MongoDB"])
    expect(result.valid).toBe(false)
    expect(result.issues[0]?.field).toBe("learningResources")
  })

  it("accepts an empty learningResources array when no skills were requested", () => {
    const result = verifyPrepContent({ interviewQuestions: [], learningResources: [] }, buildJob(), "Acme", [])
    expect(result.valid).toBe(true)
  })
})
