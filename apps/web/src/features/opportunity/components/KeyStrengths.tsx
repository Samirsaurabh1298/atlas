import { ShieldCheck, Zap } from "lucide-react"

export function KeyStrengths({ strengths }: { strengths: string[] }) {
  return (
    <section aria-labelledby="strengths-heading" className="flex flex-col gap-4">
      <h2 id="strengths-heading" className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600">
          <Zap className="h-3.5 w-3.5 fill-white text-white" aria-hidden="true" />
        </span>
        Key Strengths
      </h2>
      {strengths.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {strengths.map((strength, index) => (
            <li
              key={strength}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-indigo-700 opacity-0 [animation-fill-mode:both] dark:text-indigo-300"
              style={{ animation: "fadeInUp 0.4s ease-out both", animationDelay: `${index * 40}ms` }}
            >
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-600">
                <ShieldCheck className="h-2.5 w-2.5 text-white" aria-hidden="true" />
              </span>
              {strength}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-neutral-500">No strong matches identified for this specific role.</p>
      )}
    </section>
  )
}
