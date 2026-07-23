import { describe, expect, it } from "vitest"
import { bandConfidenceScore, bandOverallFit } from "./bandConfidence"

describe("bandConfidenceScore", () => {
  it.each([
    [100, "high"],
    [80, "high"],
    [79, "medium"],
    [55, "medium"],
    [54, "low"],
    [0, "low"]
  ] as const)("bands score %d into tier %s", (score, tier) => {
    expect(bandConfidenceScore(score)).toBe(tier)
  })
})

describe("bandOverallFit", () => {
  it.each([
    [100, "strong"],
    [85, "strong"],
    [84, "good"],
    [65, "good"],
    [64, "moderate"],
    [45, "moderate"],
    [44, "weak"],
    [0, "weak"]
  ] as const)("bands score %d into overall fit %s", (score, fit) => {
    expect(bandOverallFit(score)).toBe(fit)
  })

  it("never inverts based on recommendation direction — a low score means weak fit whether the verdict is Apply or Skip", () => {
    // This is the fix for a real regression: the calculated score is already an objective fit
    // measure, unlike Sprint 3's AI self-reported "confidence in the verdict," so inverting it for
    // Skip produced exactly the "Skip + Good Match" contradiction the founder originally flagged.
    expect(bandOverallFit(20)).toBe("weak")
    expect(bandOverallFit(90)).toBe("strong")
  })
})
