import { describe, expect, it } from "vitest"
import type { CandidateProfile, Job } from "@atlas/shared"
import { detectTransferableSkills } from "./detectTransferableSkills"

function buildCandidateProfile(overrides: Partial<CandidateProfile> = {}): CandidateProfile {
  return {
    name: "Samir Saurabh",
    yearsOfExperience: 5,
    currentRole: "Senior Engineer",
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
    certifications: [],
    ...overrides
  }
}

function buildJob(overrides: Partial<Job> = {}): Job {
  return {
    title: "Senior Engineer",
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
    industry: "",
    ...overrides
  }
}

describe("detectTransferableSkills", () => {
  it("credits NestJS -> Node.js ecosystem when the job mentions Node.js", () => {
    const profile = buildCandidateProfile({ frameworks: ["NestJS"] })
    const job = buildJob({ requiredSkills: ["Node.js"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "NestJS", to: "Node.js ecosystem" })
    ])
  })

  it("credits Redux Toolkit -> State Management when the job mentions state management", () => {
    const profile = buildCandidateProfile({ secondaryTechnologies: ["Redux Toolkit"] })
    const job = buildJob({ responsibilities: ["Own state management across the app"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "Redux Toolkit", to: "State Management" })
    ])
  })

  it("credits TanStack Query -> Server State when the job mentions server state", () => {
    const profile = buildCandidateProfile({ secondaryTechnologies: ["TanStack Query"] })
    const job = buildJob({ preferredSkills: ["Server state management experience"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "TanStack Query", to: "Server State" })
    ])
  })

  it("credits Webpack -> Frontend Build Systems when the job mentions bundler/build tooling", () => {
    const profile = buildCandidateProfile({ primaryTechnologies: ["Webpack"] })
    const job = buildJob({ requiredSkills: ["Experience configuring a module bundler"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "Webpack", to: "Frontend Build Systems" })
    ])
  })

  it("credits Core Web Vitals -> Frontend Performance when the job mentions performance", () => {
    const profile = buildCandidateProfile({ frontendSkills: ["Core Web Vitals"] })
    const job = buildJob({ responsibilities: ["Improve site performance"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "Core Web Vitals", to: "Frontend Performance" })
    ])
  })

  it("credits SSR -> Rendering Architecture when the job mentions rendering", () => {
    const profile = buildCandidateProfile({ frontendSkills: ["SSR"] })
    const job = buildJob({ responsibilities: ["Own our server side rendering architecture"] })

    expect(detectTransferableSkills(profile, job)).toEqual([
      expect.objectContaining({ from: "SSR", to: "Rendering Architecture" })
    ])
  })

  it("does not credit a rule when the candidate lacks the underlying skill", () => {
    const profile = buildCandidateProfile()
    const job = buildJob({ requiredSkills: ["Node.js"] })

    expect(detectTransferableSkills(profile, job)).toEqual([])
  })

  it("does not credit a rule when the job never mentions the target ecosystem", () => {
    const profile = buildCandidateProfile({ frameworks: ["NestJS"] })
    const job = buildJob({ requiredSkills: ["Sales", "CRM"] })

    expect(detectTransferableSkills(profile, job)).toEqual([])
  })

  it("can surface multiple transferable skills at once when several rules fire", () => {
    const profile = buildCandidateProfile({ frameworks: ["NestJS"], frontendSkills: ["SSR"] })
    const job = buildJob({ requiredSkills: ["Node.js"], responsibilities: ["Own server side rendering"] })

    const result = detectTransferableSkills(profile, job)
    expect(result.map((r) => r.from).sort()).toEqual(["NestJS", "SSR"])
  })
})
