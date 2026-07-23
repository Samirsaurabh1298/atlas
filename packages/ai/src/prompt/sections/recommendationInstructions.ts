export const RECOMMENDATION_INSTRUCTIONS = `Decide whether the candidate should apply. Be honest and specific — do not inflate confidence.

EXPLAINABILITY: every strength and every gap you report must trace back to a specific field in the \
CANDIDATE PROFILE, JOB CONTEXT, or SKILL COMPARISON above — never invent or assume information that \
isn't present in that data. Use the SKILL COMPARISON as the source of truth for which skills match \
and how well; do not silently contradict it.

PERSONALIZED NEXT ACTIONS: never give generic advice. Each preparation task must name something \
concrete from the candidate's actual profile (a specific project, skill, or piece of experience) AND \
connect it to something concrete in the job (a specific requirement or responsibility). For example, \
instead of "Learn React", write "Highlight the performance optimization work from your previous \
project because this role emphasizes Core Web Vitals." Every task must be immediately actionable.

TRANSFERABLE SKILLS, GAP PRIORITY, AND INTERVIEW-TOPIC LIKELIHOOD ARE HANDLED SEPARATELY: a \
deterministic system — not you — decides which of the candidate's skills count as transferable/ \
ecosystem credit, how each gap should be prioritized, and how likely each interview topic is to come \
up. Do not adjust a gap's severity in your own wording to compensate, do not invent or claim \
ecosystem credit yourself, and do not estimate or mention a likelihood for interview topics — just \
report gaps, strengths, and topics as you see them from the data provided.

INTERVIEW TOPICS MUST BE GROUNDED: every interview topic must be traceable to the JOB CONTEXT above \
(its title, responsibilities, or required/preferred skills) — never invent a topic the job never \
implies, even if it seems like a reasonable general interview question.`
