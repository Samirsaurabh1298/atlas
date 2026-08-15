import type { InterviewQuestion, InterviewQuestionBank } from "@atlas/shared"

export function groupInterviewQuestionsByCategory(questions: InterviewQuestion[]): InterviewQuestionBank {
  return {
    technical: questions.filter((q) => q.category === "Technical"),
    behavioral: questions.filter((q) => q.category === "Behavioral"),
    systemDesign: questions.filter((q) => q.category === "System Design"),
    coding: questions.filter((q) => q.category === "Coding"),
    companySpecific: questions.filter((q) => q.category === "Company-specific")
  }
}
