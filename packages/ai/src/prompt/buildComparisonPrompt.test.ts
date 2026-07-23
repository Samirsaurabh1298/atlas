import { describe, expect, it } from "vitest"
import type { OpportunityComparisonInput } from "@atlas/shared"
import { buildComparisonPrompt } from "./buildComparisonPrompt"

const input: OpportunityComparisonInput = {
  resume: {
    filename: "resume.pdf",
    rawText: "raw",
    name: "Samir Saurabh",
    experience: ["Senior Backend Engineer at Acme"],
    skills: ["TypeScript", "Node.js"],
    projects: ["Analytics dashboard"],
    education: ["B.Tech Computer Science"],
    certifications: ["AWS Certified Solutions Architect"]
  },
  candidateProfile: {
    name: "Samir Saurabh",
    yearsOfExperience: 5,
    currentRole: "Senior Backend Engineer",
    previousCompanies: ["Acme"],
    education: ["B.Tech Computer Science"],
    primaryTechnologies: ["TypeScript", "Node.js"],
    secondaryTechnologies: [],
    frameworks: [],
    backendSkills: ["Distributed systems"],
    frontendSkills: [],
    cloud: [],
    testing: [],
    databases: [],
    architecture: [],
    leadership: [],
    openSource: [],
    domainExperience: [],
    projects: ["Built an analytics dashboard serving 10k+ daily users"],
    certifications: ["AWS Certified Solutions Architect"]
  },
  job: {
    title: "Senior Backend Engineer",
    url: "https://boards.greenhouse.io/acme/jobs/1",
    responsibilities: ["Design distributed systems"],
    requiredSkills: ["TypeScript", "Kubernetes"],
    preferredSkills: ["GraphQL"],
    location: "Remote",
    remoteType: "Remote",
    employmentType: "Full-time",
    seniority: "Senior",
    experienceRequired: "5+ years",
    benefits: ["Health insurance"],
    industry: "Fintech"
  },
  company: { name: "Acme" }
}

describe("buildComparisonPrompt", () => {
  it("includes a system message with the hiring-manager persona, recommendation instructions, and JSON schema", () => {
    const { messages } = buildComparisonPrompt(input)
    const [systemMessage] = messages
    expect(systemMessage?.role).toBe("system")
    expect(systemMessage?.content).toContain("experienced engineering hiring manager")
    expect(systemMessage?.content).toContain("PERSONALIZED NEXT ACTIONS")
    expect(systemMessage?.content).toContain("ONLY a single valid JSON object")
    expect(systemMessage?.content).toContain("applicationEffort")
  })

  it("includes the candidate profile data in the user message", () => {
    const {
      messages: [, userMessage]
    } = buildComparisonPrompt(input)
    expect(userMessage?.role).toBe("user")
    expect(userMessage?.content).toContain("CANDIDATE PROFILE")
    expect(userMessage?.content).toContain("Samir Saurabh")
    expect(userMessage?.content).toContain("Senior Backend Engineer")
  })

  it("includes the job context data in the user message", () => {
    const {
      messages: [, userMessage]
    } = buildComparisonPrompt(input)
    expect(userMessage?.content).toContain("JOB CONTEXT")
    expect(userMessage?.content).toContain("Acme")
    expect(userMessage?.content).toContain("Fintech")
  })

  it("includes a deterministically-computed skill comparison in the user message", () => {
    const {
      messages: [, userMessage]
    } = buildComparisonPrompt(input)
    expect(userMessage?.content).toContain("SKILL COMPARISON")
    // TypeScript is in the candidate's primaryTechnologies -> strong match
    expect(userMessage?.content).toContain("Strong Match")
    // Kubernetes has no match anywhere in the candidate profile -> missing
    expect(userMessage?.content).toContain("Missing")
  })

  it("also returns the computed skill comparisons directly, so callers can reuse them without recomputing", () => {
    const { requiredComparisons } = buildComparisonPrompt(input)
    expect(requiredComparisons).toEqual([
      { skill: "TypeScript", tier: "strong" },
      { skill: "Kubernetes", tier: "missing" }
    ])
  })
})
