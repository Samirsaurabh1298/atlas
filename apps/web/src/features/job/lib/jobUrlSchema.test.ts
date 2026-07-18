import { describe, expect, it } from "vitest"
import { jobUrlSchema } from "./jobUrlSchema"

describe("jobUrlSchema", () => {
  it("accepts a valid https URL", () => {
    expect(jobUrlSchema.safeParse("https://jobs.apple.com/jobs/senior-backend-engineer").success).toBe(true)
  })

  it("rejects an empty string", () => {
    const result = jobUrlSchema.safeParse("")
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Please enter a valid job URL.")
  })

  it("rejects a non-https URL", () => {
    const result = jobUrlSchema.safeParse("http://example.com/job")
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Please enter a valid job URL.")
  })

  it("rejects a non-URL string", () => {
    const result = jobUrlSchema.safeParse("not a url")
    expect(result.success).toBe(false)
  })

  it("trims incidental whitespace before validating", () => {
    const result = jobUrlSchema.safeParse("  https://jobs.apple.com/jobs/senior-backend-engineer  ")
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe("https://jobs.apple.com/jobs/senior-backend-engineer")
    }
  })
})
