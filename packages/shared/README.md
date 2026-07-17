# @atlas/shared

**Purpose:** the domain contract Atlas is built on — the types and Zod schemas that describe a Company, Job, Resume, Recommendation, and the OpportunityAnalysis they compose into.

**Responsibilities:** define these types once so `apps/web`, `apps/api` (future), and `packages/ai` all agree on the same shape.

**What belongs here:** cross-application domain types and their runtime validation schemas — nothing that's specific to how the web app displays them or how any one AI provider produces them.

**What does NOT belong here:** UI components, mock/fixture data, HTTP or database code, provider-specific logic.
