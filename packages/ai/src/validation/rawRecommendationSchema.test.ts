import { describe, expect, it } from "vitest"
import { RawRecommendationSchema } from "./rawRecommendationSchema"

const VALID: unknown = {
  recommendation: "Apply",
  confidence: 92,
  summary: "Strong technical overlap.",
  strengths: ["Production React experience"],
  gaps: [{ category: "Backend", detail: "Limited backend systems experience" }],
  applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
  nextActions: ["Highlight your React migrations before applying."]
}

describe("RawRecommendationSchema", () => {
  it("accepts a well-formed AI response", () => {
    expect(RawRecommendationSchema.safeParse(VALID).success).toBe(true)
  })

  it("rejects a recommendation value outside Apply/Skip", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, recommendation: "Maybe" }).success).toBe(false)
  })

  it("rejects a confidence value out of the 0-100 range", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, confidence: 150 }).success).toBe(false)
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

  it("rejects a gap missing its detail field", () => {
    expect(RawRecommendationSchema.safeParse({ ...VALID, gaps: [{ category: "Testing" }] }).success).toBe(false)
  })
})
