import { describe, expect, it } from "vitest"
import { generateMockOpportunityAnalysis } from "./generateMockOpportunityAnalysis"

describe("generateMockOpportunityAnalysis", () => {
  it("personalizes company, job title, and resume filename from the input", () => {
    const analysis = generateMockOpportunityAnalysis({
      jobUrl: "https://jobs.apple.com/jobs/senior-backend-engineer",
      resumeFilename: "Samir_Saurabh_Resume.pdf"
    })

    expect(analysis.company.name).toBe("Apple")
    expect(analysis.job.title).toBe("Senior Backend Engineer")
    expect(analysis.job.url).toBe("https://jobs.apple.com/jobs/senior-backend-engineer")
    expect(analysis.resume.filename).toBe("Samir_Saurabh_Resume.pdf")
  })

  it("keeps the recommendation, strengths, and missing skills from the fixed fixture", () => {
    const analysis = generateMockOpportunityAnalysis({
      jobUrl: "https://oracle.com/careers/123",
      resumeFilename: "resume.pdf"
    })

    expect(analysis.recommendation.value).toBe("apply")
    expect(analysis.overallFit).toBe("strong")
    expect(analysis.strengths.length).toBeGreaterThan(0)
    expect(analysis.missingSkills.length).toBeGreaterThan(0)
  })
})
