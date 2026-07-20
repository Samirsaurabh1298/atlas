import Groq from "groq-sdk"
import type { CandidateProfile, Resume } from "@atlas/shared"
import { AnalysisError } from "@atlas/shared"
import { RawCandidateProfileSchema } from "./rawCandidateProfileSchema"

const AI_TIMEOUT_MS = 20_000

const SYSTEM_PROMPT = `You extract a structured candidate profile from raw resume text. Return ONLY a single valid \
JSON object, never wrapped in markdown, never with commentary. The JSON object must have exactly this shape:

{
  "name": "<candidate's full name>",
  "yearsOfExperience": <your best numeric estimate of total professional experience, e.g. 5>,
  "currentRole": "<most recent job title, or 'Not specified' if unclear>",
  "previousCompanies": ["<employer name>", ...],
  "education": ["<degree, institution>", ...],
  "primaryTechnologies": ["<core technology the candidate has substantial hands-on experience with>", ...],
  "secondaryTechnologies": ["<technology used less extensively or only briefly mentioned>", ...],
  "frameworks": ["<framework/library>", ...],
  "backendSkills": ["<backend-specific skill>", ...],
  "frontendSkills": ["<frontend-specific skill>", ...],
  "cloud": ["<cloud platform or service>", ...],
  "testing": ["<testing tool or practice>", ...],
  "databases": ["<database technology>", ...],
  "architecture": ["<architecture pattern or system-design experience>", ...],
  "leadership": ["<leadership or mentorship evidence>", ...],
  "openSource": ["<open-source contribution or project>", ...],
  "domainExperience": ["<industry or problem domain, e.g. 'fintech', 'e-commerce'>", ...],
  "projects": ["<a project or notable achievement, described with enough concrete detail to be \
referenced later — what was built, what technology was used, and the outcome/impact. Pull from \
both a formal 'Projects' section AND achievement bullets under work experience — do not limit \
this to only formally-labeled projects.>", ...],
  "certifications": ["<certification>", ...]
}

CRITICAL: every entry in primaryTechnologies, secondaryTechnologies, frameworks, backendSkills, \
frontendSkills, cloud, testing, and databases must be a SHORT, CANONICAL skill name only (e.g. \
"TypeScript", "PostgreSQL", "Kubernetes") — never a full phrase, qualifier, or duration (NOT \
"Advanced TypeScript (5 years)" or "TypeScript expertise"). Richer detail belongs in currentRole \
or projects, never embedded in a skill entry, since these lists are matched programmatically \
against job requirements and noisy entries break that matching.

If a field cannot be determined from the resume, return an empty array (for array fields) or \
"Not specified" (for string fields) — never omit a field, never invent information not present in \
the resume text.`

export async function extractCandidateProfileFromResume(resume: Resume): Promise<CandidateProfile> {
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
            name: resume.name,
            experience: resume.experience,
            skills: resume.skills,
            projects: resume.projects,
            education: resume.education,
            certifications: resume.certifications,
            rawText: resume.rawText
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

  const validated = RawCandidateProfileSchema.safeParse(parsedJson)
  if (!validated.success) {
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  return validated.data
}
