import type { OpportunityAnalysis } from "@atlas/shared"
import { Building2, ClipboardCheck, FileEdit, ListOrdered, MessagesSquare, Sparkle, UserSearch } from "lucide-react"
import { AnalysisAccordion } from "./AnalysisAccordion"
import { LearnThisFirstList } from "./LearnThisFirstList"
import { TransferableSkillsList } from "./TransferableSkillsList"
import { RecruiterPerspectiveView } from "./RecruiterPerspectiveView"
import { HiringManagerPerspectiveView } from "./HiringManagerPerspectiveView"
import { PreparationChecklistView } from "./PreparationChecklistView"
import { StudyPlanView } from "./StudyPlanView"
import { InterviewTopicsPrediction } from "./InterviewTopicsPrediction"
import { InterviewQuestionBankView } from "./InterviewQuestionBankView"
import { MockInterviewList } from "./MockInterviewList"
import { ResumeOptimizationList } from "./ResumeOptimizationList"
import { CompanyResearchView } from "./CompanyResearchView"
import { SalaryReadinessView } from "./SalaryReadinessView"
import { AtsOptimizationView } from "./AtsOptimizationView"

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

// The "Prepare" level of the report (Level 4 — help me prepare) — everything past the always-
// visible Decision/Why/Action sections lives here. Only one accordion is open by default —
// "Learn This First", since it's the natural next step after the always-visible Readiness Summary —
// every other accordion stays collapsed until the user opens it. Each accordion is omitted entirely
// (not rendered empty) when every component bundled inside it has no content, matching the
// graceful-degradation convention already used by the individual components (e.g. a failed
// preparation-content Groq call still renders a complete, if shorter, page).
export function AccordionSections({ analysis }: { analysis: OpportunityAnalysis }) {
  const { missingSkills, transferableSkills, interviewTopics, preparationIntelligence: pi } = analysis

  const hasCriticalGaps = missingSkills.some((gap) => gap.priority === "critical")
  const hasLearnThisFirst = pi.gapLearningOrder.length > 0 || pi.learningResources.length > 0
  const hasPersonalizedSuggestions = pi.recruiterPerspective !== null || pi.hiringManagerPerspective !== null
  const hasApplicationChecklist = pi.preparationChecklist.length > 0 || pi.studyPlan.days.length > 0
  const totalInterviewQuestions = Object.values(pi.interviewQuestions).reduce((sum, questions) => sum + questions.length, 0)
  const hasInterviewQuestions = interviewTopics.length > 0 || totalInterviewQuestions > 0 || pi.mockInterview.length > 0
  const hasResumeGaps = pi.resumeOptimization.length > 0

  return (
    <div className="flex flex-col gap-4">
      {hasLearnThisFirst && (
        <AnalysisAccordion
          title="Learn This First"
          summary={`${plural(pi.gapLearningOrder.length, "high-impact concept")} to review before applying`}
          icon={ListOrdered}
          badge={hasCriticalGaps ? "Critical" : undefined}
          defaultOpen
        >
          <LearnThisFirstList gapLearningOrder={pi.gapLearningOrder} learningResources={pi.learningResources} />
        </AnalysisAccordion>
      )}

      {transferableSkills.length > 0 && (
        <AnalysisAccordion
          title="Transferable Skills"
          summary={`${plural(transferableSkills.length, "transferable skill")} found in your background`}
          icon={Sparkle}
        >
          <TransferableSkillsList transferableSkills={transferableSkills} />
        </AnalysisAccordion>
      )}

      {hasPersonalizedSuggestions && (
        <AnalysisAccordion title="Personalized Suggestions" summary="Recruiter and hiring-manager perspective on your profile" icon={UserSearch}>
          <div className="flex flex-col gap-5">
            <RecruiterPerspectiveView recruiterPerspective={pi.recruiterPerspective} />
            {pi.recruiterPerspective && pi.hiringManagerPerspective && (
              <div className="border-t border-neutral-100 dark:border-neutral-800" />
            )}
            <HiringManagerPerspectiveView hiringManagerPerspective={pi.hiringManagerPerspective} />
          </div>
        </AnalysisAccordion>
      )}

      {hasApplicationChecklist && (
        <AnalysisAccordion
          title="Application Checklist"
          summary={`${plural(pi.preparationChecklist.length, "item")} to complete before applying`}
          icon={ClipboardCheck}
        >
          <div className="flex flex-col gap-5">
            <PreparationChecklistView preparationChecklist={pi.preparationChecklist} />
            {pi.studyPlan.days.length > 0 && (
              <div className="border-t border-neutral-100 pt-5 dark:border-neutral-800">
                <StudyPlanView studyPlan={pi.studyPlan} />
              </div>
            )}
          </div>
        </AnalysisAccordion>
      )}

      {hasInterviewQuestions && (
        <AnalysisAccordion
          title="Interview Questions"
          summary={
            totalInterviewQuestions > 0
              ? `${plural(totalInterviewQuestions, "role-specific question")} to prepare for`
              : `${plural(interviewTopics.length, "likely topic")} to prepare for`
          }
          icon={MessagesSquare}
        >
          <div className="flex flex-col gap-5">
            <InterviewTopicsPrediction interviewTopics={interviewTopics} />
            {totalInterviewQuestions > 0 && (
              <div className="border-t border-neutral-100 pt-5 dark:border-neutral-800">
                <InterviewQuestionBankView interviewQuestions={pi.interviewQuestions} />
              </div>
            )}
            {pi.mockInterview.length > 0 && (
              <div className="border-t border-neutral-100 pt-5 dark:border-neutral-800">
                <MockInterviewList mockInterview={pi.mockInterview} />
              </div>
            )}
          </div>
        </AnalysisAccordion>
      )}

      {hasResumeGaps && (
        <AnalysisAccordion
          title="Resume / Profile Gaps"
          summary={`${plural(pi.resumeOptimization.length, "suggestion")} to strengthen your resume`}
          icon={FileEdit}
        >
          <ResumeOptimizationList resumeOptimization={pi.resumeOptimization} />
        </AnalysisAccordion>
      )}

      {/* Salary readiness and ATS optimization are always computed deterministically, so this
          accordion always has content even when Company Research (AI-sourced) didn't ground. */}
      <AnalysisAccordion title="Company / Role Context" summary="Company background, role signals, and ATS analysis" icon={Building2}>
        <div className="flex flex-col gap-5">
          <CompanyResearchView companyResearch={pi.companyResearch} />
          <div className={pi.companyResearch ? "border-t border-neutral-100 pt-5 dark:border-neutral-800" : undefined}>
            <SalaryReadinessView salaryReadiness={pi.salaryReadiness} />
          </div>
          <div className="border-t border-neutral-100 pt-5 dark:border-neutral-800">
            <AtsOptimizationView atsOptimization={pi.atsOptimization} />
          </div>
        </div>
      </AnalysisAccordion>
    </div>
  )
}
