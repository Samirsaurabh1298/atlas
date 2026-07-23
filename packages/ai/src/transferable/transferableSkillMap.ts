export interface TransferableSkillRule {
  from: string
  to: string
  jobKeywords: string[]
  rationale: string
}

// A small, deliberately static rule table — not reused from Sprint 3's extraction-time ecosystem
// inference, since that exists to silently improve matching accuracy, while this exists to make
// that kind of relationship visible and explained to the user.
export const TRANSFERABLE_SKILL_MAP: TransferableSkillRule[] = [
  {
    from: "NestJS",
    to: "Node.js ecosystem",
    jobKeywords: ["node.js", "nodejs", "node"],
    rationale: "NestJS is a framework built on top of Node.js — hands-on NestJS experience is hands-on Node.js runtime experience."
  },
  {
    from: "Redux Toolkit",
    to: "State Management",
    jobKeywords: ["state management", "redux"],
    rationale: "Redux Toolkit is a state management library, so experience with it demonstrates state management expertise."
  },
  {
    from: "TanStack Query",
    to: "Server State",
    jobKeywords: ["server state", "data fetching"],
    rationale: "TanStack Query manages server state and caching, demonstrating server-state-management experience."
  },
  {
    from: "Webpack",
    to: "Frontend Build Systems",
    jobKeywords: ["build system", "bundler", "build tooling"],
    rationale: "Webpack is a frontend build system/bundler, so hands-on experience demonstrates build-tooling expertise."
  },
  {
    from: "Core Web Vitals",
    to: "Frontend Performance",
    jobKeywords: ["performance", "web vitals"],
    rationale: "Core Web Vitals is a frontend performance metric suite, so experience with it demonstrates performance-optimization expertise."
  },
  {
    from: "SSR",
    to: "Rendering Architecture",
    jobKeywords: ["rendering", "server side rendering", "server-side rendering"],
    rationale: "Server-side rendering is a rendering-architecture concern, so SSR experience demonstrates rendering-architecture expertise."
  }
]
