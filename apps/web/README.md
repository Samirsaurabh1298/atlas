# @atlas/web

**Purpose:** the Atlas product. Every screen a user sees in Sprint 1 lives here.

**Responsibilities:** the homepage (decision selector + resume/job form), the multi-stage loading screen, and the Opportunity Analysis page — all on mocked data.

**What belongs here:** Next.js routes (`src/app`), and feature code organized by domain concept under `src/features/<feature>/{components,hooks,lib,types}`.

**What does NOT belong here:** generic UI primitives (→ `@atlas/ui`), the domain contract (→ `@atlas/shared`), real AI calls (→ `@atlas/ai`, unused this sprint), real resume parsing (→ `@atlas/parser`, unused this sprint).
