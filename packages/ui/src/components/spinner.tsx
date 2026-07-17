import { cn } from "../lib/utils"

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="presentation"
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-blue-600",
        className
      )}
    />
  )
}
