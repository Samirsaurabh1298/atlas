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
