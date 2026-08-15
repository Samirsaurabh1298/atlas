import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"

const pushMock = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushMock }) }))

const getPendingAnalysisRequestMock = vi.fn()
vi.mock("@/features/opportunity/lib/pendingAnalysisRequest", () => ({
  getPendingAnalysisRequest: () => getPendingAnalysisRequestMock()
}))

import AnalysisPage from "./page"

function ndjsonResponse(lines: object[]) {
  const encoder = new TextEncoder()
  const body = new ReadableStream({
    start(controller) {
      for (const line of lines) {
        controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`))
      }
      controller.close()
    }
  })
  return new Response(body)
}

const FAKE_ANALYSIS = {
  company: { name: "Acme" },
  job: {
    title: "Senior Backend Engineer",
    url: "https://boards.greenhouse.io/acme/jobs/1",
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
  recommendation: { value: "apply", confidence: "high", reasoning: "Strong technical overlap." },
  overallFit: "strong",
  strengths: ["Strong backend experience"],
  missingSkills: [{ category: "Kubernetes", detail: "No production Kubernetes experience found.", priority: "important" }],
  preparationEffort: "Low",
  prepTime: "2-4 Hours",
  interviewRounds: "Likely 4",
  nextBestAction: ["Apply directly."],
  skillEvidence: [],
  confidenceBreakdown: {
    score: 88,
    band: "high",
    explanation: "This recommendation has high confidence because your skills strongly cover this role's required skills.",
    factors: []
  },
  transferableSkills: [],
  preparationRoadmap: { tasks: [{ order: 1, action: "Apply directly.", hoursEstimate: 1 }], totalHoursEstimate: 1 },
  interviewTopics: [],
  preparationIntelligence: {
    gapLearningOrder: [],
    learningResources: [],
    studyPlan: { days: [{ day: 1, focus: "Mock interview practice", hoursEstimate: 1, isMockInterview: true }] },
    preparationChecklist: [{ label: "Research Acme", category: "Company Research" }],
    interviewQuestions: { technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [] },
    mockInterview: [],
    readiness: { currentReadiness: "high", potentialReadiness: "high", explanation: "Closing your current gaps wouldn't meaningfully change your readiness band." },
    resumeOptimization: [],
    recruiterPerspective: null,
    hiringManagerPerspective: null,
    salaryReadiness: { experienceAlignment: "aligned", likelyLevel: "Senior", negotiationPrepNeeded: [] },
    atsOptimization: { missingKeywords: [], highPriorityKeywords: [], lowPriorityKeywords: [], transferableKeywords: [], coverage: { matched: 0, total: 0 } },
    companyResearch: null
  }
}

const PENDING_REQUEST = {
  file: new File(["%PDF-1.4 content"], "resume.pdf", { type: "application/pdf" }),
  jobUrl: "https://boards.greenhouse.io/acme/jobs/1"
}

describe("AnalysisPage", () => {
  beforeEach(() => {
    pushMock.mockClear()
    getPendingAnalysisRequestMock.mockReset()
    vi.unstubAllGlobals()
  })

  it("shows a start-over state when there's no pending request (e.g. a hard refresh)", () => {
    getPendingAnalysisRequestMock.mockReturnValue(null)
    render(<AnalysisPage />)
    expect(screen.getByRole("heading", { name: /start a new analysis/i })).toBeInTheDocument()
  })

  it("navigates home from the start-over state", async () => {
    getPendingAnalysisRequestMock.mockReturnValue(null)
    render(<AnalysisPage />)
    await userEvent.click(screen.getByRole("button", { name: /back to homepage/i }))
    expect(pushMock).toHaveBeenCalledWith("/")
  })

  it("streams stage progress and renders the recommendation on success", async () => {
    getPendingAnalysisRequestMock.mockReturnValue(PENDING_REQUEST)
    const fetchMock = vi.fn().mockResolvedValue(
      ndjsonResponse([
        { type: "stage", stage: "reading_resume", status: "current" },
        { type: "stage", stage: "comparing_skills", status: "current" },
        { type: "result", data: FAKE_ANALYSIS }
      ])
    )
    vi.stubGlobal("fetch", fetchMock)

    render(<AnalysisPage />)

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /^(apply|skip)$/i })).toBeInTheDocument()
    })

    expect(fetchMock).toHaveBeenCalledWith("/api/analyze", expect.objectContaining({ method: "POST" }))
  })

  it("shows a friendly error state with a retry button on an error event", async () => {
    getPendingAnalysisRequestMock.mockReturnValue(PENDING_REQUEST)
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          ndjsonResponse([{ type: "error", code: "UNSUPPORTED_JOB_SITE", message: "We couldn't read that job posting." }])
        )
    )

    render(<AnalysisPage />)

    await waitFor(() => {
      expect(screen.getByText("We couldn't read that job posting.")).toBeInTheDocument()
    })
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument()
  })

  it("retries the same request when Try Again is clicked", async () => {
    getPendingAnalysisRequestMock.mockReturnValue(PENDING_REQUEST)
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(ndjsonResponse([{ type: "error", code: "AI_TIMEOUT", message: "Took too long." }]))
      .mockResolvedValueOnce(ndjsonResponse([{ type: "result", data: FAKE_ANALYSIS }]))
    vi.stubGlobal("fetch", fetchMock)

    render(<AnalysisPage />)

    await waitFor(() => expect(screen.getByText("Took too long.")).toBeInTheDocument())
    await userEvent.click(screen.getByRole("button", { name: /try again/i }))

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /^(apply|skip)$/i })).toBeInTheDocument()
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("has no automatically detectable accessibility violations once the recommendation renders", async () => {
    getPendingAnalysisRequestMock.mockReturnValue(PENDING_REQUEST)
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ndjsonResponse([{ type: "result", data: FAKE_ANALYSIS }])))

    const { container } = render(<AnalysisPage />)
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /^(apply|skip)$/i })).toBeInTheDocument()
    })

    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
