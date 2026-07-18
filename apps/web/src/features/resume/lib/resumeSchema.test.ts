import { describe, expect, it } from "vitest"
import { resumeFileSchema } from "./resumeSchema"

function makeFile(name: string, type: string, sizeBytes: number) {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe("resumeFileSchema", () => {
  it("accepts a PDF under 5MB", () => {
    const file = makeFile("resume.pdf", "application/pdf", 1024)
    expect(resumeFileSchema.safeParse(file).success).toBe(true)
  })

  it("rejects a non-PDF file", () => {
    const file = makeFile("resume.docx", "application/msword", 1024)
    const result = resumeFileSchema.safeParse(file)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Please upload a PDF resume.")
    }
  })

  it("rejects a PDF over 5MB", () => {
    const file = makeFile("resume.pdf", "application/pdf", 6 * 1024 * 1024)
    const result = resumeFileSchema.safeParse(file)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Resume size must be less than 5 MB.")
    }
  })
})
