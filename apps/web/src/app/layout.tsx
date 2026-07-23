import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Atlas",
  description: "Every career decision deserves evidence."
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className="flex min-h-screen flex-col bg-[#faf8ff] text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50"
        suppressHydrationWarning
      >
        <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex w-full items-center gap-2 px-4 py-4 sm:px-6">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="atlas-logo-gradient" x1="0" y1="0" x2="24" y2="24">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              <path d="M12 2 L22 20 H2 Z" fill="url(#atlas-logo-gradient)" />
            </svg>
            <span className="text-lg font-bold uppercase tracking-tight">Atlas</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
