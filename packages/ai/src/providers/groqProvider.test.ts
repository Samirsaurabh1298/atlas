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

// requiredComparisons for this input tiers "React" as strong (candidate has it in
// primaryTechnologies), so selectSkillsNeedingResources() returns [] — no learning resources
// needed, which keeps this fixture simple while still exercising the interview-question path.
const VALID_PREP_CONTENT_RESPONSE = {
  interviewQuestions: [
    {
      category: "Technical",
      question: "How would you optimize a slow-rendering React component?",
      difficulty: "Medium",
      whyAsked: "Tests React performance depth.",
      whatTheyExpect: "Discussion of memoization and render profiling."
    },
    {
      category: "Technical",
      question: "Explain React's reconciliation process.",
      difficulty: "Easy",
      whyAsked: "Tests React fundamentals.",
      whatTheyExpect: "A clear, accurate explanation."
    },
    {
      category: "Behavioral",
      question: "Tell me about a time you disagreed with a teammate.",
      difficulty: "Easy",
      whyAsked: "Tests collaboration skills.",
      whatTheyExpect: "A concrete conflict-resolution example."
    },
    {
      category: "Behavioral",
      question: "Describe a project you owned end to end.",
      difficulty: "Medium",
      whyAsked: "Tests ownership.",
      whatTheyExpect: "A clear ownership narrative."
    },
    {
      category: "System Design",
      question: "How would you architect state management for a large React application?",
      difficulty: "Hard",
      whyAsked: "Tests React architecture depth for a Senior Backend Engineer.",
      whatTheyExpect: "Discussion of state-management tradeoffs."
    },
    {
      category: "System Design",
      question: "Design a scalable React-based dashboard for Acme.",
      difficulty: "Hard",
      whyAsked: "Tests system design skills relevant to Acme's stack.",
      whatTheyExpect: "A reasoned architecture with tradeoffs."
    },
    {
      category: "Coding",
      question: "Implement a debounced input handler in React.",
      difficulty: "Medium",
      whyAsked: "Tests React coding fundamentals.",
      whatTheyExpect: "A working, idiomatic implementation."
    },
    {
      category: "Coding",
      question: "Write a custom React hook for data fetching.",
      difficulty: "Hard",
      whyAsked: "Tests React hooks proficiency.",
      whatTheyExpect: "A clean, reusable custom hook."
    },
    {
      category: "Company-specific",
      question: "Why do you want to work at Acme?",
      difficulty: "Easy",
      whyAsked: "Tests motivation for joining Acme specifically.",
      whatTheyExpect: "A genuine, specific answer about Acme."
    },
    {
      category: "Company-specific",
      question: "What do you know about Acme's engineering culture?",
      difficulty: "Medium",
      whyAsked: "Tests company research on Acme.",
      whatTheyExpect: "An informed answer about Acme."
    }
  ],
  learningResources: []
}

const VALID_PERSPECTIVE_RESPONSE = {
  recruiterPerspective: {
    concerns: ["Fewer years of experience than some Senior Backend Engineer postings expect."],
    strengths: ["Strong React production experience aligns with the role."],
    confidenceBuilders: ["Prepare specific examples of React work to discuss in screening."]
  },
  hiringManagerPerspective: {
    wouldInterview: true,
    reasoning: "The candidate's React experience aligns with the Senior Backend Engineer role at Acme.",
    concerns: ["Resume doesn't detail backend-specific React integration work."],
    strengths: ["React experience directly matches the role's required skill."],
    questionsTheyWouldAsk: [
      "Can you walk me through your React experience?",
      "How have you used React in a backend-facing capacity?"
    ]
  },
  resumeOptimization: [
    {
      type: "emphasize_skill",
      suggestion: "Emphasize your React experience more prominently.",
      rationale: "The Senior Backend Engineer role at Acme lists React as a required skill."
    },
    {
      type: "add_keyword",
      suggestion: "Make sure 'React' appears explicitly and prominently.",
      rationale: "React is the job's required skill."
    },
    {
      type: "highlight_experience",
      suggestion: "Highlight your experience as a Senior Backend Engineer.",
      rationale: "Matches the candidate's current role."
    }
  ],
  companyResearch: {
    overview: "Acme is known for engineering-driven products.",
    engineeringCulture: "Acme is historically associated with a collaborative engineering culture.",
    likelyTechStack: ["React", "Node.js"],
    productsAndFocus: "Acme commonly focuses on software products for its industry.",
    whatToExpectInInterviews: "Expect a technical discussion centered on React and backend engineering."
  }
}

function mockResponse(body: unknown) {
  return { choices: [{ message: { content: JSON.stringify(body) } }] }
}

interface CompletionArgs {
  messages: Array<{ content: string }>
}

function isRecommendationCall(args: CompletionArgs): boolean {
  return args.messages[0]?.content.includes("recommendationExplanation") ?? false
}

function isPrepContentCall(args: CompletionArgs): boolean {
  return args.messages[0]?.content.includes("interviewQuestions") ?? false
}

// Every call succeeds on the first attempt, fully grounded — the default happy path.
function installHappyPathMock(recommendationResponse: unknown = VALID_RAW_RESPONSE) {
  createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
    if (isRecommendationCall(args)) return mockResponse(recommendationResponse)
    if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
    return mockResponse(VALID_PERSPECTIVE_RESPONSE)
  })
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
    installHappyPathMock()

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(result.company).toBe(input.company)
  })

  it("calls Groq with temperature 0 for consistency", async () => {
    installHappyPathMock()

    await groqProvider.generateOpportunityAnalysis(input)

    expect(createCompletionMock).toHaveBeenCalledWith(expect.objectContaining({ temperature: 0 }))
  })

  it("fires the recommendation call and both new preparation-content calls in parallel, not sequentially", async () => {
    installHappyPathMock()

    await groqProvider.generateOpportunityAnalysis(input)

    // 1 recommendation call + 1 Call A (interview/learning) + 1 Call B (perspective) — all in one
    // Promise.all, none of them waiting on another's result.
    expect(createCompletionMock).toHaveBeenCalledTimes(3)
  })

  it("throws AI_PARSE_FAILURE when the recommendation response is not valid JSON", async () => {
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return { choices: [{ message: { content: "not json" } }] }
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })
  })

  it("throws AI_PARSE_FAILURE immediately (no retry) when the recommendation response fails schema validation", async () => {
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return mockResponse({ recommendation: "Maybe" })
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })

    const recommendationCalls = createCompletionMock.mock.calls.filter(([args]) => isRecommendationCall(args))
    expect(recommendationCalls).toHaveLength(1)
  })

  it("throws AI_TIMEOUT when the Groq client times out on the recommendation call", async () => {
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) throw new FakeAPIConnectionTimeoutError("timed out")
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({ code: "AI_TIMEOUT" })
  })

  it("retries the recommendation call with a corrective prompt when it fails verification, and accepts the corrected second response", async () => {
    let recommendationAttempt = 0
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) {
        recommendationAttempt += 1
        return mockResponse(recommendationAttempt === 1 ? UNGROUNDED_RAW_RESPONSE : VALID_RAW_RESPONSE)
      }
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(recommendationAttempt).toBe(2)

    const recommendationCalls = createCompletionMock.mock.calls.filter(([args]) => isRecommendationCall(args))
    const secondCallMessages = recommendationCalls[1]?.[0]?.messages as Array<{ content: string }>
    expect(secondCallMessages.at(-1)?.content).toContain("Kubernetes")
  })

  it("feeds the retry count into the confidence breakdown's provider-reliability factor", async () => {
    let recommendationAttempt = 0
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) {
        recommendationAttempt += 1
        return mockResponse(recommendationAttempt === 1 ? UNGROUNDED_RAW_RESPONSE : VALID_RAW_RESPONSE)
      }
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.confidenceBreakdown.factors.find((f) => f.factor === "Provider reliability")?.score).toBe(60)
  })

  it("throws AI_PARSE_FAILURE after exhausting all recommendation verification retries", async () => {
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return mockResponse(UNGROUNDED_RAW_RESPONSE)
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    await expect(groqProvider.generateOpportunityAnalysis(input)).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })

    // 1 initial attempt + 2 retries = 3 total recommendation calls
    const recommendationCalls = createCompletionMock.mock.calls.filter(([args]) => isRecommendationCall(args))
    expect(recommendationCalls).toHaveLength(3)
  })
})

describe("groqProvider.generateOpportunityAnalysis — preparation intelligence", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-key")
    createCompletionMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("composes a full preparationIntelligence object when both new calls ground on the first attempt", async () => {
    installHappyPathMock()

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.preparationIntelligence.interviewQuestions.technical.length).toBeGreaterThan(0)
    expect(result.preparationIntelligence.mockInterview.length).toBeGreaterThan(0)
    expect(result.preparationIntelligence.recruiterPerspective).not.toBeNull()
    expect(result.preparationIntelligence.hiringManagerPerspective).not.toBeNull()
    expect(result.preparationIntelligence.companyResearch).not.toBeNull()
    expect(result.preparationIntelligence.salaryReadiness.likelyLevel).toBe("Senior")
    expect(result.preparationIntelligence.readiness.currentReadiness).toBeDefined()
  })

  it("degrades gracefully when Call A (interview/learning content) never grounds, without failing the whole analysis", async () => {
    const ungroundedPrepContent = {
      ...VALID_PREP_CONTENT_RESPONSE,
      interviewQuestions: VALID_PREP_CONTENT_RESPONSE.interviewQuestions.map((question) => ({
        ...question,
        question: "Tell me about the Kubernetes migration at a company that never mentioned Kubernetes."
      }))
    }
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return mockResponse(VALID_RAW_RESPONSE)
      if (isPrepContentCall(args)) return mockResponse(ungroundedPrepContent)
      return mockResponse(VALID_PERSPECTIVE_RESPONSE)
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(result.preparationIntelligence.interviewQuestions).toEqual({
      technical: [],
      behavioral: [],
      systemDesign: [],
      coding: [],
      companySpecific: []
    })
    expect(result.preparationIntelligence.mockInterview).toEqual([])
  })

  it("degrades gracefully when Call B (perspective content) never grounds, without failing the whole analysis", async () => {
    const ungroundedPerspective = {
      ...VALID_PERSPECTIVE_RESPONSE,
      companyResearch: {
        ...VALID_PERSPECTIVE_RESPONSE.companyResearch,
        overview: "Acme recently pivoted its entire engineering organization this year."
      }
    }
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return mockResponse(VALID_RAW_RESPONSE)
      if (isPrepContentCall(args)) return mockResponse(VALID_PREP_CONTENT_RESPONSE)
      return mockResponse(ungroundedPerspective)
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.recommendation.value).toBe("apply")
    expect(result.preparationIntelligence.recruiterPerspective).toBeNull()
    expect(result.preparationIntelligence.hiringManagerPerspective).toBeNull()
    expect(result.preparationIntelligence.companyResearch).toBeNull()
    expect(result.preparationIntelligence.resumeOptimization).toEqual([])
  })

  it("always computes the fully-deterministic preparation fields, even when both new calls fail outright", async () => {
    createCompletionMock.mockImplementation(async (args: CompletionArgs) => {
      if (isRecommendationCall(args)) return mockResponse(VALID_RAW_RESPONSE)
      return { choices: [{ message: { content: "not json" } }] }
    })

    const result = await groqProvider.generateOpportunityAnalysis(input)

    expect(result.preparationIntelligence.gapLearningOrder.length).toBeGreaterThan(0)
    expect(result.preparationIntelligence.studyPlan.days.length).toBeGreaterThan(0)
    expect(result.preparationIntelligence.preparationChecklist.length).toBeGreaterThan(0)
    expect(result.preparationIntelligence.atsOptimization.coverage.total).toBeGreaterThan(0)
    expect(result.preparationIntelligence.salaryReadiness.likelyLevel).toBe("Senior")
  })
})
