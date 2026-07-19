import { afterEach, describe, expect, it } from "vitest"
import {
  clearPendingAnalysisRequest,
  getPendingAnalysisRequest,
  setPendingAnalysisRequest
} from "./pendingAnalysisRequest"

describe("pendingAnalysisRequest", () => {
  afterEach(() => {
    clearPendingAnalysisRequest()
  })

  it("returns null when nothing has been set", () => {
    expect(getPendingAnalysisRequest()).toBeNull()
  })

  it("returns what was set", () => {
    const file = new File(["content"], "resume.pdf", { type: "application/pdf" })
    setPendingAnalysisRequest({ file, jobUrl: "https://example.com" })

    expect(getPendingAnalysisRequest()).toEqual({ file, jobUrl: "https://example.com" })
  })

  it("does not clear on read — a retry can reuse the same pending request", () => {
    const file = new File(["content"], "resume.pdf", { type: "application/pdf" })
    setPendingAnalysisRequest({ file, jobUrl: "https://example.com" })

    getPendingAnalysisRequest()

    expect(getPendingAnalysisRequest()).not.toBeNull()
  })

  it("clears when explicitly cleared", () => {
    setPendingAnalysisRequest({ file: new File([], "resume.pdf"), jobUrl: "https://example.com" })
    clearPendingAnalysisRequest()

    expect(getPendingAnalysisRequest()).toBeNull()
  })
})
