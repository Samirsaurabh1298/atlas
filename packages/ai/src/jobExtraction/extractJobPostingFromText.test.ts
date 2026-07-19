import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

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

const { extractJobPostingFromText } = await import("./extractJobPostingFromText")

const VALID_RESPONSE = {
  company: "Acme",
  title: "Senior Backend Engineer",
  responsibilities: ["Design distributed systems"],
  requiredSkills: ["TypeScript"],
  preferredSkills: ["Kubernetes"],
  location: "Remote",
  employmentType: "Full-time",
  experienceRequired: "5+ years"
}

describe("extractJobPostingFromText", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-key")
    createCompletionMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("structures raw page text into company + job", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(VALID_RESPONSE) } }] })

    const result = await extractJobPostingFromText({
      url: "https://example.com/careers/1",
      text: "We are Acme, hiring a Senior Backend Engineer..."
    })

    expect(result.company).toEqual({ name: "Acme" })
    expect(result.job.title).toBe("Senior Backend Engineer")
    expect(result.job.url).toBe("https://example.com/careers/1")
    expect(result.job.requiredSkills).toEqual(["TypeScript"])
  })

  it("throws AI_PARSE_FAILURE on malformed JSON", async () => {
    createCompletionMock.mockResolvedValue({ choices: [{ message: { content: "not json" } }] })

    await expect(
      extractJobPostingFromText({ url: "https://example.com", text: "some text" })
    ).rejects.toMatchObject({ code: "AI_PARSE_FAILURE" })
  })

  it("throws AI_TIMEOUT when the Groq client times out", async () => {
    createCompletionMock.mockRejectedValue(new FakeAPIConnectionTimeoutError("timed out"))

    await expect(
      extractJobPostingFromText({ url: "https://example.com", text: "some text" })
    ).rejects.toMatchObject({ code: "AI_TIMEOUT" })
  })
})
