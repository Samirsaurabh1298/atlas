import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { composePreparationIntelligence, type ComposePreparationIntelligenceInputs } from "./composePreparationIntelligence"
import type { RawPrepContent } from "../validation/rawPrepContentSchema"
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

const RAW_PREP_CONTENT: RawPrepContent = {
  interviewQuestions: [
    { category: "Technical", question: "Explain React reconciliation.", difficulty: "Easy", whyAsked: "x", whatTheyExpect: "x" },
    { category: "Technical", question: "Optimize a slow React render.", difficulty: "Hard", whyAsked: "x", whatTheyExpect: "x" }
  ],
  learningResources: []
}

const RAW_PERSPECTIVE_CONTENT: RawPerspectiveContent = {
  recruiterPerspective: { concerns: [], strengths: ["React experience matches the role."], confidenceBuilders: [] },
  hiringManagerPerspective: {
    wouldInterview: true,
    reasoning: "Good fit.",
    concerns: [],
    strengths: ["React experience."],
    questionsTheyWouldAsk: ["Tell me about your React work."]
  },
  resumeOptimization: [{ type: "emphasize_skill", suggestion: "Emphasize React.", rationale: "Required skill." }],
  companyResearch: {
    overview: "Known for engineering-driven products.",
    engineeringCulture: "Historically collaborative.",
    likelyTechStack: ["React"],
    productsAndFocus: "Builds software.",
    whatToExpectInInterviews: "Technical discussion."
  }
}

function buildInputs(overrides: Partial<ComposePreparationIntelligenceInputs> = {}): ComposePreparationIntelligenceInputs {
  return {
    candidateProfile: buildCandidateProfile(),
    job: buildJob(),
    companyName: "Acme",
    missingSkills: [{ category: "GraphQL", detail: "No GraphQL experience found.", priority: "critical" }],
    interviewTopics: [{ topic: "GraphQL", likelihood: 4, reason: "x" }],
    transferableSkills: [{ from: "NestJS", to: "Node.js ecosystem", rationale: "x" }],
    preparationRoadmap: { tasks: [{ order: 1, action: "Review GraphQL", hoursEstimate: 2 }], totalHoursEstimate: 2 },
    requiredComparisons: [{ skill: "React", tier: "strong" }],
    preferredComparisons: [],
    attemptCount: 0,
    prepContent: { raw: RAW_PREP_CONTENT, attemptCount: 0 },
    perspectiveContent: { raw: RAW_PERSPECTIVE_CONTENT, attemptCount: 0 },
    ...overrides
  }
}

describe("composePreparationIntelligence", () => {
  it("groups Call A's interview questions into the categorized bank and derives the mock interview from them", () => {
    const result = composePreparationIntelligence(buildInputs())

    expect(result.interviewQuestions.technical).toHaveLength(2)
    expect(result.mockInterview.map((q) => q.difficulty)).toEqual(["Easy", "Hard"])
  })

  it("passes through Call B's narrative content untouched", () => {
    const result = composePreparationIntelligence(buildInputs())

    expect(result.recruiterPerspective).toEqual(RAW_PERSPECTIVE_CONTENT.recruiterPerspective)
    expect(result.hiringManagerPerspective).toEqual(RAW_PERSPECTIVE_CONTENT.hiringManagerPerspective)
    expect(result.resumeOptimization).toEqual(RAW_PERSPECTIVE_CONTENT.resumeOptimization)
    expect(result.companyResearch).toEqual(RAW_PERSPECTIVE_CONTENT.companyResearch)
  })

  it("degrades to empty question bank and empty mock interview when Call A failed (null)", () => {
    const result = composePreparationIntelligence(buildInputs({ prepContent: null }))

    expect(result.interviewQuestions).toEqual({ technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [] })
    expect(result.mockInterview).toEqual([])
    expect(result.learningResources).toEqual([])
  })

  it("degrades to null narrative fields and empty resumeOptimization when Call B failed (null)", () => {
    const result = composePreparationIntelligence(buildInputs({ perspectiveContent: null }))

    expect(result.recruiterPerspective).toBeNull()
    expect(result.hiringManagerPerspective).toBeNull()
    expect(result.companyResearch).toBeNull()
    expect(result.resumeOptimization).toEqual([])
  })

  it("always computes the deterministic fields regardless of whether either Groq call succeeded", () => {
    const result = composePreparationIntelligence(buildInputs({ prepContent: null, perspectiveContent: null }))

    expect(result.gapLearningOrder).toEqual([{ category: "GraphQL", detail: "No GraphQL experience found.", priority: "critical" }])
    expect(result.studyPlan.days.length).toBeGreaterThan(0)
    expect(result.preparationChecklist.length).toBeGreaterThan(0)
    expect(result.salaryReadiness.likelyLevel).toBe("Senior")
    expect(result.atsOptimization.coverage).toEqual({ matched: 1, total: 1 })
    expect(result.readiness.currentReadiness).toBeDefined()
  })
})
