import { describe, expect, it } from "vitest"
import type { Job } from "@atlas/shared"
import { assessJobParsingCompleteness } from "./assessJobParsingCompleteness"

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Engineer",
    url: "https://example.com",
    responsibilities: [],
    requiredSkills: ["React"],
    preferredSkills: [],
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

describe("assessJobParsingCompleteness", () => {
  it("returns 100 when every field is specified", () => {
    expect(assessJobParsingCompleteness(buildJob())).toBe(100)
  })

  it("treats 'Not specified' fields as unspecified", () => {
    const score = assessJobParsingCompleteness(
      buildJob({ location: "Not specified", remoteType: "Not specified" })
    )
    expect(score).toBe(Math.round((4 / 6) * 100))
  })

  it("treats empty-string fields as unspecified", () => {
    expect(assessJobParsingCompleteness(buildJob({ seniority: "" }))).toBe(Math.round((5 / 6) * 100))
  })

  it("counts an empty requiredSkills array as unspecified", () => {
    expect(assessJobParsingCompleteness(buildJob({ requiredSkills: [] }))).toBe(Math.round((5 / 6) * 100))
  })

  it("returns 0 when nothing is specified", () => {
    const score = assessJobParsingCompleteness(
      buildJob({
        location: "Not specified",
        remoteType: "Not specified",
        employmentType: "Not specified",
        seniority: "Not specified",
        experienceRequired: "Not specified",
        requiredSkills: []
      })
    )
    expect(score).toBe(0)
  })
})
