export const PERSPECTIVE_JSON_SCHEMA_SECTION = `Return ONLY a single valid JSON object. Never wrap it in markdown \
code fences. Never include any commentary, explanation, or text outside the JSON object. The JSON object must have \
exactly this shape:

{
  "recruiterPerspective": {
    "concerns": ["<1-4 items, each a concrete concern citing the CANDIDATE PROFILE or JOB CONTEXT>"],
    "strengths": ["<1-4 items, each a concrete attractive quality citing the CANDIDATE PROFILE or JOB CONTEXT>"],
    "confidenceBuilders": ["<1-4 forward-looking suggestions that would improve recruiter confidence>"]
  },
  "hiringManagerPerspective": {
    "wouldInterview": <true | false, an honest verdict>,
    "reasoning": "<one or two sentences explaining the verdict>",
    "concerns": ["<1-4 items, each concrete>"],
    "strengths": ["<1-4 items, each concrete>"],
    "questionsTheyWouldAsk": ["<2-5 specific questions this hiring manager would ask this candidate>"]
  },
  "resumeOptimization": [{"type": "highlight_experience" | "reorder_project" | "emphasize_skill" | "add_keyword" | \
"surface_achievement", "suggestion": "<one concrete, specific suggestion>", "rationale": "<one sentence citing the \
CANDIDATE PROFILE or JOB CONTEXT>"}, ... 3-6 items],
  "companyResearch": {
    "overview": "<1-2 sentences, general and durable, no time-relative language>",
    "engineeringCulture": "<1-2 sentences, general and durable, no time-relative language>",
    "likelyTechStack": ["<1-8 technologies plausibly used, based on the JOB CONTEXT and well-known public knowledge>"],
    "productsAndFocus": "<1-2 sentences on what the company builds>",
    "whatToExpectInInterviews": "<1-2 sentences on general interview style/expectations for a company like this>"
  }
}`
