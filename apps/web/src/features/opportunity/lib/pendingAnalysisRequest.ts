// A resume `File` can't be encoded into a URL, so it can't survive a normal navigation. This
// module-level variable is how it survives the client-side route change from the homepage to
// /analysis instead: Next.js client-side navigation is an SPA transition, so this JS module's
// state persists across it. It does NOT survive a hard refresh or a direct link to /analysis —
// that's an expected, handled edge case (see analysis/page.tsx), not a bug.
//
// Deliberately NOT cleared on read: a "Try Again" retry after an error reuses the same file
// without asking the user to re-upload. It's only ever overwritten by a fresh submission.
export interface PendingAnalysisRequest {
  file: File
  jobUrl: string
}

let pendingRequest: PendingAnalysisRequest | null = null

export function setPendingAnalysisRequest(request: PendingAnalysisRequest): void {
  pendingRequest = request
}

export function getPendingAnalysisRequest(): PendingAnalysisRequest | null {
  return pendingRequest
}

export function clearPendingAnalysisRequest(): void {
  pendingRequest = null
}
