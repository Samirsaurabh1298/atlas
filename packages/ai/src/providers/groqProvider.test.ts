import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { OpportunityComparisonInput } from "@atlas/shared"

const createCompletionMock = vi.fn()

class FakeAPIConnectionTimeoutError extends Error {}

vi.mock("groq-sdk", () => {
  class FakeGroq {
    chat = { completions: { create: createCompletionMock } }
    constructor(_options: unknown) {}
    static APIConnectionTimeoutError = FakeAPIConnectionTimeoutError
  }
  return { default: FakeGroq }
})

const { groqProvider } = await import("./groqProvider")

const input: OpportunityComparisonInput = {
  resume: {
    filename: "resume.pdf",
    rawText: "raw",
    name: "Samir Saurabh",
    experience: [],
    skills: [],
    projects: [],
    education: [],
    certifications: []
  },
  candidateProfile: {
    name: "Samir Saurabh",
    yearsOfExperience: 5,
    currentRole: "Senior Backend Engineer",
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
    title: "Senior Backend Engineer",
    url: "https://boards.greenhouse.io/acme/jobs/1",
    responsibilities: [],
    requiredSkills: [],
    preferredSkills: [],
    location: "Remote",
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: ""
  },
  company: { name: "Acme" }
}

const VALID_RAW_RESPONSE = {
  recommendation: "Apply",
  confidence: 92,
  summary: "Strong technical overlap.",
  strengths: ["Production React experience"],
  gaps: [{ category: "Backend", detail: "Limited backend systems experience" }],
  applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
  nextActions: ["Highlight your React migrations before applying."]
}

describe("groqProvider.generateOpportunityAnalysis", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-key")
    createCompletionMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("throws if GROQ_API_KEY is not set", async () => {
    vi.stubEnv("GROQ_API_KEY", "")
    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toThrow(/GROQ_API_KEY/)
  })

  it("parses, validates, and maps a valid response", async () => {
    createCompletionMock.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(VALID_RAW_RESPONSE) } }]
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(result.recommendation.confidence).toBe("high")
    expect(result.company).toBe(input.company)
  })

  it("calls Groq with temperature 0 for consistency", async () => {
    createCompletionMock.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(VALID_RAW_RESPONSE) } }]
    })

    await groqProvider.generateOpportunityAnalysis(input)

    expect(createCompletionMock).toHaveBeenCalledWith(expect.objectContaining({ temperature: 0 }))
  })

  it("throws AI_PARSE_FAILURE when the response is not valid JSON", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: "not json" } }] })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_PARSE_FAILURE"
    })
  })

  it("throws AI_PARSE_FAILURE when the response fails schema validation", async () => {
    createCompletionMock.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify({ recommendation: "Maybe" }) } }]
    })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_PARSE_FAILURE"
    })
  })

  it("throws AI_TIMEOUT when the Groq client times out", async () => {
    createCompletionMock.mockRejectedValue(new FakeAPIConnectionTimeoutError("timed out"))

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_TIMEOUT"
    })
  })
})
