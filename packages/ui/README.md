# @atlas/ui

**Purpose:** shared, presentational UI primitives — the shadcn/ui-style building blocks every feature composes.

**Responsibilities:** Button, Input, Label, Spinner, and the `cn()` class-merging helper.

**What belongs here:** generic, reusable, unstyled-of-business-logic primitives used by more than one feature.

**What does NOT belong here:** anything feature-specific (a resume dropzone, a job URL field, a report section) — those compose these primitives from `apps/web/src/features/*`. No Card component — nothing in the product needs one, and the product's UI philosophy explicitly rules out unnecessary cards.
