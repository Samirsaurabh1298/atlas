export const JSON_SCHEMA_SECTION = `Return ONLY a single valid JSON object. Never wrap it in markdown code fences. Never include any \
commentary, explanation, or text outside the JSON object. The JSON object must have exactly this shape:

{
  "recommendation": "Apply" | "Skip",
  "recommendationExplanation": {
    "strongestEvidence": "<ONE plainly-stated sentence naming the candidate's strongest alignment with \
this role, citing something concrete from the CANDIDATE PROFILE. E.g. 'Your experience with SSR, \
TypeScript, React, and performance optimization aligns closely with the role.'>",
    "mostImportantGap": "<ONE sentence naming the single most important gap and, if true, why it's \
likely surmountable. E.g. 'The only meaningful gap is GraphQL, which is likely learnable before \
interviews.' If there is no meaningful gap, say so plainly instead of inventing one.>"
  },
  "strengths": ["<ONE short line citing CONCRETE EVIDENCE from the candidate profile — a duration, a \
specific project or achievement, a technology actually used in production — never just a bare skill \
name. E.g. '4+ years of React production experience' or 'Built production Next.js applications', NOT \
'React Expertise' or 'Next.js'. Under ~80 characters, a concise phrase not a full sentence, never wrap \
onto a second line's worth of text>", ... ALWAYS exactly 3 items, never fewer — even for a clear \
mismatch, name the 3 closest transferable qualifications the candidate has, however partial],
  "gaps": [{"category": "<a SPECIFIC 1-4 word label naming the precise skill or domain, not a broad \
umbrella term. E.g. 'End-to-end testing (Cypress)' NOT 'Testing'; 'Large-scale system architecture' \
NOT 'System Design'. This must name an actual skill from the JOB CONTEXT's required or preferred \
skills — never invent a skill the job never mentioned>", "detail": "<ONE short, direct line explaining \
the gap, e.g. 'No Cypress experience found.'>"}, ... ALWAYS exactly 3 items, never fewer — even for a \
clear match, name the 3 areas that would most strengthen the application],
  "applicationEffort": {
    "level": "<Low | Medium | High>",
    "prepTime": "<e.g. '2-4 Hours'>",
    "interviewRounds": "<e.g. 'Likely 4 Rounds'>"
  },
  "preparationRoadmap": [{"action": "<one concrete, specific preparation task the candidate should do \
before applying or interviewing, per the PERSONALIZED NEXT ACTIONS rule above>", "hoursEstimate": \
<your best estimate of hours this single task takes, e.g. 1.5>}, ... 2-5 items, ordered by priority \
(most important first)],
  "interviewTopics": [{"topic": "<a specific likely interview topic — must name something drawn from \
the JOB CONTEXT's title, responsibilities, or required/preferred skills, e.g. 'React Architecture' or \
'System Design'>", "likelihood": <integer 1-5, how likely this topic comes up, 5 = near-certain>, \
"reason": "<ONE short sentence explaining why this topic was selected, grounded in the JOB CONTEXT, \
e.g. 'The role explicitly calls for React component library ownership.'>"}, ... 3-5 items, ordered \
most-likely first]
}`
