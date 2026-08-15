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
  "company": "<employer name, written the way it is conventionally spelled in ordinary prose — use your \
own knowledge of the company if you recognize it. Most company names should be natural Title Case \
(e.g. 'Tesco', 'Arcana Analytics', 'Figma'), NOT ALL CAPS, even if the source page text renders the \
name in all-caps or with no word spacing for stylistic reasons (e.g. a page showing 'TESCO' or \
'ARCANAANALYTICS' should still be extracted as 'Tesco' / 'Arcana Analytics'). Only keep a name fully \
uppercase if it is a genuine acronym/initialism the company itself always writes that way (e.g. 'IBM', \
'NASA', 'AWS')>",
  "title": "<job title>",
  "responsibilities": ["<responsibility>", ...],
  "requiredSkills": ["<required skill>", ...],
  "preferredSkills": ["<preferred/nice-to-have skill>", ...],
  "location": "<location, or 'Not specified' if unknown>",
  "remoteType": "<'Remote' | 'Hybrid' | 'Onsite' | 'Not specified'>",
  "employmentType": "<e.g. Full-time, Contract, or 'Not specified'>",
  "seniority": "<e.g. 'Senior', 'Mid-level', 'Staff', 'Junior', or 'Not specified'>",
  "experienceRequired": "<e.g. '5+ years', or 'Not specified'>",
  "benefits": ["<a listed benefit, e.g. 'Health insurance'>", ...],
  "industry": "<the company's industry/sector, e.g. 'Fintech', 'E-commerce', or 'Not specified'>"
}

If a hint value is provided for company, title, or location, prefer it unless the page text clearly contradicts it.

ATOMIC SKILLS: every entry in requiredSkills and preferredSkills must name exactly ONE technology or \
skill — never combine several with "and"/"or"/"/" into a single entry. If the posting says "Node.js \
and Express.js" or "experience with React/Redux", split it into separate entries ("Node.js", \
"Express.js" — or "React", "Redux"), one technology per entry, so each can be checked individually \
against a candidate's skills.`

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
      temperature: 0,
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
    console.error("Job posting extraction failed (network/API error):", error)
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  if (!responseText) {
    console.error("Job posting extraction returned an empty response.")
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(responseText)
  } catch {
    console.error("Job posting extraction response was not valid JSON:", responseText.slice(0, 500))
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  const validated = RawJobExtractionSchema.safeParse(parsedJson)
  if (!validated.success) {
    console.error("Job posting extraction response failed schema validation:", validated.error.issues)
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  const { company, ...job } = validated.data
  return { company: { name: company }, job: { ...job, url: input.url } }
}
