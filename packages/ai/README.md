# @atlas/ai

**Purpose:** make AI providers interchangeable. Business logic should depend on the `AIProvider` interface, never on OpenAI/Claude/Gemini/Groq directly.

**Responsibilities:** define `AIProvider`; export one stub instance per provider (`openAIProvider`, `claudeProvider`, `geminiProvider`, `groqProvider`) built from `createNotImplementedProvider`.

**What belongs here:** the provider interface, and provider implementations once a sprint actually calls one.

**What does NOT belong here:** API keys, HTTP calls, prompt templates, or any business logic that decides *when* to call a provider — that lives in `apps/web` (or `apps/api` later), which depends on this package, not the other way around. This sprint, no provider is actually called — every provider throws.
