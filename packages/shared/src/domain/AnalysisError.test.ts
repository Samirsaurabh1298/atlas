import { describe, expect, it } from "vitest"
import { AnalysisError, ANALYSIS_ERROR_MESSAGES, AnalysisErrorCodeSchema } from "./AnalysisError"

describe("AnalysisErrorCodeSchema", () => {
  it("accepts every known error code", () => {
    for (const code of Object.keys(ANALYSIS_ERROR_MESSAGES)) {
      expect(AnalysisErrorCodeSchema.safeParse(code).success).toBe(true)
    }
  })

  it("rejects unknown codes", () => {
    expect(AnalysisErrorCodeSchema.safeParse("SOMETHING_ELSE").success).toBe(false)
  })
})

describe("AnalysisError", () => {
  it("defaults its message to the friendly copy for the code", () => {
    const error = new AnalysisError("INVALID_URL")
    expect(error.code).toBe("INVALID_URL")
    expect(error.message).toBe(ANALYSIS_ERROR_MESSAGES.INVALID_URL)
    expect(error.name).toBe("AnalysisError")
  })

  it("allows overriding the message while keeping the code", () => {
    const error = new AnalysisError("AI_PARSE_FAILURE", "custom detail")
    expect(error.code).toBe("AI_PARSE_FAILURE")
    expect(error.message).toBe("custom detail")
  })

  it("is a real Error instance", () => {
    expect(new AnalysisError("AI_TIMEOUT")).toBeInstanceOf(Error)
  })
})
