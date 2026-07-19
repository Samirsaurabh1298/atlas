import { type HTMLAttributes, forwardRef } from "react"
import { cn } from "../lib/utils"

export const Badge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex w-fit items-center rounded-full border border-neutral-300 px-3 py-1 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
        className
      )}
      {...props}
    />
  )
)
Badge.displayName = "Badge"
