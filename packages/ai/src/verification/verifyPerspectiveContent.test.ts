import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { verifyPerspectiveContent } from "./verifyPerspectiveContent"
import type { RawPerspectiveContent } from "../validation/rawPerspectiveContentSchema"

function buildCandidateProfile(overrides: Partial<CandidateProfile> = {}): CandidateProfile {
  return {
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
    certifications: [],
    ...overrides
  }
}

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Backend Engineer",
    url: "https://example.com",
    responsibilities: [],
    requiredSkills: ["React"],
    preferredSkills: [],
    location: "",
    remoteType: "",
    employmentType: "",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: "",
    ...overrides
  }
}

function buildValidResponse(overrides: Partial<RawPerspectiveContent> = {}): RawPerspectiveContent {
  return {
    recruiterPerspective: { concerns: [], strengths: ["Strong React experience matches the role."], confidenceBuilders: ["Prepare examples."] },
    hiringManagerPerspective: {
      wouldInterview: true,
      reasoning: "Good fit.",
      concerns: [],
      strengths: ["React experience matches the role."],
      questionsTheyWouldAsk: ["Tell me about your React work.", "How did you use React?"]
    },
    resumeOptimization: [
      { type: "emphasize_skill", suggestion: "Emphasize your React experience.", rationale: "The role requires React." },
      { type: "add_keyword", suggestion: "Add React explicitly.", rationale: "React is required." },
      { type: "highlight_experience", suggestion: "Highlight your Senior Backend Engineer role.", rationale: "Matches current role." }
    ],
    companyResearch: {
      overview: "Known for engineering-driven products.",
      engineeringCulture: "Historically collaborative.",
      likelyTechStack: ["React"],
      productsAndFocus: "Builds software products.",
      whatToExpectInInterviews: "Technical discussion."
    },
    ...overrides
  }
}

describe("verifyPerspectiveContent", () => {
  it("accepts a fully grounded response", () => {
    const result = verifyPerspectiveContent(buildValidResponse(), buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(true)
  })

  it("rejects a recruiter concern that traces to nothing in the resume or job", () => {
    const response = buildValidResponse({
      recruiterPerspective: { concerns: ["Lacks Kubernetes administration experience."], strengths: ["React experience."], confidenceBuilders: [] }
    })
    const result = verifyPerspectiveContent(response, buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(false)
    expect(result.issues[0]?.field).toBe("recruiterConcern")
  })

  it("rejects a hiring-manager strength that traces to nothing in the resume or job", () => {
    const response = buildValidResponse({
      hiringManagerPerspective: {
        wouldInterview: true,
        reasoning: "x",
        concerns: [],
        strengths: ["Expert Kubernetes administrator."],
        questionsTheyWouldAsk: ["Q1", "Q2"]
      }
    })
    const result = verifyPerspectiveContent(response, buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(false)
    expect(result.issues[0]?.field).toBe("hiringManagerStrength")
  })

  it("exempts confidenceBuilders, reasoning, and questionsTheyWouldAsk from grounding", () => {
    const response = buildValidResponse({
      recruiterPerspective: {
        concerns: [],
        strengths: ["React experience."],
        confidenceBuilders: ["Consider mentioning a totally unrelated hobby."]
      }
    })
    const result = verifyPerspectiveContent(response, buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(true)
  })

  it("rejects company research containing time-relative language", () => {
    const response = buildValidResponse({
      companyResearch: {
        overview: "The company recently pivoted its engineering strategy.",
        engineeringCulture: "Historically collaborative.",
        likelyTechStack: ["React"],
        productsAndFocus: "Builds software.",
        whatToExpectInInterviews: "Technical discussion."
      }
    })
    const result = verifyPerspectiveContent(response, buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(false)
    expect(result.issues.some((issue) => issue.field === "companyResearch")).toBe(true)
  })

  it("accepts company research phrased as durable/historical reputation", () => {
    const response = buildValidResponse({
      companyResearch: {
        overview: "Historically known for engineering-driven products.",
        engineeringCulture: "Commonly associated with a collaborative culture.",
        likelyTechStack: ["React"],
        productsAndFocus: "Builds software products.",
        whatToExpectInInterviews: "Technical discussion."
      }
    })
    const result = verifyPerspectiveContent(response, buildCandidateProfile(), buildJob())
    expect(result.valid).toBe(true)
  })
})
