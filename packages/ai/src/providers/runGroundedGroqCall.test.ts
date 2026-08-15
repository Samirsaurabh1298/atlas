import { describe, expect, it, vi } from "vitest"
import { z } from "zod"
import { runGroundedGroqCall } from "./runGroundedGroqCall"

const schema = z.object({ value: z.string().min(1) })

function fakeClient(createMock: ReturnType<typeof vi.fn>) {
  return { chat: { completions: { create: createMock } } } as unknown as Parameters<typeof runGroundedGroqCall>[0]["client"]
}

function mockResponse(body: unknown) {
  return { choices: [{ message: { content: JSON.stringify(body) } }] }
}

describe("runGroundedGroqCall", () => {
  it("returns the parsed raw value and attempt count 0 when the first response grounds", async () => {
    const create = vi.fn().mockResolvedValue(mockResponse({ value: "ok" }))

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: () => ({ valid: true, issues: [] }),
      buildCorrectivePrompt: () => ({ role: "user", content: "fix it" }),
      maxRetries: 2
    })

    expect(result).toEqual({ raw: { value: "ok" }, attemptCount: 0 })
    expect(create).toHaveBeenCalledTimes(1)
  })

  it("retries with the corrective prompt and succeeds on the second attempt", async () => {
    const create = vi.fn().mockResolvedValueOnce(mockResponse({ value: "bad" })).mockResolvedValueOnce(mockResponse({ value: "good" }))
    let verifyCallCount = 0

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: (raw) => {
        verifyCallCount += 1
        return { valid: raw.value === "good", issues: raw.value === "good" ? [] : [{ field: "value", index: 0, reason: "bad" }] }
      },
      buildCorrectivePrompt: (issues) => ({ role: "user", content: `fix: ${issues[0]?.reason}` }),
      maxRetries: 2
    })

    expect(result).toEqual({ raw: { value: "good" }, attemptCount: 1 })
    expect(create).toHaveBeenCalledTimes(2)
    expect(verifyCallCount).toBe(2)
  })

  it("returns null (never throws) once retries are exhausted", async () => {
    const create = vi.fn().mockResolvedValue(mockResponse({ value: "always bad" }))

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: () => ({ valid: false, issues: [{ field: "value", index: 0, reason: "never grounds" }] }),
      buildCorrectivePrompt: () => ({ role: "user", content: "fix it" }),
      maxRetries: 2
    })

    expect(result).toBeNull()
    // 1 initial attempt + 2 retries = 3 total calls
    expect(create).toHaveBeenCalledTimes(3)
  })

  it("returns null (never throws) when the response isn't valid JSON", async () => {
    const create = vi.fn().mockResolvedValue({ choices: [{ message: { content: "not json" } }] })

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: () => ({ valid: true, issues: [] }),
      buildCorrectivePrompt: () => ({ role: "user", content: "fix it" }),
      maxRetries: 2
    })

    expect(result).toBeNull()
    expect(create).toHaveBeenCalledTimes(1)
  })

  it("returns null (never throws) when the response fails schema validation", async () => {
    const create = vi.fn().mockResolvedValue(mockResponse({ value: 42 }))

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: () => ({ valid: true, issues: [] }),
      buildCorrectivePrompt: () => ({ role: "user", content: "fix it" }),
      maxRetries: 2
    })

    expect(result).toBeNull()
    expect(create).toHaveBeenCalledTimes(1)
  })

  it("returns null (never throws) when the client itself throws", async () => {
    const create = vi.fn().mockRejectedValue(new Error("network error"))

    const result = await runGroundedGroqCall({
      client: fakeClient(create),
      model: "test-model",
      initialMessages: [{ role: "system", content: "system" }],
      schema,
      verify: () => ({ valid: true, issues: [] }),
      buildCorrectivePrompt: () => ({ role: "user", content: "fix it" }),
      maxRetries: 2
    })

    expect(result).toBeNull()
  })
})
