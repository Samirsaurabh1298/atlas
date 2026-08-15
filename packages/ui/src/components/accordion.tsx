"use client"

import { type ReactNode, useId, useState } from "react"
import { cn } from "../lib/utils"

export interface AccordionProps {
  header: ReactNode | ((state: { open: boolean }) => ReactNode)
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
  headerClassName?: string
  contentClassName?: string
  // Per the WAI-ARIA accordion pattern, the trigger button is wrapped BY a heading element (not
  // the reverse — an <h2> isn't valid phrasing content inside a <button>). Omit to render a plain,
  // non-heading trigger.
  headingLevel?: 2 | 3 | 4 | 5 | 6
  // Overrides the button's computed accessible name. Needed whenever `header` renders more text
  // than the bare title (a badge, a collapsed-state summary preview) — without it, the heading's
  // announced name would be that entire run-on string instead of just the title.
  ariaLabel?: string
}

const HEADING_TAGS = { 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const

// Headless, reusable accordion primitive — no visual opinion beyond a full-width clickable header
// button. Height animates via `grid-template-rows: 0fr -> 1fr`, the standard technique for
// transitioning to an intrinsic height without measuring `scrollHeight` (which thrashes layout and
// can jump). Respects the app-wide `prefers-reduced-motion` guard for free, since that guard
// collapses all `transition-duration`s globally. Collapsed content is marked `aria-hidden` so
// screen readers and heading-navigation skip it, even though it stays in the DOM for the transition.
export function Accordion({
  header,
  children,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  className,
  headerClassName,
  contentClassName,
  headingLevel,
  ariaLabel
}: AccordionProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const contentId = useId()

  function toggle() {
    const next = !open
    if (!isControlled) {
      setUncontrolledOpen(next)
    }
    onOpenChange?.(next)
  }

  const trigger = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={contentId}
      aria-label={ariaLabel}
      onClick={toggle}
      className={cn(
        "w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 rounded-lg",
        headerClassName
      )}
    >
      {typeof header === "function" ? header({ open }) : header}
    </button>
  )
  const HeadingTag = headingLevel ? HEADING_TAGS[headingLevel] : null

  return (
    <div className={className}>
      {HeadingTag ? <HeadingTag className="m-0">{trigger}</HeadingTag> : trigger}
      <div
        id={contentId}
        aria-hidden={!open}
        className={cn(
          "grid min-h-0 transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        {/* overflow-hidden clips at the padding edge, not the content edge — if this element carried
            its own padding, a non-zero padding-bottom would open a "peekaboo window" letting the
            collapsed content's first line show through even at 0 height. Padding must live on a
            nested child instead, so the clip boundary sits at true zero. */}
        <div className="min-h-0 overflow-hidden">
          <div className={contentClassName}>{children}</div>
        </div>
      </div>
    </div>
  )
}
