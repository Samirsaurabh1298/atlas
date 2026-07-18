# Sprint 001 (Atlas UI-First Build) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete Atlas monorepo and ship the Sprint 1 UI flow (decision selector → resume upload → job URL → multi-stage loading → Opportunity Analysis) end-to-end on mocked data, per `docs/superpowers/specs/2026-07-16-sprint-1-ui-design.md`.

**Architecture:** npm workspaces monorepo. `packages/shared` holds the domain contract (Zod-validated types), `packages/ai` holds the interchangeable `AIProvider` interface (unused this sprint), `packages/ui` holds four shadcn-style primitives, `packages/config` holds shared tsconfig/eslint/tailwind config, `packages/parser` and `apps/api` are empty skeletons. `apps/web` (Next.js 15, App Router, React 19) is where all real Sprint 1 logic and UI lives, organized by feature (`resume`, `job`, `decision`, `opportunity`) under `src/features/`.

**Tech Stack:** Next.js 15 (App Router) · React 19 · TypeScript 5 (strict) · Tailwind CSS 3 · React Hook Form + Zod · Vitest + Testing Library + jest-axe · npm workspaces.

**Deviation from the approved spec:** `packages/ui` ships Button, Input, Label, Spinner only — Card is dropped. Nothing in this sprint uses a Card, and the product's own UI philosophy ("no unnecessary cards") plus the founder's "avoid premature abstraction" note both argue against shipping it unused. Report sections use plain semantic `<section>` elements with a border-top divider instead.

---

## File Structure

```
atlas/
  package.json                              # npm workspaces root
  .gitignore
  README.md
  packages/
    config/
      package.json
      tsconfig.base.json
      tailwind-preset.js
      eslint-preset.cjs
      README.md
    shared/
      package.json
      tsconfig.json
      vitest.config.ts
      src/
        domain/
          Company.ts
          Job.ts
          Resume.ts
          Recommendation.ts
          Opportunity.ts
          Opportunity.test.ts
        index.ts
      README.md
    ai/
      package.json
      tsconfig.json
      vitest.config.ts
      src/
        AIProvider.ts
        providers/
          createNotImplementedProvider.ts
          createNotImplementedProvider.test.ts
          index.ts
        index.ts
      README.md
    ui/
      package.json
      tsconfig.json
      src/
        lib/
          utils.ts
        components/
          button.tsx
          input.tsx
          label.tsx
          spinner.tsx
        index.ts
      README.md
    parser/
      package.json
      tsconfig.json
      src/index.ts
      README.md
  apps/
    api/
      package.json
      tsconfig.json
      src/index.ts
      README.md
    web/
      package.json
      tsconfig.json
      next.config.mjs
      .eslintrc.json
      tailwind.config.js
      postcss.config.js
      vitest.config.ts
      vitest.setup.ts
      README.md
      src/
        app/
          layout.tsx
          page.tsx
          page.test.tsx
          globals.css
          analysis/
            loading.tsx
            loading.test.tsx
            page.tsx
            page.test.tsx
        features/
          decision/
            components/
              DecisionSelector.tsx
              DecisionSelector.test.tsx
          resume/
            lib/
              resumeSchema.ts
              resumeSchema.test.ts
            hooks/
              useResumeUpload.ts
              useResumeUpload.test.ts
            components/
              ResumeUpload.tsx
              ResumeUpload.test.tsx
          job/
            lib/
              jobUrlSchema.ts
              jobUrlSchema.test.ts
            components/
              JobUrlInput.tsx
              JobUrlInput.test.tsx
          opportunity/
            lib/
              extractCompanyFromUrl.ts
              extractCompanyFromUrl.test.ts
              extractJobTitleFromUrl.ts
              extractJobTitleFromUrl.test.ts
              mockAnalysisFixture.ts
              generateMockOpportunityAnalysis.ts
              generateMockOpportunityAnalysis.test.ts
            components/
              FitBadge.tsx
              FitBadge.test.tsx
              RecommendationBanner.tsx
              RecommendationBanner.test.tsx
              NextBestAction.tsx
              NextBestAction.test.tsx
              OpportunityAnalysisView.tsx
              OpportunityAnalysisView.test.tsx
  docs/
    superpowers/
      specs/2026-07-16-sprint-1-ui-design.md
      plans/2026-07-16-sprint-1-ui-implementation.md
```

Test coverage is concentrated where real logic lives: validation schemas, the URL-parsing/mock-generation logic, and every interactive component. `packages/ui`'s four primitives and the `packages/parser`/`apps/api` skeletons are intentionally not unit-tested — they're either vendored-style presentational primitives exercised indirectly through the feature components that use them, or deliberately empty scaffolding with no behavior to test.

---

## Phase A — Monorepo Scaffold

### Task 1: Root workspace

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Create the root package.json**

```json
{
  "name": "atlas",
  "private": true,
  "version": "0.0.0",
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "npm run dev -w @atlas/web",
    "build": "npm run build --workspaces --if-present",
    "test": "npm run test --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present"
  },
  "devDependencies": {
    "typescript": "^5.7.2"
  }
}
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
.next/
dist/
coverage/
*.log
.env*.local
```

- [ ] **Step 3: Create the root README**

```markdown
# Atlas

A career decision platform: upload a resume, paste a job URL, get an evidence-based Opportunity Analysis.

## Workspace layout

- `apps/web` — the product (Next.js 15). Everything a user sees lives here.
- `apps/api` — skeleton for the future backend. Empty this sprint.
- `packages/shared` — the domain contract (types + Zod schemas) shared across web/api.
- `packages/ai` — the `AIProvider` interface and interchangeable provider stubs. Unused this sprint.
- `packages/ui` — shadcn-style UI primitives shared across features.
- `packages/parser` — skeleton for future resume parsing. Empty this sprint.
- `packages/config` — shared tsconfig/eslint/tailwind config.

See `docs/superpowers/specs/` for sprint specs and `docs/superpowers/plans/` for implementation plans.

## Getting started

```bash
npm install
npm run dev
```
```

- [ ] **Step 4: Install and initialize**

Run: `npm install`
Expected: completes with only the root `typescript` devDependency installed (no workspaces exist yet, so npm just sets up the root).

- [ ] **Step 5: Commit**

```bash
git add package.json .gitignore README.md package-lock.json
git commit -m "chore: scaffold npm workspaces root"
```

---

### Task 2: packages/config

**Files:**
- Create: `packages/config/package.json`
- Create: `packages/config/tsconfig.base.json`
- Create: `packages/config/tailwind-preset.js`
- Create: `packages/config/eslint-preset.cjs`
- Create: `packages/config/README.md`

No tests: this package exports static config, not behavior — there's nothing meaningful to assert beyond "the file parses," which each consuming package's own successful build/typecheck already proves.

- [ ] **Step 1: Create packages/config/package.json**

```json
{
  "name": "@atlas/config",
  "version": "0.0.0",
  "private": true,
  "exports": {
    "./tsconfig.base.json": "./tsconfig.base.json",
    "./tailwind-preset.js": "./tailwind-preset.js",
    "./eslint-preset.cjs": "./eslint-preset.cjs"
  }
}
```

- [ ] **Step 2: Create packages/config/tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noUncheckedIndexedAccess": true
  }
}
```

- [ ] **Step 3: Create packages/config/tailwind-preset.js**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#2563eb",
          foreground: "#ffffff"
        }
      }
    }
  }
}
```

- [ ] **Step 4: Create packages/config/eslint-preset.cjs**

```js
module.exports = {
  extends: ["next/core-web-vitals"],
  plugins: ["@typescript-eslint"],
  rules: {
    "@typescript-eslint/no-unused-vars": "warn"
  }
}
```

- [ ] **Step 5: Create packages/config/README.md**

```markdown
# @atlas/config

**Purpose:** single source of truth for TypeScript, ESLint, and Tailwind configuration shared across every app and package.

**Responsibilities:** export `tsconfig.base.json`, `eslint-preset.cjs`, and `tailwind-preset.js` for other workspaces to extend.

**What belongs here:** shared, static configuration values only.

**What does NOT belong here:** application code, business logic, or anything with runtime behavior. If it needs a test, it doesn't belong in this package.
```

- [ ] **Step 6: Verify the workspace picks it up**

Run: `npm install`
Expected: `packages/config` is now listed under the workspaces in `npm ls --workspaces` (or no error running `npm install`).

- [ ] **Step 7: Commit**

```bash
git add packages/config package-lock.json
git commit -m "chore: add @atlas/config shared tsconfig/eslint/tailwind config"
```

---

### Task 3: packages/shared — domain types

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/vitest.config.ts`
- Create: `packages/shared/src/domain/Company.ts`
- Create: `packages/shared/src/domain/Job.ts`
- Create: `packages/shared/src/domain/Resume.ts`
- Create: `packages/shared/src/domain/Recommendation.ts`
- Create: `packages/shared/src/domain/Opportunity.ts`
- Test: `packages/shared/src/domain/Opportunity.test.ts`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/README.md`

- [ ] **Step 1: Create packages/shared/package.json**

```json
{
  "name": "@atlas/shared",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "test": "vitest run"
  },
  "dependencies": {
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create packages/shared/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create packages/shared/vitest.config.ts**

```ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    globals: true
  }
})
```

- [ ] **Step 4: Create the plain domain types (no tests — no behavior to assert)**

`packages/shared/src/domain/Company.ts`:
```ts
export interface Company {
  name: string
}
```

`packages/shared/src/domain/Job.ts`:
```ts
export interface Job {
  title: string
  url: string
}
```

`packages/shared/src/domain/Resume.ts`:
```ts
export interface Resume {
  filename: string
}
```

- [ ] **Step 5: Write the failing test for the Recommendation/Confidence schemas**

`packages/shared/src/domain/Opportunity.test.ts`:
```ts
import { describe, expect, it } from "vitest"
import { OverallFitSchema } from "./Opportunity"
import { RecommendationSchema, ConfidenceSchema } from "./Recommendation"

describe("RecommendationSchema", () => {
  it("accepts apply and skip", () => {
    expect(RecommendationSchema.safeParse("apply").success).toBe(true)
    expect(RecommendationSchema.safeParse("skip").success).toBe(true)
  })

  it("rejects anything else", () => {
    expect(RecommendationSchema.safeParse("maybe").success).toBe(false)
  })
})

describe("ConfidenceSchema", () => {
  it("accepts high, medium, low", () => {
    expect(ConfidenceSchema.safeParse("high").success).toBe(true)
    expect(ConfidenceSchema.safeParse("medium").success).toBe(true)
    expect(ConfidenceSchema.safeParse("low").success).toBe(true)
  })

  it("rejects anything else", () => {
    expect(ConfidenceSchema.safeParse("certain").success).toBe(false)
  })
})

describe("OverallFitSchema", () => {
  it("accepts strong, good, moderate, weak", () => {
    for (const value of ["strong", "good", "moderate", "weak"]) {
      expect(OverallFitSchema.safeParse(value).success).toBe(true)
    }
  })

  it("rejects anything else", () => {
    expect(OverallFitSchema.safeParse("excellent").success).toBe(false)
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm install && npm run test -w @atlas/shared`
Expected: FAIL — `Recommendation.ts` and `Opportunity.ts` don't exist yet.

- [ ] **Step 7: Create Recommendation.ts and Opportunity.ts**

`packages/shared/src/domain/Recommendation.ts`:
```ts
import { z } from "zod"

export const RecommendationSchema = z.enum(["apply", "skip"])
export type RecommendationValue = z.infer<typeof RecommendationSchema>

export const ConfidenceSchema = z.enum(["high", "medium", "low"])
export type ConfidenceValue = z.infer<typeof ConfidenceSchema>

export interface Recommendation {
  value: RecommendationValue
  confidence: ConfidenceValue
  reasoning: string
}
```

`packages/shared/src/domain/Opportunity.ts`:
```ts
import { z } from "zod"
import type { Company } from "./Company"
import type { Job } from "./Job"
import type { Resume } from "./Resume"
import type { Recommendation } from "./Recommendation"

export const OverallFitSchema = z.enum(["strong", "good", "moderate", "weak"])
export type OverallFit = z.infer<typeof OverallFitSchema>

export interface OpportunityAnalysis {
  company: Company
  job: Job
  resume: Resume
  recommendation: Recommendation
  overallFit: OverallFit
  strengths: string[]
  missingSkills: string[]
  estimatedEffort: string
  nextBestAction: string
}

export interface OpportunityAnalysisInput {
  jobUrl: string
  resumeFilename: string
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm run test -w @atlas/shared`
Expected: PASS (8 assertions across 3 describe blocks)

- [ ] **Step 9: Create the barrel export**

`packages/shared/src/index.ts`:
```ts
export * from "./domain/Company"
export * from "./domain/Job"
export * from "./domain/Resume"
export * from "./domain/Recommendation"
export * from "./domain/Opportunity"
```

- [ ] **Step 10: Create packages/shared/README.md**

```markdown
# @atlas/shared

**Purpose:** the domain contract Atlas is built on — the types and Zod schemas that describe a Company, Job, Resume, Recommendation, and the OpportunityAnalysis they compose into.

**Responsibilities:** define these types once so `apps/web`, `apps/api` (future), and `packages/ai` all agree on the same shape.

**What belongs here:** cross-application domain types and their runtime validation schemas — nothing that's specific to how the web app displays them or how any one AI provider produces them.

**What does NOT belong here:** UI components, mock/fixture data, HTTP or database code, provider-specific logic.
```

- [ ] **Step 11: Commit**

```bash
git add packages/shared package-lock.json
git commit -m "feat: add @atlas/shared domain types and schemas"
```

---

### Task 4: packages/ai — AIProvider interface and stub providers

**Files:**
- Create: `packages/ai/package.json`
- Create: `packages/ai/tsconfig.json`
- Create: `packages/ai/vitest.config.ts`
- Create: `packages/ai/src/AIProvider.ts`
- Create: `packages/ai/src/providers/createNotImplementedProvider.ts`
- Test: `packages/ai/src/providers/createNotImplementedProvider.test.ts`
- Create: `packages/ai/src/providers/index.ts`
- Create: `packages/ai/src/index.ts`
- Create: `packages/ai/README.md`

- [ ] **Step 1: Create packages/ai/package.json**

```json
{
  "name": "@atlas/ai",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "test": "vitest run"
  },
  "dependencies": {
    "@atlas/shared": "*"
  },
  "devDependencies": {
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create packages/ai/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create packages/ai/vitest.config.ts**

```ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    globals: true
  }
})
```

- [ ] **Step 4: Create the AIProvider interface (no test — a type-only contract)**

`packages/ai/src/AIProvider.ts`:
```ts
import type { OpportunityAnalysis, OpportunityAnalysisInput } from "@atlas/shared"

export interface AIProvider {
  readonly name: string
  generateOpportunityAnalysis(input: OpportunityAnalysisInput): Promise<OpportunityAnalysis>
}
```

- [ ] **Step 5: Write the failing test for the stub provider factory**

`packages/ai/src/providers/createNotImplementedProvider.test.ts`:
```ts
import { describe, expect, it } from "vitest"
import { createNotImplementedProvider } from "./createNotImplementedProvider"

describe("createNotImplementedProvider", () => {
  it("carries the given provider name", () => {
    const provider = createNotImplementedProvider("OpenAI")
    expect(provider.name).toBe("OpenAI")
  })

  it("rejects when asked to generate an analysis", async () => {
    const provider = createNotImplementedProvider("Claude")
    await expect(
      provider.generateOpportunityAnalysis({ jobUrl: "https://example.com", resumeFilename: "resume.pdf" })
    ).rejects.toThrow("Claude provider is not implemented yet.")
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm install && npm run test -w @atlas/ai`
Expected: FAIL — `createNotImplementedProvider.ts` doesn't exist yet.

- [ ] **Step 7: Implement createNotImplementedProvider**

`packages/ai/src/providers/createNotImplementedProvider.ts`:
```ts
import type { AIProvider } from "../AIProvider"

export function createNotImplementedProvider(name: string): AIProvider {
  return {
    name,
    async generateOpportunityAnalysis() {
      throw new Error(`${name} provider is not implemented yet.`)
    }
  }
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm run test -w @atlas/ai`
Expected: PASS (2 tests)

- [ ] **Step 9: Create the four interchangeable stub providers**

`packages/ai/src/providers/index.ts`:
```ts
import { createNotImplementedProvider } from "./createNotImplementedProvider"

export const openAIProvider = createNotImplementedProvider("OpenAI")
export const claudeProvider = createNotImplementedProvider("Claude")
export const geminiProvider = createNotImplementedProvider("Gemini")
export const groqProvider = createNotImplementedProvider("Groq")
```

`packages/ai/src/index.ts`:
```ts
export type { AIProvider } from "./AIProvider"
export * from "./providers"
```

- [ ] **Step 10: Create packages/ai/README.md**

```markdown
# @atlas/ai

**Purpose:** make AI providers interchangeable. Business logic should depend on the `AIProvider` interface, never on OpenAI/Claude/Gemini/Groq directly.

**Responsibilities:** define `AIProvider`; export one stub instance per provider (`openAIProvider`, `claudeProvider`, `geminiProvider`, `groqProvider`) built from `createNotImplementedProvider`.

**What belongs here:** the provider interface, and provider implementations once a sprint actually calls one.

**What does NOT belong here:** API keys, HTTP calls, prompt templates, or any business logic that decides *when* to call a provider — that lives in `apps/web` (or `apps/api` later), which depends on this package, not the other way around. This sprint, no provider is actually called — every provider throws.
```

- [ ] **Step 11: Commit**

```bash
git add packages/ai package-lock.json
git commit -m "feat: add @atlas/ai AIProvider interface and stub providers"
```

---

### Task 5: packages/ui — shadcn-style primitives

**Files:**
- Create: `packages/ui/package.json`
- Create: `packages/ui/tsconfig.json`
- Create: `packages/ui/src/lib/utils.ts`
- Create: `packages/ui/src/components/button.tsx`
- Create: `packages/ui/src/components/input.tsx`
- Create: `packages/ui/src/components/label.tsx`
- Create: `packages/ui/src/components/spinner.tsx`
- Create: `packages/ui/src/index.ts`
- Create: `packages/ui/README.md`

No tests here — see the File Structure note above. These four primitives are exercised through the feature-component tests in Phase C, which is where their actual behavior (disabled state, focus rings, etc.) matters.

- [ ] **Step 1: Create packages/ui/package.json**

```json
{
  "name": "@atlas/ui",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "dependencies": {
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.5"
  },
  "peerDependencies": {
    "react": "^19.0.0"
  }
}
```

- [ ] **Step 2: Create packages/ui/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create the cn() utility**

`packages/ui/src/lib/utils.ts`:
```ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 4: Create the Button primitive**

`packages/ui/src/components/button.tsx`:
```tsx
import { type ButtonHTMLAttributes, forwardRef } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500",
  {
    variants: {
      variant: {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary:
          "border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50"
      },
      size: {
        default: "h-11 w-full px-6 sm:w-auto"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "default"
    }
  }
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
)
Button.displayName = "Button"
```

- [ ] **Step 5: Create the Input primitive**

`packages/ui/src/components/input.tsx`:
```tsx
import { type InputHTMLAttributes, forwardRef } from "react"
import { cn } from "../lib/utils"

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-base text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
        className
      )}
      {...props}
    />
  )
)
Input.displayName = "Input"
```

- [ ] **Step 6: Create the Label primitive**

`packages/ui/src/components/label.tsx`:
```tsx
import { type LabelHTMLAttributes, forwardRef } from "react"
import { cn } from "../lib/utils"

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn("text-sm font-medium text-neutral-700 dark:text-neutral-300", className)}
      {...props}
    />
  )
)
Label.displayName = "Label"
```

- [ ] **Step 7: Create the Spinner primitive**

`packages/ui/src/components/spinner.tsx`:
```tsx
import { cn } from "../lib/utils"

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="presentation"
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-blue-600",
        className
      )}
    />
  )
}
```

- [ ] **Step 8: Create the barrel export**

`packages/ui/src/index.ts`:
```ts
export * from "./components/button"
export * from "./components/input"
export * from "./components/label"
export * from "./components/spinner"
export * from "./lib/utils"
```

- [ ] **Step 9: Create packages/ui/README.md**

```markdown
# @atlas/ui

**Purpose:** shared, presentational UI primitives — the shadcn/ui-style building blocks every feature composes.

**Responsibilities:** Button, Input, Label, Spinner, and the `cn()` class-merging helper.

**What belongs here:** generic, reusable, unstyled-of-business-logic primitives used by more than one feature.

**What does NOT belong here:** anything feature-specific (a resume dropzone, a job URL field, a report section) — those compose these primitives from `apps/web/src/features/*`. No Card component — nothing in the product needs one, and the product's UI philosophy explicitly rules out unnecessary cards.
```

- [ ] **Step 10: Commit**

```bash
git add packages/ui package-lock.json
git commit -m "feat: add @atlas/ui shared primitives (Button, Input, Label, Spinner)"
```

---

### Task 6: packages/parser skeleton

**Files:**
- Create: `packages/parser/package.json`
- Create: `packages/parser/tsconfig.json`
- Create: `packages/parser/src/index.ts`
- Create: `packages/parser/README.md`

- [ ] **Step 1: Create packages/parser/package.json**

```json
{
  "name": "@atlas/parser",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

- [ ] **Step 2: Create packages/parser/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create the placeholder entrypoint**

`packages/parser/src/index.ts`:
```ts
// Intentionally empty: real resume PDF parsing lands in a future sprint.
export {}
```

- [ ] **Step 4: Create packages/parser/README.md**

```markdown
# @atlas/parser

**Purpose:** real resume (and eventually job posting) parsing — extracting structured data from a PDF, not the URL-guessing mock logic Sprint 1 uses.

**Responsibilities:** empty this sprint. Future: PDF text extraction, section detection (experience, skills, education), structured Resume output matching `@atlas/shared`'s `Resume` type.

**What belongs here:** real parsing logic and its tests, once a sprint calls for it.

**What does NOT belong here:** the Sprint 1 mock company/job-title guessing logic — that's throwaway UX-illusion code and lives in `apps/web/src/features/opportunity/lib`, not here.
```

- [ ] **Step 5: Commit**

```bash
git add packages/parser package-lock.json
git commit -m "chore: add @atlas/parser skeleton"
```

---

### Task 7: apps/api skeleton

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/src/index.ts`
- Create: `apps/api/README.md`

- [ ] **Step 1: Create apps/api/package.json**

```json
{
  "name": "@atlas/api",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

- [ ] **Step 2: Create apps/api/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "declaration": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create the placeholder entrypoint**

`apps/api/src/index.ts`:
```ts
// Intentionally empty: the Fastify API lands in a future sprint.
export {}
```

- [ ] **Step 4: Create apps/api/README.md**

```markdown
# @atlas/api

**Purpose:** the future Fastify backend — real AI calls, Prisma/Supabase persistence, the real (non-mocked) Opportunity Analysis pipeline.

**Responsibilities:** empty this sprint. Future: Fastify routes, Prisma schema, calling into `@atlas/ai` and `@atlas/parser`.

**What belongs here:** server-side business logic, database access, real AI provider calls.

**What does NOT belong here:** anything the browser needs directly (that's `apps/web`), and no UI code of any kind.
```

- [ ] **Step 5: Commit**

```bash
git add apps/api package-lock.json
git commit -m "chore: add @atlas/api skeleton"
```

---

## Phase B — apps/web Scaffold

### Task 8: Next.js app setup

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.mjs`
- Create: `apps/web/.eslintrc.json`
- Create: `apps/web/tailwind.config.js`
- Create: `apps/web/postcss.config.js`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/vitest.setup.ts`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/globals.css`
- Create: `apps/web/README.md`

- [ ] **Step 1: Create apps/web/package.json**

```json
{
  "name": "@atlas/web",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@atlas/ai": "*",
    "@atlas/shared": "*",
    "@atlas/ui": "*",
    "@hookform/resolvers": "^3.9.1",
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-hook-form": "^7.54.0",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "@types/jest-axe": "^3.5.9",
    "@types/node": "^20.17.6",
    "autoprefixer": "^10.4.20",
    "eslint": "^8.57.1",
    "eslint-config-next": "^15.1.0",
    "jest-axe": "^9.0.0",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.15",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create apps/web/tsconfig.json**

```json
{
  "extends": "@atlas/config/tsconfig.base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "noEmit": true,
    "incremental": true,
    "allowJs": true,
    "plugins": [{ "name": "next" }],
    "types": ["vitest/globals"],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`"types": ["vitest/globals"]` is required because `vitest.config.ts` sets `test.globals: true` — without it, TypeScript resolves `describe`/`it`/`expect` via `@types/jest` (pulled in transitively by `@types/jest-axe`) instead of Vitest's own types, and `vi` (Vitest-only, no Jest equivalent) fails to resolve at all.

- [ ] **Step 3: Create apps/web/next.config.mjs**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@atlas/ui", "@atlas/shared", "@atlas/ai"]
}

export default nextConfig
```

- [ ] **Step 3b: Create apps/web/.eslintrc.json**

This wires `next lint` to the shared preset from `@atlas/config` created in Task 2, so that package's `eslint-preset.cjs` is actually consumed rather than sitting unused. Use a relative path, not the `@atlas/config/...` package specifier — ESLint 8's legacy `.eslintrc` config loader only resolves `extends` values that are relative/absolute paths or `eslint-config-*`-named packages, not arbitrary scoped-package subpaths (confirmed the package-specifier form fails with "Failed to load config").

```json
{
  "extends": "../../packages/config/eslint-preset.cjs"
}
```

- [ ] **Step 4: Create apps/web/tailwind.config.js**

```js
const preset = require("@atlas/config/tailwind-preset.js")

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  darkMode: "media",
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ]
}
```

- [ ] **Step 5: Create apps/web/postcss.config.js**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
}
```

- [ ] **Step 6: Create apps/web/vitest.config.ts**

```ts
import path from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"]
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  }
})
```

- [ ] **Step 7: Create apps/web/vitest.setup.ts**

```ts
import "@testing-library/jest-dom/vitest"
import { expect } from "vitest"
import { toHaveNoViolations } from "jest-axe"

expect.extend(toHaveNoViolations)
```

- [ ] **Step 8: Create the root layout and global styles**

`apps/web/src/app/layout.tsx`:
```tsx
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Atlas",
  description: "Every career decision deserves evidence."
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50">
        {children}
      </body>
    </html>
  )
}
```

`apps/web/src/app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 9: Create apps/web/README.md**

```markdown
# @atlas/web

**Purpose:** the Atlas product. Every screen a user sees in Sprint 1 lives here.

**Responsibilities:** the homepage (decision selector + resume/job form), the multi-stage loading screen, and the Opportunity Analysis page — all on mocked data.

**What belongs here:** Next.js routes (`src/app`), and feature code organized by domain concept under `src/features/<feature>/{components,hooks,lib,types}`.

**What does NOT belong here:** generic UI primitives (→ `@atlas/ui`), the domain contract (→ `@atlas/shared`), real AI calls (→ `@atlas/ai`, unused this sprint), real resume parsing (→ `@atlas/parser`, unused this sprint).
```

- [ ] **Step 10: Install and verify the app boots**

Run: `npm install && npm run dev -w @atlas/web`
Expected: Next.js dev server starts without error (Ctrl+C to stop after confirming). Visiting `http://localhost:3000` shows a blank white page (no `page.tsx` yet — that's Task 17) without a server error.

- [ ] **Step 11: Commit**

```bash
git add apps/web package-lock.json
git commit -m "chore: scaffold @atlas/web Next.js app"
```

---

## Phase C — Features

### Task 9: features/resume — validation schema

**Files:**
- Create: `apps/web/src/features/resume/lib/resumeSchema.ts`
- Test: `apps/web/src/features/resume/lib/resumeSchema.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest"
import { resumeFileSchema } from "./resumeSchema"

function makeFile(name: string, type: string, sizeBytes: number) {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe("resumeFileSchema", () => {
  it("accepts a PDF under 5MB", () => {
    const file = makeFile("resume.pdf", "application/pdf", 1024)
    expect(resumeFileSchema.safeParse(file).success).toBe(true)
  })

  it("rejects a non-PDF file", () => {
    const file = makeFile("resume.docx", "application/msword", 1024)
    const result = resumeFileSchema.safeParse(file)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Please upload a PDF resume.")
    }
  })

  it("rejects a PDF over 5MB", () => {
    const file = makeFile("resume.pdf", "application/pdf", 6 * 1024 * 1024)
    const result = resumeFileSchema.safeParse(file)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Resume size must be less than 5 MB.")
    }
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm install && npm run test -w @atlas/web -- resumeSchema.test.ts`
Expected: FAIL — `resumeSchema.ts` doesn't exist yet.

- [ ] **Step 3: Implement resumeSchema.ts**

```ts
import { z } from "zod"

export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024

export const resumeFileSchema = z
  .instanceof(File)
  .refine((file) => file.type === "application/pdf", {
    message: "Please upload a PDF resume."
  })
  .refine((file) => file.size <= MAX_RESUME_SIZE_BYTES, {
    message: "Resume size must be less than 5 MB."
  })
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- resumeSchema.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/resume/lib
git commit -m "feat: add resume file validation schema"
```

---

### Task 10: features/resume — useResumeUpload hook

**Files:**
- Create: `apps/web/src/features/resume/hooks/useResumeUpload.ts`
- Test: `apps/web/src/features/resume/hooks/useResumeUpload.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useResumeUpload } from "./useResumeUpload"

function makeFile(name: string, type: string, sizeBytes = 1024) {
  return new File([new Uint8Array(sizeBytes)], name, { type })
}

describe("useResumeUpload", () => {
  it("starts with no file and no error", () => {
    const { result } = renderHook(() => useResumeUpload())
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it("accepts a valid PDF", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.pdf", "application/pdf")))
    expect(result.current.file?.name).toBe("resume.pdf")
    expect(result.current.error).toBeNull()
  })

  it("rejects a non-PDF file and keeps file null", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.docx", "application/msword")))
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBe("Please upload a PDF resume.")
  })

  it("clears file and error when selectFile(null) is called", () => {
    const { result } = renderHook(() => useResumeUpload())
    act(() => result.current.selectFile(makeFile("resume.pdf", "application/pdf")))
    act(() => result.current.selectFile(null))
    expect(result.current.file).toBeNull()
    expect(result.current.error).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- useResumeUpload.test.ts`
Expected: FAIL — `useResumeUpload.ts` doesn't exist yet.

- [ ] **Step 3: Implement useResumeUpload.ts**

```ts
import { useCallback, useState } from "react"
import { resumeFileSchema } from "../lib/resumeSchema"

interface UseResumeUploadResult {
  file: File | null
  error: string | null
  selectFile: (file: File | null) => void
}

export function useResumeUpload(): UseResumeUploadResult {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const selectFile = useCallback((candidate: File | null) => {
    if (!candidate) {
      setFile(null)
      setError(null)
      return
    }

    const result = resumeFileSchema.safeParse(candidate)
    if (!result.success) {
      setFile(null)
      setError(result.error.issues[0]?.message ?? "Please upload a PDF resume.")
      return
    }

    setFile(result.data)
    setError(null)
  }, [])

  return { file, error, selectFile }
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- useResumeUpload.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/resume/hooks
git commit -m "feat: add useResumeUpload hook"
```

---

### Task 11: features/resume — ResumeUpload component

**Files:**
- Create: `apps/web/src/features/resume/components/ResumeUpload.tsx`
- Test: `apps/web/src/features/resume/components/ResumeUpload.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ResumeUpload } from "./ResumeUpload"

describe("ResumeUpload", () => {
  it("shows the empty prompt when no file is selected", () => {
    render(<ResumeUpload value={null} onChange={vi.fn()} />)
    expect(screen.getByText(/drag and drop your resume/i)).toBeInTheDocument()
  })

  it("shows Resume Ready with the filename once a file is selected", () => {
    const file = new File([new Uint8Array(10)], "Samir_Saurabh_Resume.pdf", { type: "application/pdf" })
    render(<ResumeUpload value={file} onChange={vi.fn()} />)
    expect(screen.getByText(/resume ready/i)).toBeInTheDocument()
    expect(screen.getByText("Samir_Saurabh_Resume.pdf")).toBeInTheDocument()
  })

  it("shows an inline error with role alert when error is set", () => {
    render(<ResumeUpload value={null} onChange={vi.fn()} error="Please upload a PDF resume." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Please upload a PDF resume.")
  })

  it("calls onChange with the selected file", async () => {
    const onChange = vi.fn()
    render(<ResumeUpload value={null} onChange={onChange} />)
    const file = new File([new Uint8Array(10)], "resume.pdf", { type: "application/pdf" })
    const input = screen.getByLabelText(/resume/i, { selector: "input" })
    await userEvent.upload(input, file)
    expect(onChange).toHaveBeenCalledWith(file)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- ResumeUpload.test.tsx`
Expected: FAIL — `ResumeUpload.tsx` doesn't exist yet.

- [ ] **Step 3: Implement ResumeUpload.tsx**

```tsx
"use client"

import { useId, useRef } from "react"
import { cn } from "@atlas/ui"

interface ResumeUploadProps {
  value: File | null
  onChange: (file: File | null) => void
  error?: string
}

export function ResumeUpload({ value, onChange, error }: ResumeUploadProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFiles(files: FileList | null) {
    onChange(files?.[0] ?? null)
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Resume
      </label>
      {/*
        The dropzone itself carries no interactive role: the real interactive control is the
        native file input below it. Giving this wrapper `role="button"` + `tabIndex` would nest
        one interactive control inside another (axe-core's `nested-interactive` rule), which
        assistive tech can't operate reliably. Clicking/dragging onto the wrapper still works
        because it forwards to the (visually hidden but focusable) input.

        No custom onKeyDown is needed: the input is a normal (not tabIndex={-1}, not
        aria-hidden) focusable element, so Tab reaches it directly and every evergreen browser
        already opens the file picker on Enter/Space when a native <input type="file"> has
        focus. Don't reintroduce a wrapper button/keydown handler to "fix" this.

        The error state is deliberately split: the visible red border lives on this div (the
        thing a sighted user actually sees), while aria-invalid/aria-describedby live on the
        input (the thing assistive tech actually focuses). Don't collapse them onto one element
        — this file has already had two contradicting accessibility fixes; this is the settled
        answer.
      */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFiles(event.dataTransfer.files)
        }}
        className={cn(
          "flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-neutral-300 px-4 py-6 text-center text-sm text-neutral-500 transition-colors hover:border-neutral-400 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 dark:border-neutral-700",
          error && "border-red-400"
        )}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf"
          className="sr-only"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => handleFiles(event.target.files)}
        />
        {value ? (
          <p className="text-neutral-900 dark:text-neutral-50">
            <span className="font-medium">✓ Resume Ready</span>
            <br />
            <span>{value.name}</span>
          </p>
        ) : (
          <p>Drag and drop your resume, or click to browse (PDF, up to 5MB)</p>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
```

**Revision history on this component's accessibility markup (read before touching it again):** the first version (Task 11) nested a real `<input>` inside a `role="button"` div with `aria-invalid`/`aria-describedby` on the div. That was itself revised (still Task 11) to add `tabIndex={-1}`/`aria-hidden` to the input so the div became the sole interactive control. Task 20's automated `jest-axe` check caught that THIS was still a `nested-interactive` violation — hiding the input from the accessibility tree doesn't make axe stop treating it as nested interactive markup. The version above is the final, axe-clean answer: the div has no role/tabIndex at all (pure decorative click/drag target), and the native, normally-focusable input is the one and only interactive control, carrying its own `aria-invalid`/`aria-describedby`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- ResumeUpload.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/resume/components
git commit -m "feat: add ResumeUpload component"
```

---

### Task 12: features/job — validation schema and JobUrlInput component

**Files:**
- Create: `apps/web/src/features/job/lib/jobUrlSchema.ts`
- Test: `apps/web/src/features/job/lib/jobUrlSchema.test.ts`
- Create: `apps/web/src/features/job/components/JobUrlInput.tsx`
- Test: `apps/web/src/features/job/components/JobUrlInput.test.tsx`

- [ ] **Step 1: Write the failing schema test**

```ts
import { describe, expect, it } from "vitest"
import { jobUrlSchema } from "./jobUrlSchema"

describe("jobUrlSchema", () => {
  it("accepts a valid https URL", () => {
    expect(jobUrlSchema.safeParse("https://jobs.apple.com/jobs/senior-backend-engineer").success).toBe(true)
  })

  it("rejects an empty string", () => {
    const result = jobUrlSchema.safeParse("")
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Please enter a valid job URL.")
  })

  it("rejects a non-https URL", () => {
    const result = jobUrlSchema.safeParse("http://example.com/job")
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.message).toBe("Please enter a valid job URL.")
  })

  it("rejects a non-URL string", () => {
    const result = jobUrlSchema.safeParse("not a url")
    expect(result.success).toBe(false)
  })

  it("trims incidental whitespace before validating", () => {
    const result = jobUrlSchema.safeParse("  https://jobs.apple.com/jobs/senior-backend-engineer  ")
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe("https://jobs.apple.com/jobs/senior-backend-engineer")
    }
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- jobUrlSchema.test.ts`
Expected: FAIL — `jobUrlSchema.ts` doesn't exist yet.

- [ ] **Step 3: Implement jobUrlSchema.ts**

```ts
import { z } from "zod"

export const jobUrlSchema = z
  .string()
  .trim()
  .min(1, { message: "Please enter a valid job URL." })
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:"
    } catch {
      return false
    }
  }, { message: "Please enter a valid job URL." })
```

`.trim()` runs before the length/URL checks so incidental whitespace never reaches downstream consumers (e.g. the URL-parsing mock logic in Task 15) — an all-whitespace string trims to `""` and correctly fails `.min(1)`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- jobUrlSchema.test.ts`
Expected: PASS (5 tests)

- [ ] **Step 5: Write the failing component test**

```tsx
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JobUrlInput } from "./JobUrlInput"

describe("JobUrlInput", () => {
  it("renders a labeled URL field", () => {
    render(<JobUrlInput value="" onChange={vi.fn()} />)
    expect(screen.getByLabelText(/job url/i)).toBeInTheDocument()
  })

  it("calls onChange as the user types", async () => {
    const onChange = vi.fn()
    render(<JobUrlInput value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText(/job url/i), "h")
    expect(onChange).toHaveBeenCalledWith("h")
  })

  it("shows an inline error with role alert when error is set", () => {
    render(<JobUrlInput value="bad" onChange={vi.fn()} error="Please enter a valid job URL." />)
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter a valid job URL.")
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- JobUrlInput.test.tsx`
Expected: FAIL — `JobUrlInput.tsx` doesn't exist yet.

- [ ] **Step 7: Implement JobUrlInput.tsx**

```tsx
"use client"

import { useId } from "react"
import { Input, Label } from "@atlas/ui"

interface JobUrlInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export function JobUrlInput({ value, onChange, error }: JobUrlInputProps) {
  const inputId = useId()
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>Job URL</Label>
      <Input
        id={inputId}
        type="url"
        inputMode="url"
        placeholder="https://company.com/careers/senior-engineer"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- JobUrlInput.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/features/job
git commit -m "feat: add job URL validation schema and JobUrlInput component"
```

---

### Task 13: features/decision — DecisionSelector component

**Files:**
- Create: `apps/web/src/features/decision/components/DecisionSelector.tsx`
- Test: `apps/web/src/features/decision/components/DecisionSelector.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DecisionSelector } from "./DecisionSelector"

describe("DecisionSelector", () => {
  it("shows the question and all four options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByText(/what decision are you trying to make/i)).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /why was i rejected/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i follow up/i })).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i negotiate/i })).toBeInTheDocument()
  })

  it("only 'Should I apply?' is enabled and checked by default", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeEnabled()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeChecked()
    expect(screen.getByRole("radio", { name: /why was i rejected/i })).toBeDisabled()
    expect(screen.getByRole("radio", { name: /should i follow up/i })).toBeDisabled()
    expect(screen.getByRole("radio", { name: /should i negotiate/i })).toBeDisabled()
  })

  it("shows Coming Soon on the three disabled options", () => {
    render(<DecisionSelector onChange={vi.fn()} />)
    expect(screen.getAllByText(/coming soon/i)).toHaveLength(3)
  })

  it("clicking a disabled option does not call onChange", async () => {
    const onChange = vi.fn()
    render(<DecisionSelector onChange={onChange} />)
    await userEvent.click(screen.getByRole("radio", { name: /why was i rejected/i }))
    expect(onChange).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- DecisionSelector.test.tsx`
Expected: FAIL — `DecisionSelector.tsx` doesn't exist yet.

- [ ] **Step 3: Implement DecisionSelector.tsx**

```tsx
"use client"

interface DecisionOption {
  id: string
  label: string
  enabled: boolean
}

const DECISION_OPTIONS: DecisionOption[] = [
  { id: "apply", label: "Should I apply?", enabled: true },
  { id: "rejected", label: "Why was I rejected?", enabled: false },
  { id: "follow-up", label: "Should I follow up?", enabled: false },
  { id: "negotiate", label: "Should I negotiate?", enabled: false }
]

interface DecisionSelectorProps {
  onChange: (value: "apply") => void
}

export function DecisionSelector({ onChange }: DecisionSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        What decision are you trying to make?
      </legend>
      <div className="flex flex-col gap-2">
        {DECISION_OPTIONS.map((option) => (
          <label
            key={option.id}
            className="flex items-center gap-3 rounded-md border border-neutral-200 px-4 py-3 text-sm has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 dark:border-neutral-800"
          >
            <input
              type="radio"
              name="decision"
              value={option.id}
              defaultChecked={option.id === "apply"}
              disabled={!option.enabled}
              onChange={() => option.enabled && onChange("apply")}
            />
            <span>{option.label}</span>
            {!option.enabled && <span className="text-xs text-neutral-400">Coming Soon</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- DecisionSelector.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/decision
git commit -m "feat: add DecisionSelector component"
```

---

### Task 14: features/opportunity — URL parsing (company + job title)

**Files:**
- Create: `apps/web/src/features/opportunity/lib/extractCompanyFromUrl.ts`
- Test: `apps/web/src/features/opportunity/lib/extractCompanyFromUrl.test.ts`
- Create: `apps/web/src/features/opportunity/lib/extractJobTitleFromUrl.ts`
- Test: `apps/web/src/features/opportunity/lib/extractJobTitleFromUrl.test.ts`

- [ ] **Step 1: Write the failing test for extractCompanyFromUrl**

```ts
import { describe, expect, it } from "vitest"
import { extractCompanyFromUrl } from "./extractCompanyFromUrl"

describe("extractCompanyFromUrl", () => {
  it("extracts the company from a bare domain", () => {
    expect(extractCompanyFromUrl("https://oracle.com/careers/123")).toBe("Oracle")
  })

  it("strips a jobs. subdomain", () => {
    expect(extractCompanyFromUrl("https://jobs.apple.com/jobs/senior-engineer")).toBe("Apple")
  })

  it("strips multiple noise subdomains", () => {
    expect(extractCompanyFromUrl("https://search.jobs.barclays.com/jobs/123")).toBe("Barclays")
  })

  it("falls back to 'this company' for an unparseable URL", () => {
    expect(extractCompanyFromUrl("not a url")).toBe("this company")
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- extractCompanyFromUrl.test.ts`
Expected: FAIL — `extractCompanyFromUrl.ts` doesn't exist yet.

- [ ] **Step 3: Implement extractCompanyFromUrl.ts**

```ts
const SUBDOMAIN_NOISE = new Set(["jobs", "careers", "search", "www"])

export function extractCompanyFromUrl(jobUrl: string): string {
  try {
    const { hostname } = new URL(jobUrl)
    const labels = hostname.split(".").filter((label) => !SUBDOMAIN_NOISE.has(label))
    const companyLabel = labels.length > 1 ? labels[labels.length - 2] : labels[0]

    if (!companyLabel) return "this company"
    return companyLabel.charAt(0).toUpperCase() + companyLabel.slice(1)
  } catch {
    return "this company"
  }
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- extractCompanyFromUrl.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Write the failing test for extractJobTitleFromUrl**

```ts
import { describe, expect, it } from "vitest"
import { extractJobTitleFromUrl } from "./extractJobTitleFromUrl"

describe("extractJobTitleFromUrl", () => {
  it("extracts a title from a hyphenated path segment", () => {
    expect(extractJobTitleFromUrl("https://jobs.apple.com/jobs/senior-backend-engineer")).toBe(
      "Senior Backend Engineer"
    )
  })

  it("falls back to Software Engineer when the path has nothing usable", () => {
    expect(extractJobTitleFromUrl("https://oracle.com/")).toBe("Software Engineer")
  })

  it("falls back to Software Engineer for an unparseable URL", () => {
    expect(extractJobTitleFromUrl("not a url")).toBe("Software Engineer")
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- extractJobTitleFromUrl.test.ts`
Expected: FAIL — `extractJobTitleFromUrl.ts` doesn't exist yet.

- [ ] **Step 7: Implement extractJobTitleFromUrl.ts**

```ts
const PATH_NOISE_SEGMENTS = new Set([
  "jobs",
  "job",
  "careers",
  "career",
  "job-posting",
  "postings",
  "positions",
  "apply"
])

export function extractJobTitleFromUrl(jobUrl: string): string {
  try {
    const { pathname } = new URL(jobUrl)
    const segments = pathname
      .split("/")
      .filter(Boolean)
      .filter((segment) => !PATH_NOISE_SEGMENTS.has(segment.toLowerCase()))
      .filter((segment) => !/^\d+$/.test(segment))

    const candidate = segments.at(-1)
    if (!candidate) return "Software Engineer"

    const words = candidate.split(/[-_]/).filter(Boolean)
    if (words.length === 0) return "Software Engineer"

    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")
  } catch {
    return "Software Engineer"
  }
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- extractJobTitleFromUrl.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 9: Commit**

```bash
git add apps/web/src/features/opportunity/lib/extractCompanyFromUrl.ts apps/web/src/features/opportunity/lib/extractCompanyFromUrl.test.ts apps/web/src/features/opportunity/lib/extractJobTitleFromUrl.ts apps/web/src/features/opportunity/lib/extractJobTitleFromUrl.test.ts
git commit -m "feat: add URL-based company and job title extraction"
```

---

### Task 15: features/opportunity — mock analysis generator

**Files:**
- Create: `apps/web/src/features/opportunity/lib/mockAnalysisFixture.ts`
- Create: `apps/web/src/features/opportunity/lib/generateMockOpportunityAnalysis.ts`
- Test: `apps/web/src/features/opportunity/lib/generateMockOpportunityAnalysis.test.ts`

- [ ] **Step 1: Create the fixed mock fixture (no test — static data)**

```ts
import type { OpportunityAnalysis } from "@atlas/shared"

export const MOCK_ANALYSIS_FIXTURE: Omit<OpportunityAnalysis, "company" | "job" | "resume"> = {
  recommendation: {
    value: "apply",
    confidence: "high",
    reasoning:
      "Your backend experience with distributed systems and API design lines up closely with this role's core responsibilities, and you already have production experience in three of the four required technologies."
  },
  overallFit: "strong",
  strengths: [
    "5+ years building and scaling backend services",
    "Direct experience with the exact API framework listed in the posting",
    "Track record of leading cross-functional technical projects"
  ],
  missingSkills: ["Kubernetes in production", "GraphQL federation"],
  estimatedEffort: "About 45 minutes: tailor your resume summary and answer 3 application questions.",
  nextBestAction: "Customize your resume to highlight distributed systems work, then apply directly."
}
```

- [ ] **Step 2: Write the failing test for the generator**

```ts
import { describe, expect, it } from "vitest"
import { generateMockOpportunityAnalysis } from "./generateMockOpportunityAnalysis"

describe("generateMockOpportunityAnalysis", () => {
  it("personalizes company, job title, and resume filename from the input", () => {
    const analysis = generateMockOpportunityAnalysis({
      jobUrl: "https://jobs.apple.com/jobs/senior-backend-engineer",
      resumeFilename: "Samir_Saurabh_Resume.pdf"
    })

    expect(analysis.company.name).toBe("Apple")
    expect(analysis.job.title).toBe("Senior Backend Engineer")
    expect(analysis.job.url).toBe("https://jobs.apple.com/jobs/senior-backend-engineer")
    expect(analysis.resume.filename).toBe("Samir_Saurabh_Resume.pdf")
  })

  it("keeps the recommendation, strengths, and missing skills from the fixed fixture", () => {
    const analysis = generateMockOpportunityAnalysis({
      jobUrl: "https://oracle.com/careers/123",
      resumeFilename: "resume.pdf"
    })

    expect(analysis.recommendation.value).toBe("apply")
    expect(analysis.overallFit).toBe("strong")
    expect(analysis.strengths.length).toBeGreaterThan(0)
    expect(analysis.missingSkills.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- generateMockOpportunityAnalysis.test.ts`
Expected: FAIL — `generateMockOpportunityAnalysis.ts` doesn't exist yet.

- [ ] **Step 4: Implement generateMockOpportunityAnalysis.ts**

```ts
import type { OpportunityAnalysis, OpportunityAnalysisInput } from "@atlas/shared"
import { extractCompanyFromUrl } from "./extractCompanyFromUrl"
import { extractJobTitleFromUrl } from "./extractJobTitleFromUrl"
import { MOCK_ANALYSIS_FIXTURE } from "./mockAnalysisFixture"

export const MOCK_ANALYSIS_DELAY_MS = 2800

export function generateMockOpportunityAnalysis(input: OpportunityAnalysisInput): OpportunityAnalysis {
  return {
    company: { name: extractCompanyFromUrl(input.jobUrl) },
    job: { title: extractJobTitleFromUrl(input.jobUrl), url: input.jobUrl },
    resume: { filename: input.resumeFilename },
    ...MOCK_ANALYSIS_FIXTURE
  }
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- generateMockOpportunityAnalysis.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/features/opportunity/lib/mockAnalysisFixture.ts apps/web/src/features/opportunity/lib/generateMockOpportunityAnalysis.ts apps/web/src/features/opportunity/lib/generateMockOpportunityAnalysis.test.ts
git commit -m "feat: add mock Opportunity Analysis generator"
```

---

### Task 16: features/opportunity — report components

**Files:**
- Create: `apps/web/src/features/opportunity/components/FitBadge.tsx`
- Test: `apps/web/src/features/opportunity/components/FitBadge.test.tsx`
- Create: `apps/web/src/features/opportunity/components/RecommendationBanner.tsx`
- Test: `apps/web/src/features/opportunity/components/RecommendationBanner.test.tsx`
- Create: `apps/web/src/features/opportunity/components/NextBestAction.tsx`
- Test: `apps/web/src/features/opportunity/components/NextBestAction.test.tsx`
- Create: `apps/web/src/features/opportunity/components/OpportunityAnalysisView.tsx`
- Test: `apps/web/src/features/opportunity/components/OpportunityAnalysisView.test.tsx`

- [ ] **Step 1: Write the failing test for FitBadge**

```tsx
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { FitBadge } from "./FitBadge"

describe("FitBadge", () => {
  it.each([
    ["strong", "Strong Match"],
    ["good", "Good Match"],
    ["moderate", "Moderate Match"],
    ["weak", "Weak Match"]
  ] as const)("renders %s as %s", (fit, label) => {
    render(<FitBadge fit={fit} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- FitBadge.test.tsx`
Expected: FAIL — `FitBadge.tsx` doesn't exist yet.

- [ ] **Step 3: Implement FitBadge.tsx**

```tsx
import type { OverallFit } from "@atlas/shared"

const FIT_LABELS: Record<OverallFit, string> = {
  strong: "Strong Match",
  good: "Good Match",
  moderate: "Moderate Match",
  weak: "Weak Match"
}

export function FitBadge({ fit }: { fit: OverallFit }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full border border-neutral-300 px-3 py-1 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">
      {FIT_LABELS[fit]}
    </span>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- FitBadge.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Write the failing test for RecommendationBanner**

```tsx
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { RecommendationBanner } from "./RecommendationBanner"

describe("RecommendationBanner", () => {
  it("shows the Apply recommendation, confidence, and reasoning", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "apply", confidence: "high", reasoning: "Strong technical overlap." }}
      />
    )
    expect(screen.getByRole("heading", { name: /apply/i })).toBeInTheDocument()
    expect(screen.getByText(/high/i)).toBeInTheDocument()
    expect(screen.getByText("Strong technical overlap.")).toBeInTheDocument()
  })

  it("shows the Skip recommendation", () => {
    render(
      <RecommendationBanner
        recommendation={{ value: "skip", confidence: "medium", reasoning: "Not enough overlap." }}
      />
    )
    expect(screen.getByRole("heading", { name: /skip/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- RecommendationBanner.test.tsx`
Expected: FAIL — `RecommendationBanner.tsx` doesn't exist yet.

- [ ] **Step 7: Implement RecommendationBanner.tsx**

```tsx
import type { Recommendation } from "@atlas/shared"

export function RecommendationBanner({ recommendation }: { recommendation: Recommendation }) {
  const isApply = recommendation.value === "apply"

  return (
    <section aria-labelledby="recommendation-heading" className="flex flex-col gap-3">
      <h2 id="recommendation-heading" className="text-2xl font-semibold tracking-tight">
        {isApply ? "✅ Apply" : "❌ Skip"}
      </h2>
      <p className="text-sm text-neutral-500">
        Confidence: <span className="font-medium text-neutral-700 dark:text-neutral-300">{recommendation.confidence}</span>
      </p>
      <div>
        <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Why</h3>
        <p className="mt-1 text-base text-neutral-900 dark:text-neutral-50">{recommendation.reasoning}</p>
      </div>
    </section>
  )
}
```

- [ ] **Step 8: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- RecommendationBanner.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 9: Write the failing test for NextBestAction**

```tsx
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { NextBestAction } from "./NextBestAction"

describe("NextBestAction", () => {
  it("renders the heading and the action text", () => {
    render(<NextBestAction action="Request a referral before applying." />)
    expect(screen.getByRole("heading", { name: /next best action/i })).toBeInTheDocument()
    expect(screen.getByText("Request a referral before applying.")).toBeInTheDocument()
  })
})
```

- [ ] **Step 10: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- NextBestAction.test.tsx`
Expected: FAIL — `NextBestAction.tsx` doesn't exist yet.

- [ ] **Step 11: Implement NextBestAction.tsx**

```tsx
export function NextBestAction({ action }: { action: string }) {
  return (
    <section aria-labelledby="next-best-action-heading" className="flex flex-col gap-2">
      <h2 id="next-best-action-heading" className="text-lg font-semibold tracking-tight">
        Next Best Action
      </h2>
      <p className="text-base text-neutral-900 dark:text-neutral-50">{action}</p>
    </section>
  )
}
```

- [ ] **Step 12: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- NextBestAction.test.tsx`
Expected: PASS (1 test)

- [ ] **Step 13: Write the failing test for OpportunityAnalysisView**

```tsx
import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { OpportunityAnalysisView } from "./OpportunityAnalysisView"
import type { OpportunityAnalysis } from "@atlas/shared"

const analysis: OpportunityAnalysis = {
  company: { name: "Apple" },
  job: { title: "Senior Backend Engineer", url: "https://jobs.apple.com/jobs/senior-backend-engineer" },
  resume: { filename: "Samir_Saurabh_Resume.pdf" },
  recommendation: { value: "apply", confidence: "high", reasoning: "Strong technical overlap." },
  overallFit: "strong",
  strengths: ["Strong backend experience"],
  missingSkills: ["Kubernetes"],
  estimatedEffort: "About 45 minutes.",
  nextBestAction: "Apply directly."
}

describe("OpportunityAnalysisView", () => {
  it("renders sections in the founder-specified order: Recommendation, Strengths, Missing Skills, Company, Effort, Next Best Action", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    const headingTexts = screen.getAllByRole("heading").map((heading) => heading.textContent)
    expect(headingTexts).toEqual([
      "✅ Apply",
      "Strengths",
      "Missing Skills",
      "Company & Job Title",
      "Estimated Application Effort",
      "Next Best Action"
    ])
  })

  it("shows the personalized company, job title, and resume filename", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
  })

  it("shows the Overall Fit tier instead of a numeric score", () => {
    render(<OpportunityAnalysisView analysis={analysis} />)
    expect(screen.getByText("Strong Match")).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })
})
```

Note: the "Why" `<h3>` inside `RecommendationBanner` is intentionally excluded from this order check by using the top-level `<h2>` recommendation heading as the anchor — `getAllByRole("heading")` returns every level, so the full array includes "Why" right after "✅ Apply"; adjust the expected array in Step 13 above if your local run shows it (it will — see Step 14).

- [ ] **Step 14: Run the test to verify it fails, and correct the expected order for the "Why" subheading**

Run: `npm run test -w @atlas/web -- OpportunityAnalysisView.test.tsx`
Expected: FAIL — `OpportunityAnalysisView.tsx` doesn't exist yet. Once you implement Step 15 and re-run, if the actual heading order printed by Vitest's diff includes `"Why"` between `"✅ Apply"` and `"Strengths"`, update the test's expected array to:
```ts
    expect(headingTexts).toEqual([
      "✅ Apply",
      "Why",
      "Strengths",
      "Missing Skills",
      "Company & Job Title",
      "Estimated Application Effort",
      "Next Best Action"
    ])
```

- [ ] **Step 15: Implement OpportunityAnalysisView.tsx**

```tsx
import type { OpportunityAnalysis } from "@atlas/shared"
import { RecommendationBanner } from "./RecommendationBanner"
import { FitBadge } from "./FitBadge"
import { NextBestAction } from "./NextBestAction"

export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <article className="flex flex-col">
      <div className="border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <RecommendationBanner recommendation={analysis.recommendation} />
      </div>

      <section
        aria-labelledby="strengths-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="strengths-heading" className="text-lg font-semibold tracking-tight">
          Strengths
        </h2>
        <ul className="list-inside list-disc text-base text-neutral-900 dark:text-neutral-50">
          {analysis.strengths.map((strength) => (
            <li key={strength}>{strength}</li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="missing-skills-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="missing-skills-heading" className="text-lg font-semibold tracking-tight">
          Missing Skills
        </h2>
        <ul className="list-inside list-disc text-base text-neutral-900 dark:text-neutral-50">
          {analysis.missingSkills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="company-heading"
        className="flex flex-col gap-3 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="company-heading" className="text-lg font-semibold tracking-tight">
          Company &amp; Job Title
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">
          {analysis.company.name} — {analysis.job.title}
        </p>
        <FitBadge fit={analysis.overallFit} />
      </section>

      <section
        aria-labelledby="effort-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="effort-heading" className="text-lg font-semibold tracking-tight">
          Estimated Application Effort
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">{analysis.estimatedEffort}</p>
      </section>

      <div className="pt-6">
        <NextBestAction action={analysis.nextBestAction} />
      </div>
    </article>
  )
}
```

- [ ] **Step 16: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- OpportunityAnalysisView.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 17: Commit**

```bash
git add apps/web/src/features/opportunity/components
git commit -m "feat: add Opportunity Analysis report components"
```

---

## Phase D — App Routes

### Task 17: Homepage (decision selector + form)

**Files:**
- Create: `apps/web/src/app/page.tsx`
- Test: `apps/web/src/app/page.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, expect, it, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock })
}))

import HomePage from "./page"

describe("HomePage", () => {
  beforeEach(() => {
    pushMock.mockClear()
  })

  it("renders the title, subtitle, and decision selector", () => {
    render(<HomePage />)
    expect(screen.getByRole("heading", { name: "Atlas" })).toBeInTheDocument()
    expect(screen.getByText("Every career decision deserves evidence.")).toBeInTheDocument()
    expect(screen.getByRole("radio", { name: /should i apply/i })).toBeChecked()
  })

  it("keeps Generate disabled until resume and job URL are both valid", async () => {
    render(<HomePage />)
    const button = screen.getByRole("button", { name: /generate opportunity analysis/i })
    expect(button).toBeDisabled()

    const file = new File([new Uint8Array(10)], "resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")

    expect(button).toBeEnabled()
  })

  it("navigates to /analysis with the job URL and filename on submit", async () => {
    render(<HomePage />)
    const file = new File([new Uint8Array(10)], "Samir_Saurabh_Resume.pdf", { type: "application/pdf" })
    await userEvent.upload(screen.getByLabelText(/resume/i, { selector: "input" }), file)
    await userEvent.type(screen.getByLabelText(/job url/i), "https://jobs.apple.com/jobs/senior-backend-engineer")
    await userEvent.click(screen.getByRole("button", { name: /generate opportunity analysis/i }))

    expect(pushMock).toHaveBeenCalledTimes(1)
    const [url] = pushMock.mock.calls[0]
    expect(url).toContain("/analysis?")
    expect(url).toContain(encodeURIComponent("https://jobs.apple.com/jobs/senior-backend-engineer"))
    expect(url).toContain(encodeURIComponent("Samir_Saurabh_Resume.pdf"))
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- src/app/page.test.tsx`
Expected: FAIL — `page.tsx` doesn't exist yet.

- [ ] **Step 3: Implement page.tsx**

```tsx
"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@atlas/ui"
import { DecisionSelector } from "@/features/decision/components/DecisionSelector"
import { ResumeUpload } from "@/features/resume/components/ResumeUpload"
import { resumeFileSchema } from "@/features/resume/lib/resumeSchema"
import { JobUrlInput } from "@/features/job/components/JobUrlInput"
import { jobUrlSchema } from "@/features/job/lib/jobUrlSchema"

const homeFormSchema = z.object({
  resume: resumeFileSchema,
  jobUrl: jobUrlSchema
})

type HomeFormValues = z.infer<typeof homeFormSchema>

export default function HomePage() {
  const router = useRouter()

  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<HomeFormValues>({
    resolver: zodResolver(homeFormSchema),
    mode: "onChange",
    defaultValues: { jobUrl: "" }
  })

  function onSubmit(values: HomeFormValues) {
    const params = new URLSearchParams({
      jobUrl: values.jobUrl,
      filename: values.resume.name
    })
    router.push(`/analysis?${params.toString()}`)
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Atlas</h1>
        <p className="text-base text-neutral-500">Every career decision deserves evidence.</p>
      </div>

      <DecisionSelector onChange={() => {}} />

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <Controller
          control={control}
          name="resume"
          render={({ field }) => (
            <ResumeUpload value={field.value ?? null} onChange={field.onChange} error={errors.resume?.message} />
          )}
        />
        <Controller
          control={control}
          name="jobUrl"
          render={({ field }) => (
            <JobUrlInput value={field.value} onChange={field.onChange} error={errors.jobUrl?.message} />
          )}
        />
        <Button type="submit" disabled={!isValid}>
          Generate Opportunity Analysis
        </Button>
      </form>
    </main>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- src/app/page.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/app/page.tsx apps/web/src/app/page.test.tsx
git commit -m "feat: add Atlas homepage with decision selector and form"
```

---

### Task 18: Multi-stage loading screen

**Files:**
- Create: `apps/web/src/app/analysis/loading.tsx`
- Test: `apps/web/src/app/analysis/loading.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import AnalysisLoading from "./loading"

describe("AnalysisLoading", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("starts on the first stage message", () => {
    render(<AnalysisLoading />)
    expect(screen.getByText("Analyzing Resume…")).toBeInTheDocument()
  })

  it("cycles through all four stage messages over time", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(screen.getByText("Understanding Job Requirements…")).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(screen.getByText("Researching Company…")).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(screen.getByText("Preparing Recommendation…")).toBeInTheDocument()
  })

  it("stays on the last message rather than wrapping or erroring", () => {
    render(<AnalysisLoading />)
    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(screen.getByText("Preparing Recommendation…")).toBeInTheDocument()
  })
})
```

React 19 batches the `setInterval` callback's `setStateIndex(...)` call, so a bare `vi.advanceTimersByTime(...)` doesn't flush it to the DOM before the next assertion runs — wrap each advance in `act(() => {...})` (imported from `@testing-library/react`, not `vitest`). Don't "fix" this by adding `flushSync` to `loading.tsx` instead: that forces a synchronous re-render on every real 700ms tick in production just to satisfy a test-timing artifact, and it doesn't even fully suppress the "not wrapped in act(...)" warning — `act()` on the test side is the complete, standard fix with zero production-code cost.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- loading.test.tsx`
Expected: FAIL — `loading.tsx` doesn't exist yet.

- [ ] **Step 3: Implement loading.tsx**

```tsx
"use client"

import { useEffect, useState } from "react"
import { Spinner } from "@atlas/ui"

const LOADING_STAGES = [
  "Analyzing Resume…",
  "Understanding Job Requirements…",
  "Researching Company…",
  "Preparing Recommendation…"
]

const STAGE_INTERVAL_MS = 700

export default function AnalysisLoading() {
  const [stageIndex, setStageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((current) => Math.min(current + 1, LOADING_STAGES.length - 1))
    }, STAGE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <Spinner className="h-6 w-6" />
      <p className="text-base text-neutral-600 dark:text-neutral-400">{LOADING_STAGES[stageIndex]}</p>
    </main>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- loading.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/app/analysis/loading.tsx apps/web/src/app/analysis/loading.test.tsx
git commit -m "feat: add multi-stage Opportunity Analysis loading screen"
```

---

### Task 19: Opportunity Analysis page

**Files:**
- Create: `apps/web/src/app/analysis/page.tsx`
- Test: `apps/web/src/app/analysis/page.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import AnalysisPage from "./page"
import { MOCK_ANALYSIS_DELAY_MS } from "@/features/opportunity/lib/generateMockOpportunityAnalysis"

describe("AnalysisPage", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders the personalized analysis after the artificial delay resolves", async () => {
    const pagePromise = AnalysisPage({
      searchParams: Promise.resolve({
        jobUrl: "https://jobs.apple.com/jobs/senior-backend-engineer",
        filename: "Samir_Saurabh_Resume.pdf"
      })
    })

    await vi.advanceTimersByTimeAsync(MOCK_ANALYSIS_DELAY_MS)
    const element = await pagePromise

    render(element)

    expect(screen.getByText(/apple/i)).toBeInTheDocument()
    expect(screen.getByText(/senior backend engineer/i)).toBeInTheDocument()
  })

  it("falls back gracefully when searchParams are missing", async () => {
    const pagePromise = AnalysisPage({ searchParams: Promise.resolve({}) })
    await vi.advanceTimersByTimeAsync(MOCK_ANALYSIS_DELAY_MS)
    const element = await pagePromise

    render(element)

    expect(screen.getByText(/this company/i)).toBeInTheDocument()
    expect(screen.getByText(/software engineer/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test -w @atlas/web -- src/app/analysis/page.test.tsx`
Expected: FAIL — `apps/web/src/app/analysis/page.tsx` doesn't exist yet.

- [ ] **Step 3: Implement page.tsx**

```tsx
import { generateMockOpportunityAnalysis, MOCK_ANALYSIS_DELAY_MS } from "@/features/opportunity/lib/generateMockOpportunityAnalysis"
import { OpportunityAnalysisView } from "@/features/opportunity/components/OpportunityAnalysisView"

interface AnalysisPageProps {
  searchParams: Promise<{ jobUrl?: string; filename?: string }>
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default async function AnalysisPage({ searchParams }: AnalysisPageProps) {
  const { jobUrl, filename } = await searchParams
  await wait(MOCK_ANALYSIS_DELAY_MS)

  const analysis = generateMockOpportunityAnalysis({
    jobUrl: jobUrl ?? "",
    resumeFilename: filename ?? "your resume"
  })

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <OpportunityAnalysisView analysis={analysis} />
    </main>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- src/app/analysis/page.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/app/analysis/page.tsx apps/web/src/app/analysis/page.test.tsx
git commit -m "feat: add Opportunity Analysis page"
```

---

## Phase E — Accessibility, Mobile, and Final Verification

### Task 20: Automated accessibility checks

**Files:**
- Modify: `apps/web/src/app/page.test.tsx`
- Modify: `apps/web/src/features/opportunity/components/OpportunityAnalysisView.test.tsx`

- [ ] **Step 1: Add the failing axe test to page.test.tsx**

Add this test inside the existing `describe("HomePage", ...)` block:

```tsx
import { axe } from "jest-axe"

// ...inside describe("HomePage", () => { ... }):
  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<HomePage />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
```

- [ ] **Step 2: Run the test to verify it fails or passes**

Run: `npm run test -w @atlas/web -- src/app/page.test.tsx`
Expected: Most likely PASS immediately, since every field already has a `<label>`/`aria-*` pairing from Tasks 11–13. If it FAILS, read the axe violation output (it names the exact rule and element) and fix the offending markup in `ResumeUpload.tsx`, `JobUrlInput.tsx`, or `DecisionSelector.tsx` before re-running.

- [ ] **Step 3: Add the failing axe test to OpportunityAnalysisView.test.tsx**

Add this test inside the existing `describe("OpportunityAnalysisView", ...)` block:

```tsx
import { axe } from "jest-axe"

// ...inside describe("OpportunityAnalysisView", () => { ... }):
  it("has no automatically detectable accessibility violations", async () => {
    const { container } = render(<OpportunityAnalysisView analysis={analysis} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test -w @atlas/web -- OpportunityAnalysisView.test.tsx`
Expected: PASS. If it FAILS (e.g. a heading-order violation from `<h2>`/`<h3>` nesting), adjust heading levels in `OpportunityAnalysisView.tsx` or `RecommendationBanner.tsx` until it passes — do not suppress the rule.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/app/page.test.tsx apps/web/src/features/opportunity/components/OpportunityAnalysisView.test.tsx
git commit -m "test: add automated accessibility checks for homepage and analysis view"
```

---

### Task 21: Manual mobile and keyboard verification

This task has no automated steps — some acceptance criteria (one-thumb usability, real keyboard tab order, visible focus rings in an actual browser) can only be confirmed by driving the running app, not by a unit test. Do not skip it or mark it done without actually performing it.

- [ ] **Step 1: Run the full test suite once to confirm everything so far is green**

Run: `npm run test`
Expected: PASS across `@atlas/shared`, `@atlas/ai`, and `@atlas/web`.

- [ ] **Step 2: Start the dev server**

Run: `npm run dev`
Expected: server starts on `http://localhost:3000`.

- [ ] **Step 3: Verify mobile layout**

In a browser, open dev tools' device toolbar and check the homepage and analysis page at 375px (iPhone SE), 390px (iPhone 14), and 768px (iPad) widths. Confirm: no horizontal scrolling, the decision selector/resume dropzone/job URL field/Generate button are all comfortably tappable with one thumb, and text remains legible without zooming.

- [ ] **Step 4: Verify desktop layout**

Check at 1440px width. Confirm the layout feels spacious (not just a stretched mobile layout) and the content column doesn't sprawl edge-to-edge.

- [ ] **Step 5: Verify keyboard navigation**

Using only Tab/Shift+Tab/Space/Enter, starting from the homepage: confirm you can reach the decision selector, the resume dropzone, the job URL field, and the Generate button in a logical order, that focus is always visibly indicated (a visible ring, not just a color change), and that pressing Enter/Space on the resume dropzone opens the file picker.

- [ ] **Step 6: Fix and re-verify any issues found**

If any check in Steps 3–5 fails, fix the relevant component's Tailwind classes or markup (in its own file from the relevant earlier task) and re-run Steps 3–5 for that surface. Do not proceed to Task 22 until all pass.

---

### Task 22: Final acceptance criteria pass

**Files:**
- Modify: `README.md` (root)

- [ ] **Step 1: Run the complete automated suite**

Run: `npm run test`
Expected: PASS — every test written in Tasks 3–20 is green.

- [ ] **Step 2: Walk the Sprint 1 acceptance criteria against the running app**

With `npm run dev` running, manually confirm each line of the spec's Acceptance Criteria section:
- A first-time user can go from homepage to a completed Opportunity Analysis without instruction
- Only "Should I apply?" is selectable; the other three show "Coming Soon"
- Resume upload rejects non-PDF and >5MB files with the exact copy specified; success shows "✓ Resume Ready" + filename
- Job URL rejects non-`https://` input with the exact copy specified; accepts any domain
- Generate is disabled until both inputs are valid
- The loading screen visibly cycles through all four stage messages before the Analysis appears
- The Analysis page section order matches the spec; company/job title/filename reflect the actual input; Overall Fit is qualitative
- No out-of-scope feature (auth, payments, dashboards, etc.) is present anywhere

- [ ] **Step 3: Update the root README with a "Current status" note**

Add this section to `README.md` right after the "Getting started" section:

```markdown
## Current status (Sprint 001)

The full mocked-data UI flow is live: decision selector → resume upload → job URL → multi-stage loading → Opportunity Analysis. No AI integration, no backend, no persistence — see `docs/superpowers/specs/2026-07-16-sprint-1-ui-design.md` for what's intentionally deferred.
```

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: note Sprint 001 completion status in root README"
```

---

## Summary of what this plan does NOT build

Per the spec's Out of Scope section: no auth, payments, dashboards, email integration, browser extension, analytics, settings, profile, community, notifications, trackers, or career timeline. No real AI provider calls, no real resume parsing, no Prisma/Supabase, no live Fastify routes, no numeric resume match scoring, and none of the other three decision types beyond "Should I apply?". All of that is Future Work.
