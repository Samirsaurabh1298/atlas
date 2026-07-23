import { beforeEach, describe, expect, it, vi } from "vitest"
import { ANALYSIS_STAGE_KEYS, AnalysisError } from "@atlas/shared"

const parseResumePdfMock = vi.fn()
const fetchJobPostingMock = vi.fn()
const extractJobPostingFromTextMock = vi.fn()
const extractCandidateProfileFromResumeMock = vi.fn()
const generateOpportunityAnalysisMock = vi.fn()

vi.mock("@atlas/parser", () => ({
  parseResumePdf: (...args: unknown[]) => parseResumePdfMock(...args),
  fetchJobPosting: (...args: unknown[]) => fetchJobPostingMock(...args)
}))

vi.mock("@atlas/ai", () => ({
  extractJobPostingFromText: (...args: unknown[]) => extractJobPostingFromTextMock(...args),
  extractCandidateProfileFromResume: (...args: unknown[]) => extractCandidateProfileFromResumeMock(...args),
  groqProvider: { generateOpportunityAnalysis: (...args: unknown[]) => generateOpportunityAnalysisMock(...args) }
}))

const { runAnalysisPipeline } = await import("./runAnalysisPipeline")

const VALID_PDF_BUFFER = Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.from("some content")])

const FAKE_RESUME = {
  filename: "resume.pdf",
  rawText: "text",
  name: "Samir",
  experience: [],
  skills: [],
  projects: [],
  education: [],
  certifications: []
}
const FAKE_CANDIDATE_PROFILE = {
  name: "Samir",
  yearsOfExperience: 5,
  currentRole: "Engineer",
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
}
const FAKE_JOB_PAGE = { url: "https://example.com", text: "job text" }
const FAKE_COMPANY = { name: "Acme" }
const FAKE_JOB = {
  title: "Engineer",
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
}
const FAKE_ANALYSIS = {
  company: FAKE_COMPANY,
  job: FAKE_JOB,
  resume: FAKE_RESUME,
  recommendation: { value: "apply", confidence: "high", reasoning: "reason" },
  overallFit: "strong",
  strengths: [],
  missingSkills: [],
  preparationEffort: "Low",
  prepTime: "2-4 Hours",
  interviewRounds: "Likely 4",
  nextBestAction: ["Apply"],
  skillEvidence: [],
  confidenceBreakdown: { score: 90, band: "high", explanation: "reason", factors: [] },
  transferableSkills: [],
  preparationRoadmap: { tasks: [], totalHoursEstimate: 0 },
  interviewTopics: []
}

async function collectEvents(gen: AsyncGenerator<unknown>) {
  const events = []
  for await (const event of gen) events.push(event)
  return events
}

describe("runAnalysisPipeline", () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it("yields stage events in order and a final result event on success", async () => {
    parseResumePdfMock.mockResolvedValue(FAKE_RESUME)
    extractCandidateProfileFromResumeMock.mockResolvedValue(FAKE_CANDIDATE_PROFILE)
    fetchJobPostingMock.mockResolvedValue(FAKE_JOB_PAGE)
    extractJobPostingFromTextMock.mockResolvedValue({ company: FAKE_COMPANY, job: FAKE_JOB })
    generateOpportunityAnalysisMock.mockResolvedValue(FAKE_ANALYSIS)

    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "https://example.com"))

    expect(events).toEqual([
      { type: "stage", stage: "reading_resume", status: "current" },
      { type: "stage", stage: "reading_resume", status: "done" },
      { type: "stage", stage: "extracting_job", status: "current" },
      { type: "stage", stage: "extracting_job", status: "done" },
      { type: "stage", stage: "comparing_skills", status: "current" },
      { type: "stage", stage: "comparing_skills", status: "done" },
      { type: "stage", stage: "preparing_recommendation", status: "current" },
      { type: "stage", stage: "preparing_recommendation", status: "done" },
      { type: "result", data: FAKE_ANALYSIS }
    ])
    expect(extractCandidateProfileFromResumeMock).toHaveBeenCalledWith(FAKE_RESUME)
    expect(generateOpportunityAnalysisMock).toHaveBeenCalledWith({
      resume: FAKE_RESUME,
      candidateProfile: FAKE_CANDIDATE_PROFILE,
      job: FAKE_JOB,
      company: FAKE_COMPANY
    })
  })

  it("yields an INVALID_URL error and stops without touching the resume parser", async () => {
    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "not-a-url"))

    expect(events).toEqual([{ type: "error", code: "INVALID_URL", message: expect.any(String) }])
    expect(parseResumePdfMock).not.toHaveBeenCalled()
  })

  it("yields an INVALID_PDF error for a non-PDF buffer", async () => {
    const events = await collectEvents(
      runAnalysisPipeline(Buffer.from("not a pdf"), "resume.pdf", "https://example.com")
    )

    expect(events).toEqual([{ type: "error", code: "INVALID_PDF", message: expect.any(String) }])
  })

  it("propagates a typed AnalysisError raised mid-pipeline as an error event", async () => {
    parseResumePdfMock.mockRejectedValue(new AnalysisError("UNREADABLE_PDF"))

    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "https://example.com"))

    expect(events).toEqual([
      { type: "stage", stage: "reading_resume", status: "current" },
      { type: "error", code: "UNREADABLE_PDF", message: expect.any(String) }
    ])
  })

  it("propagates a typed AnalysisError raised during candidate-profile extraction (still within reading_resume)", async () => {
    parseResumePdfMock.mockResolvedValue(FAKE_RESUME)
    extractCandidateProfileFromResumeMock.mockRejectedValue(new AnalysisError("AI_TIMEOUT"))

    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "https://example.com"))

    expect(events).toEqual([
      { type: "stage", stage: "reading_resume", status: "current" },
      { type: "error", code: "AI_TIMEOUT", message: expect.any(String) }
    ])
    expect(fetchJobPostingMock).not.toHaveBeenCalled()
  })

  it("never throws — an unexpected error becomes an UNKNOWN error event", async () => {
    parseResumePdfMock.mockRejectedValue(new Error("totally unexpected bug"))

    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "https://example.com"))

    expect(events.at(-1)).toEqual({ type: "error", code: "UNKNOWN", message: expect.any(String) })
  })

  it("only ever yields the 4 frozen stage keys — Sprint 4's new evidence/validation work must stay internal to comparing_skills, never add a new stage", async () => {
    parseResumePdfMock.mockResolvedValue(FAKE_RESUME)
    extractCandidateProfileFromResumeMock.mockResolvedValue(FAKE_CANDIDATE_PROFILE)
    fetchJobPostingMock.mockResolvedValue(FAKE_JOB_PAGE)
    extractJobPostingFromTextMock.mockResolvedValue({ company: FAKE_COMPANY, job: FAKE_JOB })
    generateOpportunityAnalysisMock.mockResolvedValue(FAKE_ANALYSIS)

    const events = await collectEvents(runAnalysisPipeline(VALID_PDF_BUFFER, "resume.pdf", "https://example.com"))

    const stageKeysSeen = events.filter((e): e is { type: "stage"; stage: string } => (e as { type: string }).type === "stage").map((e) => e.stage)

    expect(stageKeysSeen.every((key) => (ANALYSIS_STAGE_KEYS as readonly string[]).includes(key))).toBe(true)
    expect(new Set(stageKeysSeen)).toEqual(new Set(ANALYSIS_STAGE_KEYS))
  })
})
