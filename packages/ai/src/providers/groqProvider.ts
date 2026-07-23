import Groq from "groq-sdk"
import { AnalysisError } from "@atlas/shared"
import type { AIProvider } from "../AIProvider"
import { mapToOpportunityAnalysis } from "../mapping/mapToOpportunityAnalysis"
import { matchPreferredSkills } from "../matching/matchSkills"
import { buildComparisonPrompt } from "../prompt/buildComparisonPrompt"
import { RawRecommendationSchema, type RawRecommendation } from "../validation/rawRecommendationSchema"
import { buildCorrectivePrompt } from "../verification/buildCorrectivePrompt"
import { verifyRecommendation } from "../verification/verifyRecommendation"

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
        throw new AnalysisError("AI_PARSE_FAILURE")
      }

      if (!responseText) {
        throw new AnalysisError("AI_PARSE_FAILURE")
      }

      let parsedJson: unknown
      try {
        parsedJson = JSON.parse(responseText)
      } catch {
        throw new AnalysisError("AI_PARSE_FAILURE")
      }

      const validated = RawRecommendationSchema.safeParse(parsedJson)
      if (!validated.success) {
        // Malformed JSON shape never gets a retry — that's a contract violation, not an
        // ungrounded-but-well-formed claim, and burning a retry on it wouldn't help.
        throw new AnalysisError("AI_PARSE_FAILURE")
      }

      const raw: RawRecommendation = validated.data
      const verification = verifyRecommendation(raw, input)

      if (verification.valid) {
        return mapToOpportunityAnalysis(raw, input, {
          requiredComparisons,
          preferredComparisons,
          attemptCount: attempt
        })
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
}
