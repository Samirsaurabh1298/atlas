import { ANALYSIS_STAGE_KEYS, type AnalysisStageKey } from "@atlas/shared"

const ANALYSIS_STAGE_COPY: Record<AnalysisStageKey, { title: string; subtitle: string }> = {
  reading_resume: { title: "Reading your resume", subtitle: "Extracting your experience and skills" },
  extracting_job: { title: "Extracting job requirements", subtitle: "Understanding role and key expectations" },
  comparing_skills: { title: "Comparing your experience", subtitle: "Matching your profile with this role" },
  preparing_recommendation: {
    title: "Generating recommendation",
    subtitle: "Preparing insights and next best action"
  }
}

export const ORDERED_ANALYSIS_STAGES = ANALYSIS_STAGE_KEYS.map((key) => ({ key, ...ANALYSIS_STAGE_COPY[key] }))
