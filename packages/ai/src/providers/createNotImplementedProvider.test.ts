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
        candidateProfile: {
          name: "",
          yearsOfExperience: 0,
          currentRole: "",
          previousCompanies: [],
          education: [],
          primaryTechnologies: [],
          secondaryTechnologies: [],
          frameworks: [],
          backendSkills: [],
          frontendSkills: [],
          cloud: [],
          testing: [],
          databases: [],
          architecture: [],
          leadership: [],
          openSource: [],
          domainExperience: [],
          projects: [],
          certifications: []
        },
        job: {
          title: "",
          url: "https://example.com",
          responsibilities: [],
          requiredSkills: [],
          preferredSkills: [],
          location: "",
          remoteType: "",
          employmentType: "",
          seniority: "",
          experienceRequired: "",
          benefits: [],
          industry: ""
        },
        company: { name: "" }
      })
    ).rejects.toThrow("Claude provider is not implemented yet.")
  })
})
