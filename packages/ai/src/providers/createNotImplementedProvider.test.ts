import { describe, expect, it } from "vitest"
import { createNotImplementedProvider } from "./createNotImplementedProvider"

describe("createNotImplementedProvider", () => {
  it("carries the given provider name", () => {
    const provider = createNotImplementedProvider("OpenAI")
    expect(provider.name).toBe("OpenAI")
  })

  it("rejects when asked to generate an analysis", async () => {
    const provider = createNotImplementedProvider("Claude")
    await expect(
      provider.generateOpportunityAnalysis({
        resume: {
          filename: "resume.pdf",
          rawText: "",
          name: "",
          experience: [],
          skills: [],
          projects: [],
          education: [],
          certifications: []
        },
        job: {
          title: "",
          url: "https://example.com",
          responsibilities: [],
          requiredSkills: [],
          preferredSkills: [],
          location: "",
          employmentType: "",
          experienceRequired: ""
        },
        company: { name: "" }
      })
    ).rejects.toThrow("Claude provider is not implemented yet.")
  })
})
