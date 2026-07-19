# Sprint 001 — Atlas UI-First Build (Mocked Data)

## Objective

Ship the single unforgettable Atlas experience end-to-end at the UI layer: tell Atlas what decision you're trying to make, upload a resume, paste a job URL, receive an Opportunity Analysis. No AI integration, no backend logic — mocked data only.

## Success Metric

Sprint 1 is successful if a beta user can complete the flow — Resume Upload → Job URL → Opportunity Analysis — without asking for help.

The objective is **not** AI accuracy. The objective is validating that users understand the workflow and perceive value in the experience. Every future sprint should define one measurable success criterion the same way.

## Scope

- Homepage decision selector: "What decision are you trying to make?" with **Should I apply?** selectable; other decision types visible but disabled/"Coming Soon"
- Resume upload (PDF only, ≤5MB, inline validation, "Resume Ready" confirmation state)
- Job URL input (required, valid `https://` URL, any domain)
- Generate button, disabled until both inputs are valid
- Multi-stage loading screen ("Analyzing Resume…" → "Understanding Job Requirements…" → "Researching Company…" → "Preparing Recommendation…")
- Opportunity Analysis page, personalized (company/title from URL, filename from upload), rest mocked
- Full monorepo project structure, every package/app documented with a README
- Mobile-first responsive design
- Accessibility: keyboard navigation, ARIA labels, visible focus states, semantic HTML, color contrast

## Out of Scope

**Product-level (permanent, per product spec):** auth, payments, dashboards, email integration, browser extension, analytics, settings, profile, community, notifications, interview/application trackers, career timeline.

**Sprint-level (deferred to a later sprint):** real AI calls, real resume parsing, Prisma schema/Supabase connection, Fastify routes, numeric resume match scoring, the other three decision types ("Why was I rejected?", "Should I follow up?", "Should I negotiate?").

## UX

**Homepage — decision selector.** Before the resume/URL form, Atlas asks "What decision are you trying to make?" with a radio-style choice list:
- ● Should I apply? — enabled, the only functional path this sprint
- ○ Why was I rejected? — visibly present, disabled, labeled "Coming Soon"
- ○ Should I follow up? — disabled, "Coming Soon"
- ○ Should I negotiate? — disabled, "Coming Soon"

This establishes Atlas as a decision engine, not a resume analyzer, from the first screen.

**Resume upload.**
- Accepts PDF only, max 5MB
- Errors: "Please upload a PDF resume." / "Resume size must be less than 5 MB."
- Success state: "✓ Resume Ready" with the filename underneath (not "Resume Uploaded" — reads as confirmation, not a log entry)

**Job URL input.**
- Required, must be a valid `https://` URL, any domain (LinkedIn, Workday, Greenhouse, Lever, Ashby, direct company career pages, etc.) — no domain allowlist
- Error: "Please enter a valid job URL."

**Generate button.** Single primary action, disabled until resume upload and job URL both validate.

**Loading screen.** Cycles through four stage messages instead of a static "Generating…": "Analyzing Resume…", "Understanding Job Requirements…", "Researching Company…", "Preparing Recommendation…". Even though the result is mocked, the process should read as active work, not a spinner.

**Opportunity Analysis page** (renamed from "Opportunity Report" — "Report" reads static, "Analysis" reads active). Section order leads with the decision, not the company:

1. Recommendation (✅ Apply / ❌ Skip) + Confidence
2. Why (reasoning)
3. Strengths (resume signals that support the recommendation)
4. Missing Skills
5. Company & Job Title
6. Estimated Application Effort
7. Next Best Action

Match Score is replaced with a qualitative **Overall Fit** tier — Strong Match / Good Match / Moderate Match / Weak Match — rather than a numeric percentage, since a bare "82%" invites "according to what?" with no real scoring behind it yet. Numeric scoring is deferred until there's a real model producing it.

**Visual tone.** Linear/Vercel/Notion/Stripe-calm: generous whitespace, restrained type scale, neutral palette with one accent color reserved for the primary action. No gradients, no glassmorphism, no decorative animation. Every screen has exactly one primary action.

**Mobile-first (mandatory).** Design and build for mobile first, then scale up. Desktop should feel spacious; mobile should feel effortless. All primary interactions (decision selection, file upload, URL entry, Generate, reading the Analysis) must work comfortably with one thumb. Test at standard breakpoints (mobile / tablet / desktop) before calling any component done.

**Accessibility.** Full keyboard navigation, ARIA labels on interactive elements, visible focus states, semantic HTML throughout, WCAG AA color contrast minimum.

## Engineering

**Monorepo layout.** npm workspaces (no Turborepo/pnpm — unnecessary overhead for this sprint), feature-based organization inside `apps/web`, avoiding premature abstraction (skeletons stay skeletons until something needs them).

```
atlas/
  apps/
    web/
      src/
        app/                    # Next.js App Router: page.tsx, analysis/page.tsx, loading.tsx, layout.tsx
        features/
          decision/
            components/         # DecisionSelector
            types/
          opportunity/
            components/         # OpportunityAnalysisView, RecommendationBanner, FitBadge, NextBestAction
            hooks/               # useOpportunityAnalysis
            lib/                 # mock analysis generator, URL→company/title extraction
          resume/
            components/          # ResumeUpload
            hooks/                # useResumeUpload
            lib/                  # zod schema: PDF + 5MB validation
          job/
            components/           # JobUrlInput
            hooks/
            lib/                   # zod schema: required, valid https URL
        shared/                  # app-local cross-feature bits (not generic enough for packages/ui)
      README.md
    api/                          # skeleton only — package.json, tsconfig, placeholder entrypoint
      README.md
  packages/
    ai/                           # AIProvider interface + stub providers, unused this sprint
      README.md
    parser/                       # skeleton only — real resume PDF parsing lands in a future sprint
      README.md
    shared/
      src/
        domain/                  # Opportunity.ts, Company.ts, Recommendation.ts, Job.ts, Resume.ts
      README.md
    ui/                           # shadcn/ui primitives: Button, Input, Label, Spinner (no Card — nothing this sprint needs one, and your UI philosophy rules out unnecessary cards)
      README.md
    config/                       # shared tsconfig base, ESLint config, Tailwind preset
      README.md
  docs/
  package.json                    # npm workspaces root
  tsconfig.base.json
```

Every app/package README covers: Purpose, Responsibilities, What belongs here, What does NOT belong here — the repo should be understandable by a new engineer within 15 minutes.

`apps/api` and `packages/parser` are skeletons (compile, no logic) because nothing in this sprint calls them. `packages/ai` gets a real interface (product requirement: AI providers must be interchangeable from day one) but no real provider logic. `packages/config` exists because config duplication across 2 apps + 5 packages is a real, present problem. `packages/shared/src/domain` splits the shared contract into one file per concept (`Opportunity`, `Company`, `Recommendation`, `Job`, `Resume`) instead of one flat types file, so each domain concept can grow independently.

**Data flow.**
1. Homepage renders the decision selector, then (once "Should I apply?" is selected) the `ResumeUpload` + `JobUrlInput` + Generate button, as a client component using React Hook Form + Zod.
2. Generate is disabled until both fields validate.
3. On submit: client navigates via `router.push` to `/analysis?jobUrl=<encoded>&filename=<encoded>` — no server call needed yet, so no server action / FormData boilerplate for zero real server-side work.
4. `/analysis` is a server component reading `searchParams`, calling `generateMockOpportunityAnalysis({ jobUrl, resumeFilename })`, which has an artificial delay long enough to play through all four loading stage messages (~2.4–3s).
5. `loading.tsx` is a **client** component (needed to run the message-cycling timer) shown automatically by the App Router's Suspense boundary while the server component awaits; it cycles the four stage messages on a fixed interval that roughly matches the artificial delay.
6. Opportunity Analysis renders once resolved, in the section order specified above.

**Mock analysis generation** (`apps/web/src/features/opportunity/lib`), pure function `generateMockOpportunityAnalysis({ jobUrl, resumeFilename })`:
- **Company**: parse the URL hostname, strip subdomain noise (`jobs.`, `careers.`, `search.`, `www.`) and TLD, title-case the remainder (`oracle.com` → "Oracle", `jobs.apple.com` → "Apple", `search.jobs.barclays.com` → "Barclays"); falls back to `"this company"`.
- **Job title**: attempt to extract a readable segment from the URL path (e.g. `/jobs/senior-backend-engineer` → "Senior Backend Engineer"); falls back to `"Software Engineer"`.
- **Resume filename**: echoed as-is from the upload.
- Everything else (Overall Fit tier, strengths, missing skills, effort, recommendation, confidence, next best action, reasoning) comes from one fixed, realistic mock fixture. Key Responsibilities and Important Technologies (present in the original product brief) are dropped from this sprint's displayed sections — the founder's approved section order above doesn't include them, and carrying fields the UI never renders would be exactly the dead-field premature-abstraction the founder's review warned against. They can return in a later sprint if the founder wants them back.
- Lives in `apps/web` (sprint-specific illusion logic), not `packages/parser` (reserved for real parsing later).

**AIProvider skeleton** (`packages/ai`):
```ts
interface AIProvider {
  generateOpportunityAnalysis(input: OpportunityAnalysisInput): Promise<OpportunityAnalysis>
}
```
Stub classes `OpenAIProvider`, `ClaudeProvider`, `GeminiProvider`, `GroqProvider` implement the interface and throw `Not implemented`. `OpportunityAnalysisInput`/`OpportunityAnalysis` types live in `packages/shared/src/domain/Opportunity.ts`.

## Deliverables

1. Complete project structure (monorepo, all apps/packages, all READMEs)
2. Homepage UI (decision selector + resume/URL form)
3. Resume Upload component
4. Job URL input component
5. Multi-stage loading screen
6. Opportunity Analysis page
7. Mock data (personalized company/title/filename, fixed fixture for the rest)

## Acceptance Criteria

- A first-time user can go from homepage to a completed Opportunity Analysis without instruction
- Only "Should I apply?" is selectable on the decision selector; the other three are visibly present but disabled
- Resume upload rejects non-PDF and >5MB files with the exact copy specified; success shows "✓ Resume Ready" + filename
- Job URL rejects anything that isn't a valid `https://` URL with the exact copy specified, accepts any domain
- Generate is disabled until both inputs are valid
- Loading screen visibly cycles through all four stage messages before the Analysis appears
- Analysis page section order matches the spec above; company/job title/filename reflect the actual input; Overall Fit is qualitative, not a numeric score
- Layout works one-thumb on mobile at standard breakpoints, and feels spacious on desktop
- Keyboard-only navigation reaches and operates every interactive element; focus states are visible; contrast passes WCAG AA
- None of the out-of-scope features (auth, payments, dashboards, etc.) are present anywhere in the build

## Future Work

Real AI provider integration, real resume parsing, numeric/model-backed resume match scoring, Prisma schema + Supabase connection, live Fastify API routes, the remaining three decision types ("Why was I rejected?", "Should I follow up?", "Should I negotiate?"), and anything on the permanent out-of-scope list once the product is ready for it.

**Sprint 1 tech debt, flagged by the final whole-implementation review (not blocking, tracked for whichever sprint touches these next):**
- `OpportunityAnalysisView`'s four inline report sections repeat the same divider Tailwind classes; worth extracting a shared `ReportSection` wrapper next time this file is touched.
- The `jobUrl`/`filename` query-param keys are duplicated as string literals in `apps/web/src/app/page.tsx` and `apps/web/src/app/analysis/page.tsx` with no shared type/constant — low risk today, but a rename in one won't be caught by the compiler in the other.
- `DecisionSelector`'s `onChange` prop is wired to a no-op on the homepage (`() => {}`) since only one decision type exists this sprint. The moment a second decision type ships, `DecisionSelector` needs to become a controlled component (matching `ResumeUpload`/`JobUrlInput`'s pattern) so the homepage form can actually track and submit the selection.
