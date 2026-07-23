import { describe, expect, it } from "vitest"
import { MatchTierSchema } from "./SkillMatch"

describe("MatchTierSchema", () => {
  it("accepts strong, partial, weak, missing", () => {
    for (const value of ["strong", "partial", "weak", "missing"]) {
      expect(MatchTierSchema.safeParse(value).success).toBe(true)
    }
  })

  it("rejects anything else", () => {
    expect(MatchTierSchema.safeParse("perfect").success).toBe(false)
  })
})
