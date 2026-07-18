import { describe, expect, it } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useResumeUpload } from "./useResumeUpload"

function makeFile(name: string, type: string, sizeBytes = 1024) {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe("useResumeUpload", () => {
  it("starts with no file and no error", () => {
    const { result } = renderHook(() => useResumeUpload())
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it("accepts a valid PDF", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.pdf", "application/pdf")))
    expect(result.current.file?.name).toBe("resume.pdf")
    expect(result.current.error).toBeNull()
  })

  it("rejects a non-PDF file and keeps file null", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.docx", "application/msword")))
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBe("Please upload a PDF resume.")
  })

  it("clears file and error when selectFile(null) is called", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.pdf", "application/pdf")))
    act(() => result.current.selectFile(null))
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBeNull()
  })
})
