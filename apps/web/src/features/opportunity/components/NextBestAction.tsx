"use client"

import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { Button } from "@atlas/ui"

export function NextBestAction({ action }: { action: string }) {
  const router = useRouter()

  return (
    <section
      aria-labelledby="next-best-action-heading"
      className="flex flex-col gap-4 rounded-xl bg-neutral-900 p-6 sm:flex-row sm:items-center sm:justify-between dark:bg-black"
    >
      <div className="flex flex-col gap-1">
        <h2 id="next-best-action-heading" className="text-base font-semibold text-white">
          Next Best Action
        </h2>
        <p className="text-sm text-neutral-300">{action}</p>
      </div>
      <Button type="button" onClick={() => router.push("/")} className="shrink-0 sm:w-auto">
        Analyze Another Job
        <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
      </Button>
    </section>
  )
}
