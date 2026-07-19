import { extractText, getDocumentProxy } from "unpdf"
import type { Resume } from "@atlas/shared"
import { AnalysisError } from "@atlas/shared"

const MIN_READABLE_TEXT_LENGTH = 50

type SectionKey = "experience" | "skills" | "projects" | "education" | "certifications"

const SECTION_PATTERNS: Array<{ key: SectionKey; pattern: RegExp }> = [
  { key: "experience", pattern: /^(professional |work )?experience$/i },
  { key: "education", pattern: /^education$/i },
  { key: "skills", pattern: /^(technical )?skills$/i },
  { key: "projects", pattern: /^projects?$/i },
  { key: "certifications", pattern: /^certifications?(\s+(&|and)?\s*licenses)?$/i }
]

function splitIntoSections(rawText: string): Record<SectionKey, string[]> {
  const sections: Record<SectionKey, string[]> = {
    experience: [],
    skills: [],
    projects: [],
    education: [],
    certifications: []
  }

  let currentSection: SectionKey | null = null

  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue

    const matchedHeader = SECTION_PATTERNS.find(({ pattern }) => pattern.test(line))
    if (matchedHeader) {
      currentSection = matchedHeader.key
      continue
    }

    if (currentSection) {
      sections[currentSection].push(line.replace(/^[•·\-*]\s*/, ""))
    }
  }

  return sections
}

function extractName(rawText: string): string {
  const firstNonEmptyLine = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0)

  return firstNonEmptyLine ?? ""
}

export async function parseResumePdf(buffer: Buffer, filename: string): Promise<Resume> {
  let text: string

  try {
    const pdf = await getDocumentProxy(new Uint8Array(buffer))
    ;({ text } = await extractText(pdf, { mergePages: true }))
  } catch {
    throw new AnalysisError("INVALID_PDF")
  }

  if (text.trim().length < MIN_READABLE_TEXT_LENGTH) {
    throw new AnalysisError("UNREADABLE_PDF")
  }

  return {
    filename,
    rawText: text,
    name: extractName(text),
    ...splitIntoSections(text)
  }
}
