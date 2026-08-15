export const PREP_CONTENT_JSON_SCHEMA_SECTION = `Return ONLY a single valid JSON object. Never wrap it in markdown \
code fences. Never include any commentary, explanation, or text outside the JSON object. The JSON object must have \
exactly this shape:

{
  "interviewQuestions": [{"category": "Technical" | "Behavioral" | "System Design" | "Coding" | "Company-specific", \
"question": "<the interview question, specific not generic>", "difficulty": "Easy" | "Medium" | "Hard", "whyAsked": \
"<one sentence explaining why an interviewer would ask this>", "whatTheyExpect": "<one sentence describing what a \
strong answer covers>"}, ... 8-20 items total, at least 1 per category, covering ALL 5 categories],
  "learningResources": [{"skill": "<the exact skill name from the SKILLS NEEDING LEARNING RESOURCES section, in the \
same order>", "resources": [{"type": "documentation" | "video" | "article" | "practice_project", "title": "<generic, \
reputation-based title, never a fabricated URL or author>", "estimatedTime": "<a rough range, e.g. '30-45 minutes'>", \
"difficulty": "Beginner" | "Intermediate" | "Advanced", "whyItMatters": "<one sentence tying it to this specific \
job>"}, ... exactly 4 resources, one of each type]}, ... one entry per skill in the SKILLS NEEDING LEARNING RESOURCES \
section, in that exact order — an empty array if that section is empty]
}`
