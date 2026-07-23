import { afterEach, describe, expect, it, vi } from "vitest"
import { debugLog } from "./debugLog"

describe("debugLog", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it("does nothing when DEBUG_PIPELINE is not set to 'true'", () => {
    vi.stubEnv("DEBUG_PIPELINE", "")
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    debugLog("Skill Match Matrix", [{ skill: "React", tier: "strong" }])

    expect(logSpy).not.toHaveBeenCalled()
  })

  it("prints the label and JSON data when DEBUG_PIPELINE is 'true'", () => {
    vi.stubEnv("DEBUG_PIPELINE", "true")
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    debugLog("Skill Match Matrix", [{ skill: "React", tier: "strong" }])

    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("Skill Match Matrix"))
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('"skill": "React"'))
  })
})
