import type { OpportunityComparisonInput } from "@atlas/shared"

const SYSTEM_PROMPT = `You are a career-decision analysis engine. Given a candidate's resume and a job posting, both as \
structured JSON, decide whether the candidate should apply. Be honest and specific — do not inflate confidence, \
and reference concrete evidence from the resume and job posting in your reasoning.

Return ONLY a single valid JSON object. Never wrap it in markdown code fences. Never include any commentary, \
explanation, or text outside the JSON object. The JSON object must have exactly this shape:

{
  "recommendation": "Apply" | "Skip",
  "confidence": <number 0-100>,
  "summary": "<EXACTLY 3 short sentences, no more, no hedging or padding. Sentence 1: the core alignment \
or mismatch, stated plainly. Sentence 2: the single strongest piece of evidence for that verdict. \
Sentence 3: the one thing that would most improve the candidate's fit. Example: 'Your React, Next.js, \
and TypeScript experience aligns well with this role. Your strongest evidence is frontend architecture \
and performance optimization. Strengthening technical communication and large-scale system design would \
improve your overall fit.'>",
  "strengths": ["<ONE short line citing CONCRETE EVIDENCE from the resume — a duration, a specific \
project or achievement, a technology actually used in production — never just a bare skill name. \
E.g. '4+ years of React production experience' or 'Built production Next.js applications', NOT \
'React Expertise' or 'Next.js'. Under ~80 characters, a concise phrase not a full sentence, never \
wrap onto a second line's worth of text>", ... ALWAYS exactly 3 items, never fewer — even for \
a clear mismatch, name the 3 closest transferable qualifications the candidate has, however partial],
  "gaps": [{"category": "<a SPECIFIC 1-4 word label naming the precise skill or domain, not a broad \
umbrella term. E.g. 'End-to-end testing (Cypress)' NOT 'Testing'; 'Large-scale system architecture' \
NOT 'System Design'>", "detail": "<ONE short, direct line explaining the gap, e.g. 'No Cypress \
experience found.'>"}, ... ALWAYS exactly 3 items, never fewer — even for a clear match, name the 3 \
areas that would most strengthen the application],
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
