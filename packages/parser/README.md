# @atlas/parser

**Purpose:** real resume (and eventually job posting) parsing — extracting structured data from a PDF, not the URL-guessing mock logic Sprint 1 uses.

**Responsibilities:** empty this sprint. Future: PDF text extraction, section detection (experience, skills, education), structured Resume output matching `@atlas/shared`'s `Resume` type.

**What belongs here:** real parsing logic and its tests, once a sprint calls for it.

**What does NOT belong here:** the Sprint 1 mock company/job-title guessing logic — that's throwaway UX-illusion code and lives in `apps/web/src/features/opportunity/lib`, not here.
