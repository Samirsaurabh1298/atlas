import Groq from "groq-sdk"
import { AnalysisError } from "@atlas/shared"
import type { AIProvider } from "../AIProvider"
import { buildComparisonPrompt } from "../prompt/buildComparisonPrompt"
import { RawRecommendationSchema } from "../validation/rawRecommendationSchema"
import { mapToOpportunityAnalysis } from "../mapping/mapToOpportunityAnalysis"

const AI_TIMEOUT_MS = 20_000

function createClient() {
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

    let responseText: string | null | undefined
    try {
      const completion = await client.chat.completions.create({
        model,
        temperature: 0,
        messages: buildComparisonPrompt(input),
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
      throw new AnalysisError("AI_PARSE_FAILURE")
    }

    return mapToOpportunityAnalysis(validated.data, input)
  }
}
