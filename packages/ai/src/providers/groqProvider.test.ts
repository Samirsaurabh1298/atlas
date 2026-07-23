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
    primaryTechnologies: ["React"],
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
    requiredSkills: ["React"],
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

// Fully grounded — every claim traces to `input` above, so verification passes on the first try.
const VALID_RAW_RESPONSE = {
  recommendation: "Apply",
  recommendationExplanation: {
    strongestEvidence: "Your React experience aligns well.",
    mostImportantGap: "No meaningful gap was found."
  },
  strengths: ["Production React experience", "Production React experience two", "Production React experience three"],
  gaps: [
    { category: "React", detail: "Placeholder gap one." },
    { category: "React", detail: "Placeholder gap two." },
    { category: "React", detail: "Placeholder gap three." }
  ],
  applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
  preparationRoadmap: [
    { action: "Highlight your React migrations before applying.", hoursEstimate: 1 },
    { action: "Prepare React architecture talking points.", hoursEstimate: 2 }
  ],
  interviewTopics: [
    { topic: "React Architecture", likelihood: 5, reason: "The role centers on React." },
    { topic: "React Performance", likelihood: 4, reason: "Follows from React ownership." },
    { topic: "React Testing", likelihood: 3, reason: "Follows from React ownership." }
  ]
}

// Ungrounded — "Kubernetes" traces to nothing in `input`, so verification should flag it.
const UNGROUNDED_RAW_RESPONSE = {
  ...VALID_RAW_RESPONSE,
  strengths: ["Expert-level Kubernetes administration", "Production React experience two", "Production React experience three"]
}

function mockResponse(body: unknown) {
  return { choices: [{ message: { content: JSON.stringify(body) } }] }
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

  it("parses, validates, and maps a valid, fully-grounded response on the first attempt", async () => {
    createCompletionMock.mockResolvedValue(mockResponse(VALID_RAW_RESPONSE))

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(result.company).toBe(input.company)
    expect(createCompletionMock).toHaveBeenCalledTimes(1)
  })

  it("calls Groq with temperature 0 for consistency", async () => {
    createCompletionMock.mockResolvedValue(mockResponse(VALID_RAW_RESPONSE))

    await groqProvider.generateOpportunityAnalysis(input)

    expect(createCompletionMock).toHaveBeenCalledWith(expect.objectContaining({ temperature: 0 }))
  })

  it("throws AI_PARSE_FAILURE when the response is not valid JSON", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: "not json" } }] })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_PARSE_FAILURE"
    })
  })

  it("throws AI_PARSE_FAILURE immediately (no retry) when the response fails schema validation", async () => {
    createCompletionMock.mockResolvedValue(mockResponse({ recommendation: "Maybe" }))

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_PARSE_FAILURE"
    })
    expect(createCompletionMock).toHaveBeenCalledTimes(1)
  })

  it("throws AI_TIMEOUT when the Groq client times out", async () => {
    createCompletionMock.mockRejectedValue(new FakeAPIConnectionTimeoutError("timed out"))

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_TIMEOUT"
    })
  })

  it("retries with a corrective prompt when the first response fails verification, and accepts the corrected second response", async () => {
    createCompletionMock
      .mockResolvedValueOnce(mockResponse(UNGROUNDED_RAW_RESPONSE))
      .mockResolvedValueOnce(mockResponse(VALID_RAW_RESPONSE))

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(createCompletionMock).toHaveBeenCalledTimes(2)

    const secondCallMessages = createCompletionMock.mock.calls[1]?.[0]?.messages as Array<{ content: string }>
    expect(secondCallMessages.at(-1)?.content).toContain("Kubernetes")
  })

  it("feeds the retry count into the confidence breakdown's provider-reliability factor", async () => {
    createCompletionMock
      .mockResolvedValueOnce(mockResponse(UNGROUNDED_RAW_RESPONSE))
      .mockResolvedValueOnce(mockResponse(VALID_RAW_RESPONSE))

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.confidenceBreakdown.factors.find((f) => f.factor === "Provider reliability")?.score).toBe(60)
  })

  it("throws AI_PARSE_FAILURE after exhausting all verification retries", async () => {
    createCompletionMock.mockResolvedValue(mockResponse(UNGROUNDED_RAW_RESPONSE))

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({
      code: "AI_PARSE_FAILURE"
    })
    // 1 initial attempt + 2 retries = 3 total calls
    expect(createCompletionMock).toHaveBeenCalledTimes(3)
  })
})
