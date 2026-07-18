export function NextBestAction({ action }: { action: string }) {
  return (
    <section aria-labelledby="next-best-action-heading" className="flex flex-col gap-2">
      <h2 id="next-best-action-heading" className="text-lg font-semibold tracking-tight">
        Next Best Action
      </h2>
      <p className="text-base text-neutral-900 dark:text-neutral-50">{action}</p>
    </section>
  )
}
