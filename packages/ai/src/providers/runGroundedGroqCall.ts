import Groq from "groq-sdk"
import type { ZodSchema } from "zod"
import type { GroundingIssue } from "../verification/buildGroundingCorrectivePrompt"

type ChatMessage = { role: "system" | "user" | "assistant"; content: string }

export interface GroundedCallOptions<TRaw> {
  client: Groq
  model: string
  initialMessages: ChatMessage[]
  schema: ZodSchema<TRaw>
  verify: (raw: TRaw) => { valid: boolean; issues: GroundingIssue[] }
  buildCorrectivePrompt: (issues: GroundingIssue[]) => ChatMessage
  maxRetries: number
}

// Shared bounded-retry loop for Sprint 5's two new Groq calls (interview/learning content,
// perspective/company-research content) — mirrors groqProvider.ts's existing recommendation-call
// shape (zod validation fails fast with no retry spent; grounding failures retry with a corrective
// prompt) with one deliberate difference: on exhaustion or any hard failure, this returns `null`
// instead of throwing. New preparation content failing to ground must never break the existing
// Apply/Skip report — the caller treats `null` as "omit this section," not a fatal error.
export async function runGroundedGroqCall<TRaw>(
  options: GroundedCallOptions<TRaw>
): Promise<{ raw: TRaw; attemptCount: number } | null> {
  let conversation: ChatMessage[] = options.initialMessages

  for (let attempt = 0; ; attempt++) {
    let responseText: string | null | undefined
    try {
      const completion = await options.client.chat.completions.create({
        model: options.model,
        temperature: 0,
        messages: conversation,
        response_format: { type: "json_object" }
      })
      responseText = completion.choices[0]?.message?.content
    } catch (error) {
      console.error("Preparation content call failed (network/timeout):", error)
      return null
    }

    if (!responseText) {
      console.error("Preparation content call returned an empty response.")
      return null
    }

    let parsedJson: unknown
    try {
      parsedJson = JSON.parse(responseText)
    } catch {
      console.error("Preparation content response was not valid JSON:", responseText.slice(0, 500))
      return null
    }

    const validated = options.schema.safeParse(parsedJson)
    if (!validated.success) {
      console.error("Preparation content response failed schema validation:", validated.error.issues)
      return null
    }

    const verification = options.verify(validated.data)
    if (verification.valid) {
      return { raw: validated.data, attemptCount: attempt }
    }

    if (attempt >= options.maxRetries) {
      console.error("Preparation content failed grounding after all retries:", verification.issues)
      return null
    }

    conversation = [
      ...conversation,
      { role: "assistant", content: JSON.stringify(validated.data) },
      options.buildCorrectivePrompt(verification.issues)
    ]
  }
}
