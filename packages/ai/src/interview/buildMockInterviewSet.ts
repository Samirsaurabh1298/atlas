import type { InterviewQuestion, InterviewQuestionBank } from "@atlas/shared"

const DIFFICULTY_ORDER: Record<InterviewQuestion["difficulty"], number> = { Easy: 0, Medium: 1, Hard: 2 }
const MAX_MOCK_QUESTIONS = 20

// No new AI call — the Mock Interview is a deterministic reorder/flatten of the same question bank
// already generated for the categorized Interview Question Bank, keeping this item's hallucination
// surface and latency cost at zero.
export function buildMockInterviewSet(bank: InterviewQuestionBank): InterviewQuestion[] {
  const all = [...bank.technical, ...bank.behavioral, ...bank.systemDesign, ...bank.coding, ...bank.companySpecific]
  return all.sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]).slice(0, MAX_MOCK_QUESTIONS)
}
