import { AnalysisError } from "@atlas/shared"
import { fetchJobPosting, parseResumePdf } from "@atlas/parser"
import { extractCandidateProfileFromResume, extractJobPostingFromText, groqProvider } from "@atlas/ai"
import type { PipelineEvent } from "./types"

const PDF_MAGIC_BYTES = Buffer.from("%PDF-")

function validatePdfBuffer(buffer: Buffer): void {
  if (!buffer.subarray(0, PDF_MAGIC_BYTES.length).equals(PDF_MAGIC_BYTES)) {
    throw new AnalysisError("INVALID_PDF")
  }
}

function validateJobUrl(jobUrl: string): void {
  try {
    // eslint-disable-next-line no-new
    new URL(jobUrl)
  } catch {
    throw new AnalysisError("INVALID_URL")
  }
}

export async function* runAnalysisPipeline(
  resumeBuffer: Buffer,
  resumeFilename: string,
  jobUrl: string
): AsyncGenerator<PipelineEvent, void, void> {
  try {
    validateJobUrl(jobUrl)
    validatePdfBuffer(resumeBuffer)

    yield { type: "stage", stage: "reading_resume", status: "current" }
    const resume = await parseResumePdf(resumeBuffer, resumeFilename)
    const candidateProfile = await extractCandidateProfileFromResume(resume)
    yield { type: "stage", stage: "reading_resume", status: "done" }

    yield { type: "stage", stage: "extracting_job", status: "current" }
    const jobPage = await fetchJobPosting(jobUrl)
    const { company, job } = await extractJobPostingFromText(jobPage)
    yield { type: "stage", stage: "extracting_job", status: "done" }

    yield { type: "stage", stage: "comparing_skills", status: "current" }
    const analysis = await groqProvider.generateOpportunityAnalysis({ resume, candidateProfile, job, company })
    yield { type: "stage", stage: "comparing_skills", status: "done" }

    yield { type: "stage", stage: "preparing_recommendation", status: "current" }
    yield { type: "stage", stage: "preparing_recommendation", status: "done" }

    yield { type: "result", data: analysis }
  } catch (error) {
    if (error instanceof AnalysisError) {
      yield { type: "error", code: error.code, message: error.message }
      return
    }
    // Anything reaching here is a genuine bug or misconfiguration (not a user-facing case in the
    // AnalysisErrorCode taxonomy) — log the real cause so it's diagnosable, since the client only
    // ever sees the generic UNKNOWN message below.
    console.error("Unexpected error in runAnalysisPipeline:", error)
    yield { type: "error", code: "UNKNOWN", message: "Something went wrong. Please try again." }
  }
}
