import { describe, expect, it, vi } from "vitest"
import { AnalysisError } from "@atlas/shared"

const extractTextMock = vi.fn()

vi.mock("unpdf", () => ({
  getDocumentProxy: vi.fn().mockResolvedValue({}),
  extractText: (...args: unknown[]) => extractTextMock(...args)
}))

const { parseResumePdf } = await import("./parseResumePdf")

const SAMPLE_RESUME_TEXT = `Samir Saurabh

Experience
Senior Backend Engineer at Acme Corp
Led migration to distributed services

Education
B.Tech in Computer Science, IIT Delhi

Skills
TypeScript
Node.js
PostgreSQL

Projects
Built an internal analytics dashboard

Certifications
AWS Certified Solutions Architect`

describe("parseResumePdf", () => {
  it("splits raw resume text into structured sections", async () => {
    extractTextMock.mockResolvedValue({ text: SAMPLE_RESUME_TEXT })

    const resume = await parseResumePdf(Buffer.from("irrelevant"), "resume.pdf")

    expect(resume.filename).toBe("resume.pdf")
    expect(resume.name).toBe("Samir Saurabh")
    expect(resume.experience).toContain("Senior Backend Engineer at Acme Corp")
    expect(resume.education).toContain("B.Tech in Computer Science, IIT Delhi")
    expect(resume.skills).toEqual(["TypeScript", "Node.js", "PostgreSQL"])
    expect(resume.projects).toContain("Built an internal analytics dashboard")
    expect(resume.certifications).toContain("AWS Certified Solutions Architect")
    expect(resume.rawText).toBe(SAMPLE_RESUME_TEXT)
  })

  it("strips leading bullet characters from section lines", async () => {
    extractTextMock.mockResolvedValue({
      text: "Samir Saurabh\n\nSkills\n- TypeScript\n• Node.js\n* PostgreSQL and database design"
    })

    const resume = await parseResumePdf(Buffer.from("irrelevant"), "resume.pdf")

    expect(resume.skills).toEqual(["TypeScript", "Node.js", "PostgreSQL and database design"])
  })

  it("throws UNREADABLE_PDF when extracted text is too short (e.g. a scanned PDF)", async () => {
    extractTextMock.mockResolvedValue({ text: "  " })

    await expect(parseResumePdf(Buffer.from("irrelevant"), "resume.pdf")).rejects.toMatchObject({
      code: "UNREADABLE_PDF"
    } satisfies Partial<AnalysisError>)
  })

  it("throws INVALID_PDF when the document can't be parsed at all", async () => {
    extractTextMock.mockRejectedValue(new Error("corrupt PDF"))

    await expect(parseResumePdf(Buffer.from("irrelevant"), "resume.pdf")).rejects.toMatchObject({
      code: "INVALID_PDF"
    } satisfies Partial<AnalysisError>)
  })
})
