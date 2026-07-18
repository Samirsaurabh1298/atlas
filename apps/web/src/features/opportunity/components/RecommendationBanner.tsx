import type { Recommendation } from "@atlas/shared"

export function RecommendationBanner({ recommendation }: { recommendation: Recommendation }) {
  const isApply = recommendation.value === "apply"

  return (
    <section aria-labelledby="recommendation-heading" className="flex flex-col gap-3">
      <h2 id="recommendation-heading" className="text-2xl font-semibold tracking-tight">
        {isApply ? "✅ Apply" : "❌ Skip"}
      </h2>
      <p className="text-sm text-neutral-500">
        Confidence: <span className="font-medium text-neutral-700 dark:text-neutral-300">{recommendation.confidence}</span>
      </p>
      <div>
        <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Why</h3>
        <p className="mt-1 text-base text-neutral-900 dark:text-neutral-50">{recommendation.reasoning}</p>
      </div>
    </section>
  )
}
