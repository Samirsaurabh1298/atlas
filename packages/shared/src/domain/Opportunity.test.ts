import { describe, expect, it } from "vitest"
import { OverallFitSchema } from "./Opportunity"
import { RecommendationSchema, ConfidenceSchema } from "./Recommendation"

describe("RecommendationSchema", () => {
  it("accepts apply and skip", () => {
    expect(RecommendationSchema.safeParse("apply").success).toBe(true)
    expect(RecommendationSchema.safeParse("skip").success).toBe(true)
  })

  it("rejects anything else", () => {
    expect(RecommendationSchema.safeParse("maybe").success).toBe(false)
  })
})

describe("ConfidenceSchema", () => {
  it("accepts high, medium, low", () => {
    expect(ConfidenceSchema.safeParse("high").success).toBe(true)
    expect(ConfidenceSchema.safeParse("medium").success).toBe(true)
    expect(ConfidenceSchema.safeParse("low").success).toBe(true)
  })

  it("rejects anything else", () => {
    expect(ConfidenceSchema.safeParse("certain").success).toBe(false)
  })
})

describe("OverallFitSchema", () => {
  it("accepts strong, good, moderate, weak", () => {
    for (const value of ["strong", "good", "moderate", "weak"]) {
      expect(OverallFitSchema.safeParse(value).success).toBe(true)
    }
  })

  it("rejects anything else", () => {
    expect(OverallFitSchema.safeParse("excellent").success).toBe(false)
  })
})
