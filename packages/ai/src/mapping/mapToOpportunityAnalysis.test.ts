import { describe, expect, it } from "vitest"
import type { OpportunityComparisonInput } from "@atlas/shared"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"
import { mapToOpportunityAnalysis, type MapToOpportunityAnalysisMeta } from "./mapToOpportunityAnalysis"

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
    primaryTechnologies: ["Node.js"],
    secondaryTechnologies: [],
    frameworks: ["NestJS"],
    backendSkills: ["REST APIs"],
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
    requiredSkills: ["Node.js", "MongoDB"],
    preferredSkills: [],
    location: "Remote",
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: [],
    industry: "Fintech"
  },
  company: { name: "Acme" }
}

function buildRaw(overrides: Partial<RawRecommendation> = {}): RawRecommendation {
  return {
    recommendation: "Apply",
    recommendationExplanation: {
      strongestEvidence: "Your Node.js experience aligns well.",
      mostImportantGap: "MongoDB is the only meaningful gap."
    },
    strengths: ["Strength one", "Strength two", "Strength three"],
    gaps: [
      { category: "MongoDB", detail: "No MongoDB experience found." },
      { category: "GraphQL", detail: "No GraphQL experience found." },
      { category: "Docker", detail: "No Docker experience found." }
    ],
    applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
    preparationRoadmap: [
      { action: "Review MongoDB", hoursEstimate: 2 },
      { action: "Practice system design", hoursEstimate: 3 }
    ],
    interviewTopics: [{ topic: "Node.js Architecture" }, { topic: "MongoDB" }, { topic: "System Design" }],
    ...overrides
  }
}

function buildMeta(overrides: Partial<MapToOpportunityAnalysisMeta> = {}): MapToOpportunityAnalysisMeta {
  return {
    requiredComparisons: [
      { skill: "Node.js", tier: "strong" },
      { skill: "MongoDB", tier: "missing" }
    ],
    preferredComparisons: [],
    attemptCount: 0,
    ...overrides
  }
}

describe("mapToOpportunityAnalysis", () => {
  it("carries company/job/resume through from the input, not the AI response", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.company).toBe(input.company)
    expect(analysis.job).toBe(input.job)
    expect(analysis.resume).toBe(input.resume)
  })

  it("lowercases the recommendation value", () => {
    expect(mapToOpportunityAnalysis(buildRaw(), input, buildMeta()).recommendation.value).toBe("apply")
    expect(mapToOpportunityAnalysis(buildRaw({ recommendation: "Skip" }), input, buildMeta()).recommendation.value).toBe(
      "skip"
    )
  })

  it("composes recommendation.reasoning from strongestEvidence and mostImportantGap", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.recommendation.reasoning).toBe(
      "Your Node.js experience aligns well. MongoDB is the only meaningful gap."
    )
  })

  it("derives recommendation.confidence from the calculated confidence breakdown's band, not an AI number", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.recommendation.confidence).toBe(analysis.confidenceBreakdown.band)
  })

  it("passes through applicationEffort fields", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.preparationEffort).toBe("Low")
    expect(analysis.prepTime).toBe("2-4 Hours")
    expect(analysis.interviewRounds).toBe("Likely 4")
  })

  it("passes through strengths as-is", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.strengths).toEqual(["Strength one", "Strength two", "Strength three"])
  })

  it("computes interview-topic likelihood and reason deterministically from the job — never from the AI — sorted most-likely first", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.interviewTopics).toEqual([
      { topic: "Node.js Architecture", likelihood: 4, reason: "the job explicitly emphasizes Node.js." },
      { topic: "MongoDB", likelihood: 4, reason: "the job explicitly emphasizes MongoDB." },
      {
        topic: "System Design",
        likelihood: 1,
        reason: "no strong signal was found for this topic in the job description."
      }
    ])
  })

  it("prioritizes gaps deterministically via prioritizeGaps, attaching a priority to each", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    const mongoGap = analysis.missingSkills.find((g) => g.category === "MongoDB")
    expect(mongoGap?.priority).toBe("critical")
  })

  it("builds the preparation roadmap and mirrors its actions into nextBestAction for backward compatibility", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.preparationRoadmap.tasks.map((t) => t.action)).toEqual(["Review MongoDB", "Practice system design"])
    expect(analysis.preparationRoadmap.totalHoursEstimate).toBe(5)
    expect(analysis.nextBestAction).toEqual(["Review MongoDB", "Practice system design"])
  })

  it("generates skill evidence for each required-skill comparison", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.skillEvidence).toEqual([
      { skill: "Node.js", tier: "strong", evidence: "Node.js", sourceField: "primaryTechnologies" },
      { skill: "MongoDB", tier: "missing", evidence: null, sourceField: null }
    ])
  })

  it("detects transferable skills from the candidate profile and job", () => {
    const analysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta())
    expect(analysis.transferableSkills).toEqual([
      expect.objectContaining({ from: "NestJS", to: "Node.js ecosystem" })
    ])
  })

  it("derives overallFit from the calculated score directly, the same way regardless of Apply/Skip — a Skip verdict never inverts a genuinely strong fit into 'weak', and never inflates a genuinely weak fit into 'good'", () => {
    const strongMeta = buildMeta({
      requiredComparisons: [{ skill: "Node.js", tier: "strong" }],
      preferredComparisons: []
    })
    const weakMeta = buildMeta({
      requiredComparisons: [{ skill: "Node.js", tier: "missing" }],
      preferredComparisons: []
    })

    const strongFitAnalysis = mapToOpportunityAnalysis(buildRaw({ recommendation: "Skip" }), input, strongMeta)
    const weakFitAnalysis = mapToOpportunityAnalysis(buildRaw({ recommendation: "Skip" }), input, weakMeta)

    expect(strongFitAnalysis.overallFit).toBe(
      mapToOpportunityAnalysis(buildRaw({ recommendation: "Apply" }), input, strongMeta).overallFit
    )
    expect(weakFitAnalysis.overallFit).toBe(
      mapToOpportunityAnalysis(buildRaw({ recommendation: "Apply" }), input, weakMeta).overallFit
    )
    expect(weakFitAnalysis.overallFit).not.toBe(strongFitAnalysis.overallFit)
  })

  it("feeds the retry attempt count into the confidence breakdown's provider-reliability factor", () => {
    const cleanAnalysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta({ attemptCount: 0 }))
    const retriedAnalysis = mapToOpportunityAnalysis(buildRaw(), input, buildMeta({ attemptCount: 2 }))

    const reliability = (a: typeof cleanAnalysis) =>
      a.confidenceBreakdown.factors.find((f) => f.factor === "Provider reliability")?.score

    expect(reliability(cleanAnalysis)).toBe(100)
    expect(reliability(retriedAnalysis)).toBe(30)
  })
})
