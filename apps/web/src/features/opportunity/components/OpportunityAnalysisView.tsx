import type { OpportunityAnalysis } from "@atlas/shared"
import { RecommendationBanner } from "./RecommendationBanner"
import { EffortSummary } from "./EffortSummary"
import { SkillEvidenceList } from "./SkillEvidenceList"
import { StrengthsAndGaps } from "./StrengthsAndGaps"
import { TransferableSkillsList } from "./TransferableSkillsList"
import { InterviewTopicsPrediction } from "./InterviewTopicsPrediction"
import { NextBestAction } from "./NextBestAction"

const SECTION_PANEL = "rounded-xl bg-neutral-50 p-5 dark:bg-neutral-800/40"

// Premium glass treatment for the hero recommendation card only — every other card below keeps
// the plain bg-white styling untouched. Needs a textured/gradient background behind it (see the
// analysis page's radial-gradient wrapper) for the blur to actually read as glass rather than flat.
const HERO_CARD =
  "rounded-[28px] border border-white/[0.35] bg-white/[0.58] p-6 shadow-[0_12px_40px_rgba(0,0,0,0.08)] backdrop-blur-[18px] sm:p-8 dark:border-white/10 dark:bg-neutral-900/60"

export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <div className="flex flex-col gap-8">
      {/* Hero: verdict, confidence, and effort at a glance — the visual focal point of the page. */}
      <div className={`flex flex-col gap-4 ${HERO_CARD}`}>
        <RecommendationBanner
          recommendation={analysis.recommendation}
          company={analysis.company.name}
          jobTitle={analysis.job.title}
          overallFit={analysis.overallFit}
        />

        <div className="flex flex-col gap-1">
          <p className="text-center text-xs text-neutral-400 sm:text-left">
            Based on your uploaded resume and this job description.
          </p>
          <p className="text-center text-xs text-neutral-400 sm:text-left">{analysis.confidenceBreakdown.explanation}</p>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-700" />

        <EffortSummary
          preparationEffort={analysis.preparationEffort}
          prepTime={analysis.prepTime}
          interviewRounds={analysis.interviewRounds}
        />
      </div>

      <article className="flex flex-col gap-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
        <div className={SECTION_PANEL}>
          <StrengthsAndGaps strengths={analysis.strengths} gaps={analysis.missingSkills} />
        </div>

        <div className={SECTION_PANEL}>
          <SkillEvidenceList skillEvidence={analysis.skillEvidence} />
        </div>

        {analysis.transferableSkills.length > 0 && (
          <div className={SECTION_PANEL}>
            <TransferableSkillsList transferableSkills={analysis.transferableSkills} />
          </div>
        )}

        <div className={SECTION_PANEL}>
          <InterviewTopicsPrediction interviewTopics={analysis.interviewTopics} />
        </div>

        <NextBestAction
          actions={analysis.nextBestAction}
          totalHoursEstimate={analysis.preparationRoadmap.totalHoursEstimate}
        />
      </article>
    </div>
  )
}
