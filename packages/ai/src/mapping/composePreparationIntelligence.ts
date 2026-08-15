import type {
  CandidateProfile,
  Gap,
  InterviewTopicPrediction,
  Job,
  PreparationIntelligence,
  PreparationRoadmap,
  TransferableSkill
} from "@atlas/shared"
import { buildAtsOptimizationReport } from "../ats/buildAtsOptimizationReport"
import { orderGapsByLearningPriority } from "../gaps/orderGapsByLearningPriority"
import { buildMockInterviewSet } from "../interview/buildMockInterviewSet"
import { groupInterviewQuestionsByCategory } from "../interview/groupInterviewQuestionsByCategory"
import type { SkillComparison } from "../matching/types"
import { buildReadinessSummary } from "../readiness/buildReadinessSummary"
import { buildPreparationChecklist } from "../roadmap/buildPreparationChecklist"
import { buildStudyPlan } from "../roadmap/buildStudyPlan"
import { assessSalaryReadiness } from "../salary/assessSalaryReadiness"
import type { RawPerspectiveContent } from "../validation/rawPerspectiveContentSchema"
import type { RawPrepContent } from "../validation/rawPrepContentSchema"

export interface ComposePreparationIntelligenceInputs {
  candidateProfile: CandidateProfile
  job: Job
  companyName: string
  missingSkills: Gap[]
  interviewTopics: InterviewTopicPrediction[]
  transferableSkills: TransferableSkill[]
  preparationRoadmap: PreparationRoadmap
  requiredComparisons: SkillComparison[]
  preferredComparisons: SkillComparison[]
  attemptCount: number
  prepContent: { raw: RawPrepContent; attemptCount: number } | null
  perspectiveContent: { raw: RawPerspectiveContent; attemptCount: number } | null
}

const EMPTY_INTERVIEW_QUESTION_BANK = { technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [] }

// The composition root for everything Sprint 5 adds. Called only after the recommendation call AND
// both new Groq calls (Call A: interview/learning content, Call B: perspective/company-research
// content) have all resolved, so every field here — deterministic or AI-sourced — is available at
// once. `prepContent`/`perspectiveContent` are `null` when their call failed to ground even after
// retries; every field derived from a `null` call degrades to an empty collection or `null`, never
// throwing, so the existing Apply/Skip report is unaffected by a preparation-content failure.
export function composePreparationIntelligence(inputs: ComposePreparationIntelligenceInputs): PreparationIntelligence {
  const interviewQuestions = inputs.prepContent
    ? groupInterviewQuestionsByCategory(inputs.prepContent.raw.interviewQuestions)
    : EMPTY_INTERVIEW_QUESTION_BANK

  return {
    gapLearningOrder: orderGapsByLearningPriority(inputs.missingSkills, inputs.interviewTopics),
    learningResources: inputs.prepContent?.raw.learningResources ?? [],
    studyPlan: buildStudyPlan(inputs.preparationRoadmap.tasks),
    preparationChecklist: buildPreparationChecklist(inputs.companyName, inputs.missingSkills, inputs.interviewTopics),
    interviewQuestions,
    mockInterview: buildMockInterviewSet(interviewQuestions),
    readiness: buildReadinessSummary({
      candidateProfile: inputs.candidateProfile,
      job: inputs.job,
      requiredComparisons: inputs.requiredComparisons,
      preferredComparisons: inputs.preferredComparisons,
      attemptCount: inputs.attemptCount
    }),
    resumeOptimization: inputs.perspectiveContent?.raw.resumeOptimization ?? [],
    recruiterPerspective: inputs.perspectiveContent?.raw.recruiterPerspective ?? null,
    hiringManagerPerspective: inputs.perspectiveContent?.raw.hiringManagerPerspective ?? null,
    salaryReadiness: assessSalaryReadiness(inputs.candidateProfile, inputs.job),
    atsOptimization: buildAtsOptimizationReport(
      inputs.requiredComparisons,
      inputs.preferredComparisons,
      inputs.transferableSkills
    ),
    companyResearch: inputs.perspectiveContent?.raw.companyResearch ?? null
  }
}
