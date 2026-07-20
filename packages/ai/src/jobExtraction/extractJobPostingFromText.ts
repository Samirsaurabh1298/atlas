import Groq from "groq-sdk"
import type { Company, Job } from "@atlas/shared"
import { AnalysisError } from "@atlas/shared"
import { RawJobExtractionSchema } from "./rawJobExtractionSchema"

const AI_TIMEOUT_MS = 20_000

export interface JobPageContentInput {
  url: string
  text: string
  companyHint?: string
  titleHint?: string
  locationHint?: string
}

const SYSTEM_PROMPT = `You extract structured job posting data from raw job page text. Return ONLY a single valid \
JSON object, never wrapped in markdown, never with commentary. The JSON object must have exactly this shape:

{
  "company": "<employer name, formatted in standard Title Case, e.g. 'Arcana Analytics' — never \
'ARCANAANALYTICS' or 'arcana analytics', even if the source text is all-caps or has no word spacing>",
  "title": "<job title>",
  "responsibilities": ["<responsibility>", ...],
  "requiredSkills": ["<required skill>", ...],
  "preferredSkills": ["<preferred/nice-to-have skill>", ...],
  "location": "<location, or 'Not specified' if unknown>",
  "employmentType": "<e.g. Full-time, Contract, or 'Not specified'>",
  "experienceRequired": "<e.g. '5+ years', or 'Not specified'>"
}

If a hint value is provided for company, title, or location, prefer it unless the page text clearly contradicts it.`

export async function extractJobPostingFromText(input: JobPageContentInput): Promise<{ company: Company; job: Job }> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set. Add it to apps/api/.env.local.")
  }
  const client = new Groq({ apiKey, timeout: AI_TIMEOUT_MS })
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"

  let responseText: string | null | undefined
  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify({
            companyHint: input.companyHint,
            titleHint: input.titleHint,
            locationHint: input.locationHint,
            pageText: input.text
          })
        }
      ],
      response_format: { type: "json_object" }
    })
    responseText = completion.choices[0]?.message?.content
  } catch (error) {
    if (error instanceof Groq.APIConnectionTimeoutError) {
      throw new AnalysisError("AI_TIMEOUT")
    }
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  if (!responseText) {
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(responseText)
  } catch {
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  const validated = RawJobExtractionSchema.safeParse(parsedJson)
  if (!validated.success) {
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  const { company, ...job } = validated.data
  return { company: { name: company }, job: { ...job, url: input.url } }
}
