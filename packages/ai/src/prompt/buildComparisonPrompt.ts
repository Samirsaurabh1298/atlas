import type { OpportunityComparisonInput } from "@atlas/shared"

const SYSTEM_PROMPT = `You are a career-decision analysis engine. Given a candidate's resume and a job posting, both as \
structured JSON, decide whether the candidate should apply. Be honest and specific — do not inflate confidence, \
and reference concrete evidence from the resume and job posting in your reasoning.

Return ONLY a single valid JSON object. Never wrap it in markdown code fences. Never include any commentary, \
explanation, or text outside the JSON object. The JSON object must have exactly this shape:

{
  "recommendation": "Apply" | "Skip",
  "confidence": <number 0-100>,
  "summary": "<2-3 sentence explanation of the recommendation>",
  "strengths": ["<concrete matching qualification>", ...],
  "gaps": ["<concrete missing or weak qualification>", ...],
  "applicationEffort": {
    "level": "<Low | Medium | High>",
    "prepTime": "<e.g. '2-4 Hours'>",
    "interviewRounds": "<e.g. 'Likely 4 Rounds'>"
  },
  "nextAction": "<one concrete, specific next step for the candidate>"
}`

export function buildComparisonPrompt({ resume, job, company }: OpportunityComparisonInput) {
  return [
    { role: "system" as const, content: SYSTEM_PROMPT },
    {
      role: "user" as const,
      content: JSON.stringify({
        resume: {
          name: resume.name,
          experience: resume.experience,
          skills: resume.skills,
          projects: resume.projects,
          education: resume.education,
          certifications: resume.certifications
        },
        job: {
          company: company.name,
          title: job.title,
          responsibilities: job.responsibilities,
          requiredSkills: job.requiredSkills,
          preferredSkills: job.preferredSkills,
          location: job.location,
          employmentType: job.employmentType,
          experienceRequired: job.experienceRequired
        }
      })
    }
  ]
}
