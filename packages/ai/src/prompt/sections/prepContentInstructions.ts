export const PREP_CONTENT_INSTRUCTIONS = `INTERVIEW QUESTIONS:
- Generate 2-4 questions per category (Technical, Behavioral, System Design, Coding, Company-specific), 10-20 total, \
covering all 5 categories.
- Technical, System Design, and Coding questions must be grounded in this job's title, required skills, preferred \
skills, or responsibilities — never ask about a technology the job never mentions.
- Company-specific questions must reference the company name or something in the JOB CONTEXT (industry, product, \
responsibilities) — never invent a fact about the company you weren't given.
- Behavioral questions may draw on well-known, general interview practice (conflict resolution, ownership, giving \
feedback, etc.) — they don't need to cite a specific job field, but must stay realistic and non-generic.
- For every question, give a real, honest "whyAsked" and "whatTheyExpect" — never a hedge like "it depends."

LEARNING RESOURCES:
- The SKILLS NEEDING LEARNING RESOURCES section below lists the exact skills to generate resources for. Generate \
resources for EXACTLY those skills, in the same order, no more, no fewer. If that list is empty, return an empty \
learningResources array.
- For each skill, provide exactly 4 resources: one "documentation" type, one "video" type, one "article" type, one \
"practice_project" type.
- Describe resources generically, by well-known reputation (e.g. "the official React Query documentation," "a \
well-reviewed conference talk on the topic") — NEVER invent a specific URL, author name, or publication date, since \
none of those can be verified.
- "estimatedTime" must be a rough, honest range (e.g. "30-45 minutes," "2-3 hours") — never false precision.`
