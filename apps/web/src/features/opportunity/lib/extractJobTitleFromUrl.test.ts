import { describe, expect, it } from "vitest"
import { extractJobTitleFromUrl } from "./extractJobTitleFromUrl"

describe("extractJobTitleFromUrl", () => {
  it("extracts a title from a hyphenated path segment", () => {
    expect(extractJobTitleFromUrl("https://jobs.apple.com/jobs/senior-backend-engineer")).toBe(
      "Senior Backend Engineer"
    )
  })

  it("falls back to Software Engineer when the path has nothing usable", () => {
    expect(extractJobTitleFromUrl("https://oracle.com/")).toBe("Software Engineer")
  })

  it("falls back to Software Engineer for an unparseable URL", () => {
    expect(extractJobTitleFromUrl("not a url")).toBe("Software Engineer")
  })
})
