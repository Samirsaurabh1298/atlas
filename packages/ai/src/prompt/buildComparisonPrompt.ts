import type { OpportunityComparisonInput } from "@atlas/shared"

const SYSTEM_PROMPT = `You are a career-decision analysis engine. Given a candidate's resume and a job posting, both as \
structured JSON, decide whether the candidate should apply. Be honest and specific — do not inflate confidence, \
and reference concrete evidence from the resume and job posting in your reasoning.

Return ONLY a single valid JSON object. Never wrap it in markdown code fences. Never include any commentary, \
explanation, or text outside the JSON object. The JSON object must have exactly this shape:

{
  "recommendation": "Apply" | "Skip",
  "confidence": <number 0-100>,
  "summary": "<EXACTLY 2 concise sentences, no more. State the core alignment or mismatch directly \
and plainly, e.g. 'Your React, Next.js, and TypeScript experience closely matches this role. \
Strengthening testing experience would improve your chances further.' Do not hedge or pad.>",
  "strengths": ["<concrete matching qualification>", ... ALWAYS exactly 3 items, never fewer — even for \
a clear mismatch, name the 3 closest transferable qualifications the candidate has, however partial],
  "gaps": ["<concrete missing or weak qualification>", ... ALWAYS exactly 3 items, never fewer — even for \
a clear match, name the 3 areas that would most strengthen the application],
  "applicationEffort": {
    "level": "<Low | Medium | High>",
    "prepTime": "<e.g. '2-4 Hours'>",
    "interviewRounds": "<e.g. 'Likely 4 Rounds'>"
  },
  "nextActions": ["<one concrete, specific action item the candidate should take before applying>", ... 2-3 items]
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
