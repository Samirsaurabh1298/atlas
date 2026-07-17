# @atlas/config

**Purpose:** single source of truth for TypeScript, ESLint, and Tailwind configuration shared across every app and package.

**Responsibilities:** export `tsconfig.base.json`, `eslint-preset.cjs`, and `tailwind-preset.js` for other workspaces to extend.

**What belongs here:** shared, static configuration values only.

**What does NOT belong here:** application code, business logic, or anything with runtime behavior. If it needs a test, it doesn't belong in this package.
