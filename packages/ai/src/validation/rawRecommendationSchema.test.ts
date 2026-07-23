import { describe, expect, it } from "vitest"
import { RawRecommendationSchema } from "./rawRecommendationSchema"

const VALID: unknown = {
  recommendation: "Apply",
  recommendationExplanation: {
    strongestEvidence: "Your production React experience aligns closely with the role.",
    mostImportantGap: "The only meaningful gap is GraphQL, which is likely learnable before interviews."
  },
  strengths: ["Production React experience", "4+ years backend experience", "Built distributed systems"],
  gaps: [
    { category: "GraphQL", detail: "No GraphQL experience found." },
    { category: "MongoDB", detail: "No MongoDB experience found." },
    { category: "AWS Lambda", detail: "No serverless experience found." }
  ],
  applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
  preparationRoadmap: [
    { action: "Review GraphQL fundamentals", hoursEstimate: 2 },
    { action: "Revise system design basics", hoursEstimate: 3 }
  ],
  interviewTopics: [{ topic: "React Architecture" }, { topic: "System Design" }, { topic: "GraphQL" }]
}

describe("RawRecommendationSchema", () => {
  it("accepts a well-formed AI response", () => {
    expect(RawRecommendationSchema.safeParse(VALID).success).toBe(true)
  })

  it("rejects a recommendation value outside Apply/Skip", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, recommendation: "Maybe" }).success).toBe(false)
  })

  it("rejects a missing recommendationExplanation field", () => {
    const { recommendationExplanation: _explanation, ...withoutExplanation } = VALID as typeof VALID & {
      recommendationExplanation: unknown
    }
    expect(RawRecommendationSchema.safeParse(withoutExplanation).success).toBe(false)
  })

  it("rejects a missing applicationEffort field", () => {
    const { applicationEffort: _applicationEffort, ...withoutEffort } = VALID as typeof VALID & {
      applicationEffort: unknown
    }
    expect(RawRecommendationSchema.safeParse(withoutEffort).success).toBe(false)
  })

  it("rejects strengths that aren't an array of strings", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, strengths: "not an array" }).success).toBe(false)
  })

  it("rejects strengths/gaps arrays that don't have exactly 3 items", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, strengths: ["Only one"] }).success).toBe(false)
    expect(
      RawRecommendationSchema.safeParse({ ...VALID, gaps: [{ category: "GraphQL", detail: "Missing." }] }).success
    ).toBe(false)
  })

  it("rejects a gap missing its detail field", () => {
    expect(
      RawRecommendationSchema.safeParse({
        ...VALID,
        gaps: [{ category: "Testing" }, { category: "MongoDB", detail: "x" }, { category: "AWS", detail: "x" }]
      }).success
    ).toBe(false)
  })

  it("rejects a preparationRoadmap with fewer than 2 or more than 5 items", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, preparationRoadmap: [{ action: "One", hoursEstimate: 1 }] }).success).toBe(
      false
    )
    expect(
      RawRecommendationSchema.safeParse({
        ...VALID,
        preparationRoadmap: Array.from({ length: 6 }, (_, i) => ({ action: `Task ${i}`, hoursEstimate: 1 }))
      }).success
    ).toBe(false)
  })

  it("rejects interviewTopics with fewer than 3 or more than 5 items", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, interviewTopics: [{ topic: "React" }] }).success).toBe(false)
    expect(
      RawRecommendationSchema.safeParse({
        ...VALID,
        interviewTopics: Array.from({ length: 6 }, (_, i) => ({ topic: `Topic ${i}` }))
      }).success
    ).toBe(false)
  })

  it("rejects an interviewTopics entry with an empty topic string", () => {
    expect(
      RawRecommendationSchema.safeParse({
        ...VALID,
        interviewTopics: [{ topic: "" }, { topic: "System Design" }, { topic: "GraphQL" }]
      }).success
    ).toBe(false)
  })
})
