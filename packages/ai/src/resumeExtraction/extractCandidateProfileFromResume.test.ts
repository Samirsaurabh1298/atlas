import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { Resume } from "@atlas/shared"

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

const { extractCandidateProfileFromResume } = await import("./extractCandidateProfileFromResume")

const RESUME: Resume = {
  filename: "resume.pdf",
  rawText: "Samir Saurabh\n\nExperience\nSenior Backend Engineer at Acme\n\nSkills\nTypeScript\nNode.js",
  name: "Samir Saurabh",
  experience: ["Senior Backend Engineer at Acme"],
  skills: ["TypeScript", "Node.js"],
  projects: [],
  education: [],
  certifications: []
}

const VALID_RESPONSE = {
  name: "Samir Saurabh",
  yearsOfExperience: 5,
  currentRole: "Senior Backend Engineer",
  previousCompanies: ["Acme"],
  education: [],
  primaryTechnologies: ["TypeScript", "Node.js"],
  secondaryTechnologies: [],
  frameworks: [],
  backendSkills: ["REST APIs"],
  frontendSkills: [],
  cloud: [],
  testing: [],
  databases: [],
  architecture: [],
  leadership: [],
  openSource: [],
  domainExperience: [],
  projects: ["Built a distributed job queue handling 1M+ events/day using Node.js and Redis."],
  certifications: []
}

describe("extractCandidateProfileFromResume", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-key")
    createCompletionMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("throws if GROQ_API_KEY is not set", async () => {
    vi.stubEnv("GROQ_API_KEY", "")
    await expect(extractCandidateProfileFromResume(RESUME)).rejects.toThrow(/GROQ_API_KEY/)
  })

  it("parses, validates, and returns a valid candidate profile", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(VALID_RESPONSE) } }] })

    const profile = await extractCandidateProfileFromResume(RESUME)

    expect(profile.name).toBe("Samir Saurabh")
    expect(profile.yearsOfExperience).toBe(5)
    expect(profile.primaryTechnologies).toEqual(["TypeScript", "Node.js"])
  })

  it("calls Groq with temperature 0 for consistency", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(VALID_RESPONSE) } }] })

    await extractCandidateProfileFromResume(RESUME)

    expect(createCompletionMock).toHaveBeenCalledWith(expect.objectContaining({ temperature: 0 }))
  })

  it("throws AI_PARSE_FAILURE when the response is not valid JSON", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: "not json" } }] })

    await expect(extractCandidateProfileFromResume(RESUME)).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })
  })

  it("throws AI_PARSE_FAILURE when the response fails schema validation", async () => {
    createCompletionMock.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify({ name: "Samir" }) } }]
    })

    await expect(extractCandidateProfileFromResume(RESUME)).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })
  })

  it("throws AI_TIMEOUT when the Groq client times out", async () => {
    createCompletionMock.mockRejectedValue(new FakeAPIConnectionTimeoutError("timed out"))

    await expect(extractCandidateProfileFromResume(RESUME)).rejects.toMatchObject({ code: "AI_TIMEOUT" })
  })
})
