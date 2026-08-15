import type { OpportunityAnalysis } from "@atlas/shared"
import { RecommendationBanner } from "./RecommendationBanner"
import { EffortSummary } from "./EffortSummary"
import { KeyStrengths } from "./KeyStrengths"
import { PotentialGaps } from "./PotentialGaps"
import { SkillEvidenceList } from "./SkillEvidenceList"
import { ReadinessSummaryView } from "./ReadinessSummaryView"
import { AccordionSections } from "./AccordionSections"
import { NextBestAction } from "./NextBestAction"

// The one consistent card token for every section below the hero — replaces the old three-tier
// system (a bg-white outer article containing bg-neutral-50 SECTION_PANELs). Every section is now
// its own independent card at one level, not nested inside another — avoids the "excessive card
// nesting" / "every section its own dashboard widget" look while keeping a consistent, premium,
// subtle boundary around each block. Exported so AnalysisAccordion.tsx (a sibling, not a child of
// this component) can reuse the identical styling.
export const CARD = "rounded-2xl border border-neutral-200 bg-white p-6 sm:p-7 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"

// Premium glass treatment for the hero recommendation card only — every other card below keeps
// the plain bg-white styling untouched. Needs a textured/gradient background behind it (see the
// analysis page's radial-gradient wrapper) for the blur to actually read as glass rather than flat.
// Layered shadow (soft ambient + tighter contact) plus a top-edge sheen reads as elevation rather
// than a flat blur; hover-lift is reserved for this card and NextBestAction only — the two genuine
// "bookend" cards — so plain cards don't imply false interactivity.
const HERO_CARD =
  "relative overflow-hidden rounded-[28px] border border-white/40 bg-white/[0.58] p-7 shadow-[0_2px_8px_rgba(0,0,0,0.04),0_20px_48px_-12px_rgba(0,0,0,0.12)] backdrop-blur-[18px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_2px_8px_rgba(0,0,0,0.04),0_28px_56px_-12px_rgba(0,0,0,0.16)] before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/70 before:to-transparent sm:p-10 dark:border-white/10 dark:bg-neutral-900/60 dark:before:via-white/10"

// Level 1 (Decision) -> Level 2 (Why) -> Level 3 (Action) -> Level 4 (Prepare, behind accordions).
// A user should be able to answer "should I apply, and why" without opening a single accordion.
export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <div className="flex flex-col gap-6">
      {/* Level 1 — "Should I apply?": verdict, confidence, and effort at a glance. */}
      <div className={`flex flex-col gap-5 ${HERO_CARD}`}>
        <RecommendationBanner
          recommendation={analysis.recommendation}
          company={analysis.company.name}
          jobTitle={analysis.job.title}
          overallFit={analysis.overallFit}
        />

        <div className="flex flex-col gap-1">
          <p className="text-center text-xs text-neutral-500 sm:text-left">
            Based on your uploaded resume and this job description.
          </p>
          <p className="text-center text-xs text-neutral-500 sm:text-left">{analysis.confidenceBreakdown.explanation}</p>
        </div>

        <div className="h-px bg-gradient-to-r from-neutral-200 via-neutral-200 to-transparent dark:from-neutral-700 dark:via-neutral-700" />

        <EffortSummary
          preparationEffort={analysis.preparationEffort}
          prepTime={analysis.prepTime}
          interviewRounds={analysis.interviewRounds}
        />
      </div>

      {/* Level 2 — "Why?": strengths and gaps side by side on desktop, skill comparison, readiness. */}
      {/* items-start: without it, CSS grid's default stretch would force the shorter of the two
          cards to match the taller one's height, leaving visible empty space at its bottom when
          strengths/gaps have an uneven item count. */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className={CARD}>
          <KeyStrengths strengths={analysis.strengths} />
        </div>
        <div className={CARD}>
          <PotentialGaps gaps={analysis.missingSkills} />
        </div>
      </div>

      <div className={CARD}>
        <SkillEvidenceList skillEvidence={analysis.skillEvidence} />
      </div>

      <div className={CARD}>
        <ReadinessSummaryView
          readiness={analysis.preparationIntelligence.readiness}
          totalHoursEstimate={analysis.preparationRoadmap.totalHoursEstimate}
          importantGapCount={analysis.missingSkills.filter((gap) => gap.priority !== "nice-to-have").length}
        />
      </div>

      {/* Level 4 — "Help me prepare": progressively disclosed, collapsed by default. Anchored so
          Next Best Action's primary CTA can scroll straight here instead of linking to a page that
          doesn't exist — the preparation plan already lives in these sections. */}
      <div id="prepare-section">
        <AccordionSections analysis={analysis} />
      </div>

      {/* Level 3 — "What should I do?": always visible, always last. */}
      <NextBestAction
        actions={analysis.nextBestAction}
        totalHoursEstimate={analysis.preparationRoadmap.totalHoursEstimate}
        readinessExplanation={analysis.preparationIntelligence.readiness.explanation}
      />
    </div>
  )
}
