import { describe, expect, it } from "vitest"
import type { OpportunityComparisonInput } from "@atlas/shared"
import type { RawRecommendation } from "../validation/rawRecommendationSchema"
import { verifyRecommendation } from "./verifyRecommendation"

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
    projects: ["Built a distributed job queue"],
    certifications: []
  },
  job: {
    title: "Senior Backend Engineer",
    url: "https://example.com",
    responsibilities: ["Own our GraphQL API layer"],
    requiredSkills: ["React", "MongoDB"],
    preferredSkills: ["AWS Lambda"],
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
      strongestEvidence: "Your React experience aligns well.",
      mostImportantGap: "MongoDB is the only meaningful gap."
    },
    strengths: ["Production React experience", "NestJS backend experience", "Built distributed systems"],
    gaps: [
      { category: "MongoDB", detail: "No MongoDB experience found." },
      { category: "AWS Lambda", detail: "No serverless experience found." },
      { category: "React", detail: "Placeholder gap for test symmetry." }
    ],
    applicationEffort: { level: "Low", prepTime: "2-4 Hours", interviewRounds: "Likely 4" },
    preparationRoadmap: [
      { action: "Review MongoDB fundamentals", hoursEstimate: 2 },
      { action: "Practice AWS Lambda basics", hoursEstimate: 1 }
    ],
    interviewTopics: [
      { topic: "React Architecture", likelihood: 5, reason: "The role centers on React." },
      { topic: "GraphQL API design", likelihood: 4, reason: "Responsibilities call for GraphQL ownership." },
      { topic: "MongoDB", likelihood: 3, reason: "Listed as a required skill." }
    ],
    ...overrides
  }
}

describe("verifyRecommendation", () => {
  it("passes a fully-grounded response with no issues", () => {
    expect(verifyRecommendation(buildRaw(), input)).toEqual({ valid: true, issues: [] })
  })

  it("flags a gap whose category doesn't trace to any required or preferred job skill", () => {
    const raw = buildRaw({
      gaps: [
        { category: "Salesforce Administration", detail: "Not mentioned." },
        { category: "AWS Lambda", detail: "No serverless experience found." },
        { category: "React", detail: "Placeholder gap for test symmetry." }
      ]
    })

    const result = verifyRecommendation(raw, input)
    expect(result.valid).toBe(false)
    expect(result.issues).toEqual([expect.objectContaining({ field: "gap", index: 0 })])
  })

  it("flags a strength that doesn't trace to anything in the candidate's profile", () => {
    const raw = buildRaw({
      strengths: ["Expert-level Kubernetes administration", "NestJS backend experience", "Built distributed systems"]
    })

    const result = verifyRecommendation(raw, input)
    expect(result.valid).toBe(false)
    expect(result.issues).toEqual([expect.objectContaining({ field: "strength", index: 0 })])
  })

  it("flags an interview topic that doesn't trace to the job context", () => {
    const raw = buildRaw({
      interviewTopics: [
        { topic: "Astrophysics fundamentals", likelihood: 3, reason: "invented" },
        { topic: "GraphQL API design", likelihood: 4, reason: "Responsibilities call for GraphQL ownership." },
        { topic: "MongoDB", likelihood: 3, reason: "Listed as a required skill." }
      ]
    })

    const result = verifyRecommendation(raw, input)
    expect(result.valid).toBe(false)
    expect(result.issues).toEqual([expect.objectContaining({ field: "interviewTopic", index: 0 })])
  })

  it("reports every simultaneous issue, not just the first", () => {
    const raw = buildRaw({
      strengths: ["Expert-level Kubernetes administration", "NestJS backend experience", "Built distributed systems"],
      gaps: [
        { category: "Salesforce Administration", detail: "Not mentioned." },
        { category: "AWS Lambda", detail: "No serverless experience found." },
        { category: "React", detail: "Placeholder gap for test symmetry." }
      ]
    })

    const result = verifyRecommendation(raw, input)
    expect(result.valid).toBe(false)
    expect(result.issues).toHaveLength(2)
    expect(result.issues.map((i) => i.field).sort()).toEqual(["gap", "strength"])
  })
})
