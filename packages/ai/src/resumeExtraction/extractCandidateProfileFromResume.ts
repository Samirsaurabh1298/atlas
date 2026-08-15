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

NEVER DROP A LISTED SKILL: every technology, tool, or practice explicitly named in the resume's \
skills/experience text MUST end up in one of the technology array fields above — it is never \
acceptable for a skill to exist only inside a free-text field like projects or currentRole and \
nowhere else, since only the array fields are matched against job requirements. This applies \
especially to developer tools and practices that don't obviously belong to one category — e.g. \
Git, GitHub, CI/CD, Jenkins, GitHub Actions, Docker, Kubernetes, Webpack. Place each one in the \
best-fitting field (Docker/Kubernetes → cloud; otherwise → secondaryTechnologies, or \
primaryTechnologies if the resume shows extensive hands-on use) — but always place it somewhere. \
When genuinely unsure which field fits, default to secondaryTechnologies rather than omitting the \
skill.

RELATED-TECHNOLOGY INFERENCE: when the resume names a framework that only runs on top of one \
specific, well-established underlying runtime or language, also list that runtime/language itself \
as its own entry (e.g. NestJS, Express.js, or Next.js API routes each imply the Node.js runtime; \
Django or Flask imply Python; Spring/Spring Boot imply Java) — genuine hands-on framework \
experience is genuine hands-on experience with what it runs on. Only apply this for unambiguous, \
well-known runtime relationships; never infer unrelated technologies (e.g. do not infer a cloud \
provider just because the candidate used Docker).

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
    console.error("Candidate profile extraction failed (network/API error):", error)
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  if (!responseText) {
    console.error("Candidate profile extraction returned an empty response.")
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(responseText)
  } catch {
    console.error("Candidate profile extraction response was not valid JSON:", responseText.slice(0, 500))
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  const validated = RawCandidateProfileSchema.safeParse(parsedJson)
  if (!validated.success) {
    console.error("Candidate profile extraction response failed schema validation:", validated.error.issues)
    throw new AnalysisError("AI_PARSE_FAILURE")
  }

  return validated.data
}
