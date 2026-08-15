import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import type { OpportunityAnalysis } from "@atlas/shared"
import { AccordionSections } from "./AccordionSections"

const EMPTY_PI: OpportunityAnalysis["preparationIntelligence"] = {
  gapLearningOrder: [],
  learningResources: [],
  studyPlan: { days: [] },
  preparationChecklist: [],
  interviewQuestions: { technical: [], behavioral: [], systemDesign: [], coding: [], companySpecific: [] },
  mockInterview: [],
  readiness: { currentReadiness: "high", potentialReadiness: "high", explanation: "x" },
  resumeOptimization: [],
  recruiterPerspective: null,
  hiringManagerPerspective: null,
  salaryReadiness: { experienceAlignment: "aligned", likelyLevel: "Senior", negotiationPrepNeeded: [] },
  atsOptimization: { missingKeywords: [], highPriorityKeywords: [], lowPriorityKeywords: [], transferableKeywords: [], coverage: { matched: 0, total: 0 } },
  companyResearch: null
}

function buildAnalysis(overrides: Partial<OpportunityAnalysis> = {}): OpportunityAnalysis {
  return {
    company: { name: "Acme" },
    job: {
      title: "Senior Engineer",
      url: "https://example.com",
      responsibilities: [],
      requiredSkills: [],
      preferredSkills: [],
      location: "",
      remoteType: "",
      employmentType: "",
      seniority: "Senior",
      experienceRequired: "",
      benefits: [],
      industry: ""
    },
    resume: { filename: "resume.pdf", rawText: "", name: "", experience: [], skills: [], projects: [], education: [], certifications: [] },
    recommendation: { value: "apply", confidence: "high", reasoning: "x" },
    overallFit: "strong",
    strengths: [],
    missingSkills: [],
    preparationEffort: "Low",
    prepTime: "1 hour",
    interviewRounds: "1",
    nextBestAction: [],
    skillEvidence: [],
    confidenceBreakdown: { score: 100, band: "high", explanation: "x", factors: [] },
    transferableSkills: [],
    preparationRoadmap: { tasks: [], totalHoursEstimate: 0 },
    interviewTopics: [],
    preparationIntelligence: EMPTY_PI,
    ...overrides
  }
}

describe("AccordionSections", () => {
  it("renders no accordions at all when every underlying section is empty (Company/Role Context excluded, always renders)", () => {
    render(<AccordionSections analysis={buildAnalysis()} />)
    expect(screen.queryByRole("button", { name: "Learn This First" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Transferable Skills" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Personalized Suggestions" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Application Checklist" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Interview Questions" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Resume / Profile Gaps" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Company / Role Context" })).toBeInTheDocument()
  })

  it("shows the gap and its matched learning resource inside Learn This First", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          preparationIntelligence: {
            ...EMPTY_PI,
            gapLearningOrder: [{ category: "GraphQL", detail: "No GraphQL experience found.", priority: "important" }],
            learningResources: [
              {
                skill: "GraphQL",
                resources: [
                  { type: "documentation", title: "The official GraphQL docs", estimatedTime: "30 min", difficulty: "Beginner", whyItMatters: "x" }
                ]
              }
            ]
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Learn This First" })).toBeInTheDocument()
    expect(screen.getByText("No GraphQL experience found.")).toBeInTheDocument()
    expect(screen.getByText("The official GraphQL docs")).toBeInTheDocument()
  })

  it("bundles RecruiterPerspectiveView and HiringManagerPerspectiveView inside Personalized Suggestions", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          preparationIntelligence: {
            ...EMPTY_PI,
            recruiterPerspective: { strengths: ["Strong backend experience."], concerns: [], confidenceBuilders: [] },
            hiringManagerPerspective: {
              wouldInterview: true,
              reasoning: "Good fit.",
              strengths: ["Backend depth."],
              concerns: [],
              questionsTheyWouldAsk: ["Tell me about your backend work."]
            }
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Personalized Suggestions" })).toBeInTheDocument()
    expect(screen.getByText("Strong backend experience.")).toBeInTheDocument()
    expect(screen.getByText("Good fit.")).toBeInTheDocument()
  })

  it("bundles PreparationChecklistView and StudyPlanView inside Application Checklist", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          preparationIntelligence: {
            ...EMPTY_PI,
            preparationChecklist: [{ label: "Review GraphQL", category: "Skill Gaps" }],
            studyPlan: { days: [{ day: 1, focus: "Practice system design", hoursEstimate: 2, isMockInterview: false }] }
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Application Checklist" })).toBeInTheDocument()
    expect(screen.getByText("Review GraphQL")).toBeInTheDocument()
    expect(screen.getByText("Practice system design")).toBeInTheDocument()
  })

  it("bundles interview topics, the question bank, and the mock interview inside Interview Questions", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          interviewTopics: [{ topic: "System Design", likelihood: 4, reason: "x" }],
          preparationIntelligence: {
            ...EMPTY_PI,
            interviewQuestions: {
              technical: [{ category: "Technical", question: "Explain the event loop.", difficulty: "Medium", whyAsked: "x", whatTheyExpect: "y" }],
              behavioral: [],
              systemDesign: [],
              coding: [],
              companySpecific: []
            },
            mockInterview: [{ category: "Technical", question: "Write a debounce function.", difficulty: "Easy", whyAsked: "x", whatTheyExpect: "y" }]
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Interview Questions" })).toBeInTheDocument()
    expect(screen.getByText("System Design")).toBeInTheDocument()
    expect(screen.getByText("Explain the event loop.")).toBeInTheDocument()
    expect(screen.getByText("Write a debounce function.")).toBeInTheDocument()
    expect(screen.getByText(/Mock Interview/)).toBeInTheDocument()
  })

  it("renders Resume / Profile Gaps only when resumeOptimization has content", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          preparationIntelligence: {
            ...EMPTY_PI,
            resumeOptimization: [{ type: "add_keyword", suggestion: "Add GraphQL explicitly.", rationale: "x" }]
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Resume / Profile Gaps" })).toBeInTheDocument()
    expect(screen.getByText("Add GraphQL explicitly.")).toBeInTheDocument()
  })

  it("Company / Role Context always renders and bundles company research, salary readiness, and ATS optimization", () => {
    render(
      <AccordionSections
        analysis={buildAnalysis({
          preparationIntelligence: {
            ...EMPTY_PI,
            companyResearch: {
              overview: "Known for engineering-driven products.",
              engineeringCulture: "x",
              likelyTechStack: [],
              productsAndFocus: "x",
              whatToExpectInInterviews: "x"
            }
          }
        })}
      />
    )
    expect(screen.getByRole("button", { name: "Company / Role Context" })).toBeInTheDocument()
    expect(screen.getByText("Known for engineering-driven products.")).toBeInTheDocument()
    expect(screen.getByText(/required keywords found/)).toBeInTheDocument()
  })
})
