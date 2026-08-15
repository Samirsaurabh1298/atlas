import Groq from "groq-sdk"
import { AnalysisError } from "@atlas/shared"
import type { AIProvider } from "../AIProvider"
import { selectSkillsNeedingResources } from "../learning/selectSkillsNeedingResources"
import { composePreparationIntelligence } from "../mapping/composePreparationIntelligence"
import { mapToOpportunityAnalysis } from "../mapping/mapToOpportunityAnalysis"
import { matchPreferredSkills } from "../matching/matchSkills"
import { buildComparisonPrompt } from "../prompt/buildComparisonPrompt"
import { buildPerspectivePrompt } from "../prompt/buildPerspectivePrompt"
import { buildPrepContentPrompt } from "../prompt/buildPrepContentPrompt"
import { RawPerspectiveContentSchema } from "../validation/rawPerspectiveContentSchema"
import { RawPrepContentSchema } from "../validation/rawPrepContentSchema"
import { RawRecommendationSchema, type RawRecommendation } from "../validation/rawRecommendationSchema"
import { buildCorrectivePrompt } from "../verification/buildCorrectivePrompt"
import { buildGroundingCorrectivePrompt } from "../verification/buildGroundingCorrectivePrompt"
import { verifyPerspectiveContent } from "../verification/verifyPerspectiveContent"
import { verifyPrepContent } from "../verification/verifyPrepContent"
import { verifyRecommendation } from "../verification/verifyRecommendation"
import { runGroundedGroqCall } from "./runGroundedGroqCall"

const AI_TIMEOUT_MS = 20_000
// Bounded so a persistently ungrounded model can never loop forever — 2 retries (3 attempts
// total) before we give up and surface a generic failure rather than an unsupported claim.
const MAX_VERIFICATION_RETRIES = 2

function createClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set. Add it to apps/api/.env.local.")
  }
  return new Groq({ apiKey, timeout: AI_TIMEOUT_MS })
}

export const groqProvider: AIProvider = {
  name: "Groq",

  async generateOpportunityAnalysis(input) {
    const client = createClient()
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"

    const { messages, requiredComparisons } = buildComparisonPrompt(input)
    const preferredComparisons = matchPreferredSkills(input.candidateProfile, input.job)
    // Available synchronously, before any Groq call resolves — this is what lets the two new
    // Sprint 5 calls below start at the same time as the recommendation call, not after it.
    const skillsNeedingResources = selectSkillsNeedingResources(requiredComparisons)

    // The existing recommendation call, unchanged in behavior from Sprint 4 — same retry loop,
    // same AnalysisError throws on exhaustion. Wrapped in a function only so it can run inside the
    // Promise.all below alongside the two new preparation-content calls.
    async function runRecommendationCall(): Promise<{ raw: RawRecommendation; attemptCount: number }> {
      let conversation: Array<{ role: "system" | "user" | "assistant"; content: string }> = messages

      for (let attempt = 0; ; attempt++) {
        let responseText: string | null | undefined
        try {
          const completion = await client.chat.completions.create({
            model,
            temperature: 0,
            messages: conversation,
            response_format: { type: "json_object" }
          })
          responseText = completion.choices[0]?.message?.content
        } catch (error) {
          if (error instanceof Groq.APIConnectionTimeoutError) {
            throw new AnalysisError("AI_TIMEOUT")
          }
          console.error("Recommendation call failed (network/API error):", error)
          throw new AnalysisError("AI_PARSE_FAILURE")
        }

        if (!responseText) {
          console.error("Recommendation call returned an empty response.")
          throw new AnalysisError("AI_PARSE_FAILURE")
        }

        let parsedJson: unknown
        try {
          parsedJson = JSON.parse(responseText)
        } catch {
          console.error("Recommendation response was not valid JSON:", responseText.slice(0, 500))
          throw new AnalysisError("AI_PARSE_FAILURE")
        }

        const validated = RawRecommendationSchema.safeParse(parsedJson)
        if (!validated.success) {
          // Malformed JSON shape never gets a retry — that's a contract violation, not an
          // ungrounded-but-well-formed claim, and burning a retry on it wouldn't help.
          console.error("Recommendation response failed schema validation:", validated.error.issues)
          throw new AnalysisError("AI_PARSE_FAILURE")
        }

        const raw: RawRecommendation = validated.data
        const verification = verifyRecommendation(raw, input)

        if (verification.valid) {
          return { raw, attemptCount: attempt }
        }

        if (attempt >= MAX_VERIFICATION_RETRIES) {
          console.error("Recommendation failed verification after all retries:", verification.issues)
          throw new AnalysisError("AI_PARSE_FAILURE")
        }

        conversation = [
          ...conversation,
          { role: "assistant", content: JSON.stringify(raw) },
          buildCorrectivePrompt(verification.issues)
        ]
      }
    }

    // Call A: interview questions + learning resources. Degrades to `null` (never throws) if
    // grounding can't be achieved even after retries — the existing Apply/Skip report must never
    // fail because new preparation content couldn't be produced.
    function runPrepContentCall() {
      const { messages: prepMessages } = buildPrepContentPrompt(input, skillsNeedingResources)
      return runGroundedGroqCall({
        client,
        model,
        initialMessages: prepMessages,
        schema: RawPrepContentSchema,
        verify: (raw) => verifyPrepContent(raw, input.job, input.company.name, skillsNeedingResources),
        buildCorrectivePrompt: buildGroundingCorrectivePrompt,
        maxRetries: MAX_VERIFICATION_RETRIES
      })
    }

    // Call B: recruiter/hiring-manager perspective, resume optimization, company research. Same
    // graceful-degradation contract as Call A.
    function runPerspectiveContentCall() {
      const { messages: perspectiveMessages } = buildPerspectivePrompt(input)
      return runGroundedGroqCall({
        client,
        model,
        initialMessages: perspectiveMessages,
        schema: RawPerspectiveContentSchema,
        verify: (raw) => verifyPerspectiveContent(raw, input.candidateProfile, input.job),
        buildCorrectivePrompt: buildGroundingCorrectivePrompt,
        maxRetries: MAX_VERIFICATION_RETRIES
      })
    }

    // All 3 Groq calls fire together — this is the load-bearing performance decision. If the
    // recommendation call throws, Promise.all rejects immediately with that error (unchanged
    // behavior from Sprint 4); the two preparation-content calls never throw.
    const [recommendationResult, prepContent, perspectiveContent] = await Promise.all([
      runRecommendationCall(),
      runPrepContentCall(),
      runPerspectiveContentCall()
    ])

    const analysis = mapToOpportunityAnalysis(recommendationResult.raw, input, {
      requiredComparisons,
      preferredComparisons,
      attemptCount: recommendationResult.attemptCount
    })

    const preparationIntelligence = composePreparationIntelligence({
      candidateProfile: input.candidateProfile,
      job: input.job,
      companyName: input.company.name,
      missingSkills: analysis.missingSkills,
      interviewTopics: analysis.interviewTopics,
      transferableSkills: analysis.transferableSkills,
      preparationRoadmap: analysis.preparationRoadmap,
      requiredComparisons,
      preferredComparisons,
      attemptCount: recommendationResult.attemptCount,
      prepContent,
      perspectiveContent
    })

    return { ...analysis, preparationIntelligence }
  }
}
