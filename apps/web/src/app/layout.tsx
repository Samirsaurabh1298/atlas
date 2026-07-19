import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Atlas",
  description: "Every career decision deserves evidence."
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#faf8ff] text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50">
        <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
          <div className="w-full px-4 py-4 sm:px-6">
            <span className="text-lg font-bold uppercase tracking-tight">Atlas</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
