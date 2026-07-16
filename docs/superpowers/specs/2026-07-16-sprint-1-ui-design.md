# Atlas Sprint 1 — UI-First Design (Mocked Data)

## Goal

Ship the single unforgettable Atlas experience end-to-end at the UI layer: upload a resume, paste a job URL, generate an Opportunity Report. No AI integration, no backend logic — mocked data only. This sprint validates UX and workflow, not AI accuracy.

## Scope

In scope: homepage, resume upload, job URL input, loading screen, Opportunity Report page, full monorepo project structure.

Out of scope (per product spec): auth, payments, dashboards, email integration, browser extension, analytics, settings, profile, community, notifications, interview/application trackers, career timeline. Also out of scope this sprint: real AI calls, real resume parsing, a live backend.

## 1. Monorepo layout

npm workspaces (no Turborepo/pnpm — unnecessary overhead for this sprint).

```
atlas/
  apps/
    web/
      src/
        app/                    # Next.js App Router: page.tsx, report/page.tsx, loading.tsx, layout.tsx
        features/
          opportunity/
            components/         # OpportunityReportView, RecommendationBanner, ScoreBadge, NextBestAction
            hooks/               # useOpportunityReport
            lib/                 # mock report generator, URL→company/title extraction
            types/
          resume/
            components/          # ResumeUpload
            hooks/                # useResumeUpload
            lib/                  # zod schema: PDF + 5MB validation
            types/
          job/
            components/           # JobUrlInput
            hooks/
            lib/                   # zod schema: required, valid https URL
            types/
        shared/                  # app-local cross-feature bits (not generic enough for packages/ui)
      README.md
    api/                          # skeleton only — package.json, tsconfig, placeholder entrypoint
      README.md
  packages/
    ai/                           # AIProvider interface + stub providers, unused this sprint
      README.md
    parser/                       # skeleton only — real resume PDF parsing lands in a future sprint
      README.md
    shared/                       # OpportunityReport contract + Zod schemas shared across web/api boundary
      README.md
    ui/                           # shadcn/ui primitives: Button, Card, Input, Label, Spinner
      README.md
    config/                       # shared tsconfig base, ESLint config, Tailwind preset
      README.md
  docs/
  package.json                    # npm workspaces root
  tsconfig.base.json
```

Every app/package README covers: Purpose, Responsibilities, What belongs here, What does NOT belong here — the repo should be understandable by a new engineer within 15 minutes.

Principle: avoid premature abstraction. `apps/api` and `packages/parser` are skeletons (compile, no logic) because nothing in this sprint calls them. `packages/ai` gets a real interface (product requirement: AI providers must be interchangeable from day one) but no real provider logic. `packages/config` exists because config duplication across 2 apps + 5 packages is a real, present problem, not a hypothetical one.

## 2. Data flow

1. Homepage (`apps/web/src/app/page.tsx`) renders a client-side form composed of `ResumeUpload` + `JobUrlInput` + the Generate button.
2. Form state/validation via React Hook Form + Zod, one schema per field, both live in their feature's `lib/`.
3. Button is disabled until resume upload validation succeeds AND job URL validation succeeds.
4. On submit: no server call needed (nothing real to compute yet). Client navigates via `router.push` to `/report?jobUrl=<encoded>&filename=<encoded>`.
5. `/report` is a server component reading `searchParams`. It calls `generateMockOpportunityReport({ jobUrl, resumeFilename })`, which has an artificial delay (e.g. 1.5s) to simulate report generation.
6. Next's `loading.tsx` convention shows the loading screen automatically for the duration of that await; no manual spinner state needed.
7. Report renders once resolved.

Rationale for query params over sessionStorage/server actions: the only things that need to cross the navigation boundary are two strings (job URL, filename) — a server action would add `'use server'` boilerplate and FormData handling for zero real server-side work, and sessionStorage adds client-only state for something the URL already expresses more simply and shareably.

## 3. Components & validation

**ResumeUpload** (`features/resume`)
- Accepts PDF only, max 5MB
- Zod schema validates `file.type === 'application/pdf'` and `file.size <= 5 * 1024 * 1024`
- Errors, shown inline: "Please upload a PDF resume." / "Resume size must be less than 5 MB."
- On success: shows the uploaded filename, replacing the empty/drop-zone state

**JobUrlInput** (`features/job`)
- Required, must be a valid `https://` URL
- Any domain accepted (LinkedIn, Workday, Greenhouse, Lever, Ashby, direct company career pages, etc.) — no domain allowlist
- Error: "Please enter a valid job URL."

**Generate Opportunity Report button**
- Single primary action on the homepage
- Disabled until both fields pass validation

## 4. Visual tone

Linear/Vercel/Notion/Stripe-calm. Generous whitespace, restrained type scale, neutral palette with one accent color reserved for the primary action. No gradients, no glassmorphism, no decorative animation. Every screen has exactly one primary action (Generate on the homepage; the Apply/Skip recommendation is the visual anchor of the report).

## 5. Mock report generation (`apps/web/src/features/opportunity/lib`)

Pure function `generateMockOpportunityReport({ jobUrl, resumeFilename })`:
- **Company**: parse the URL hostname, strip known subdomain noise (`jobs.`, `careers.`, `search.`, `www.`) and TLD, title-case the remaining label (`oracle.com` → "Oracle", `jobs.apple.com` → "Apple", `search.jobs.barclays.com` → "Barclays"). Falls back to `"this company"` if parsing fails.
- **Job title**: attempt to extract a readable segment from the URL path (e.g. `/jobs/senior-backend-engineer` → "Senior Backend Engineer"); falls back to `"Software Engineer"`.
- **Resume filename**: echoed as-is from the uploaded file.
- Everything else (match score, top missing skills, key responsibilities, important technologies, estimated effort, recommendation, confidence, next best action, reasoning) comes from one fixed, realistic mock fixture.
- Lives in `apps/web` (sprint-specific illusion logic), not `packages/parser` (reserved for real parsing later) — keeps the throwaway mock logic from contaminating the package meant for real implementation.

## 6. AIProvider skeleton (`packages/ai`)

```ts
interface AIProvider {
  generateOpportunityReport(input: OpportunityReportInput): Promise<OpportunityReport>
}
```

Stub classes `OpenAIProvider`, `ClaudeProvider`, `GeminiProvider`, `GroqProvider` implement the interface and throw `Not implemented`. Establishes the interchangeability shape the product spec requires, without speculative config or plumbing. `OpportunityReportInput`/`OpportunityReport` types live in `packages/shared`, imported by both `packages/ai` and `apps/web`.

## Explicitly not built this sprint

Real AI calls, real resume parsing, Prisma schema/Supabase connection, Fastify routes, any of the product's out-of-scope list (auth, payments, dashboards, etc.).
