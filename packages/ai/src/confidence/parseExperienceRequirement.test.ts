import { describe, expect, it } from "vitest"
import { parseExperienceRequirement } from "./parseExperienceRequirement"

describe("parseExperienceRequirement", () => {
  it("extracts the number from '5+ years'", () => {
    expect(parseExperienceRequirement("5+ years")).toBe(5)
  })

  it("extracts the leading number from a range like '3-5 years'", () => {
    expect(parseExperienceRequirement("3-5 years")).toBe(3)
  })

  it("returns null for 'Not specified'", () => {
    expect(parseExperienceRequirement("Not specified")).toBeNull()
  })

  it("returns null for garbage text with no digits", () => {
    expect(parseExperienceRequirement("several years")).toBeNull()
  })

  it("returns null for an empty string", () => {
    expect(parseExperienceRequirement("")).toBeNull()
  })
})
