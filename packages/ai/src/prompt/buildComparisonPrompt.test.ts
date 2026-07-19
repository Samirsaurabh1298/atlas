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
  job: {
    title: "Senior Backend Engineer",
    url: "https://boards.greenhouse.io/acme/jobs/1",
    responsibilities: ["Design distributed systems"],
    requiredSkills: ["TypeScript", "Distributed systems"],
    preferredSkills: ["Kubernetes"],
    location: "Remote",
    employmentType: "Full-time",
    experienceRequired: "5+ years"
  },
  company: { name: "Acme" }
}

describe("buildComparisonPrompt", () => {
  it("includes a system message instructing strict JSON output", () => {
    const [systemMessage] = buildComparisonPrompt(input)
    expect(systemMessage.role).toBe("system")
    expect(systemMessage.content).toContain("ONLY a single valid JSON object")
    expect(systemMessage.content).toContain("recommendation")
    expect(systemMessage.content).toContain("applicationEffort")
  })

  it("serializes the resume and job data into the user message", () => {
    const [, userMessage] = buildComparisonPrompt(input)
    expect(userMessage.role).toBe("user")
    const payload = JSON.parse(userMessage.content)
    expect(payload.resume.name).toBe("Samir Saurabh")
    expect(payload.resume.skills).toEqual(["TypeScript", "Node.js"])
    expect(payload.job.company).toBe("Acme")
    expect(payload.job.title).toBe("Senior Backend Engineer")
    expect(payload.job.requiredSkills).toEqual(["TypeScript", "Distributed systems"])
  })
})
