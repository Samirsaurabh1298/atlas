import type { AtsOptimizationReport } from "./AtsOptimizationReport"
import type { CompanyResearchBrief } from "./CompanyResearchBrief"
import type { GapLearningResources } from "./LearningResource"
import type { HiringManagerPerspective } from "./HiringManagerPerspective"
import type { InterviewQuestion, InterviewQuestionBank } from "./InterviewQuestion"
import type { Gap } from "./Opportunity"
import type { PreparationChecklistItem } from "./PreparationChecklistItem"
import type { ReadinessSummary } from "./ReadinessSummary"
import type { RecruiterPerspective } from "./RecruiterPerspective"
import type { ResumeOptimizationSuggestion } from "./ResumeOptimizationSuggestion"
import type { SalaryReadiness } from "./SalaryReadiness"
import type { StudyPlan } from "./StudyPlan"

// AI-generated fields degrade to an empty collection (arrays) or null (singular narratives) when
// their originating Groq call exhausts its verification retries — the existing Apply/Skip report
// must never fail because new preparation content couldn't be grounded. Deterministic fields
// (gapLearningOrder, preparationChecklist, salaryReadiness, atsOptimization, readiness) never
// depend on either new Groq call and are always populated.
export interface PreparationIntelligence {
  gapLearningOrder: Gap[]
  learningResources: GapLearningResources[]
  studyPlan: StudyPlan
  preparationChecklist: PreparationChecklistItem[]
  interviewQuestions: InterviewQuestionBank
  mockInterview: InterviewQuestion[]
  readiness: ReadinessSummary
  resumeOptimization: ResumeOptimizationSuggestion[]
  recruiterPerspective: RecruiterPerspective | null
  hiringManagerPerspective: HiringManagerPerspective | null
  salaryReadiness: SalaryReadiness
  atsOptimization: AtsOptimizationReport
  companyResearch: CompanyResearchBrief | null
}
