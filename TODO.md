# MARG AI outcomes

- [x] Portable React 18 + Vite + TypeScript + Tailwind + Framer Motion + Lucide app; Express and serverless adapters share `server/aiCore.ts` with Gemini 2.5 Flash, strict Zod JSON validation, timeouts and rate limiting. No client-side provider secret. Every phase runs `npx tsc --noEmit` and `npm run build`.
- [x] All ten listed core routes are meaningful and interconnected: `/`, `/onboarding`, `/dna`, `/dashboard`, `/explorer`, `/simulator`, `/roadmap`, `/missions`, `/skills`, `/agent`. No placeholder Progress Analytics or Settings routes.
- [x] Readiness is always `round(sum(weight * maturity) / sum(weight) * 100)`, weights 1–5, maturities interested 0, learning .15, completed_learning .35, verified_assignment .75, verified_project 1. Show transparent formula breakdown.
- [x] Every mission has Problem Framing 25, Logical & Trade-off Reasoning 35, Practical Execution 25, Reflection 15. Score >=70 upgrades linked skill to verified_assignment/project. Score <70 requests revision and does not inflate readiness. Dimension feedback and accreditation disclosure are visible.
- [x] Zero-key deterministic demo supports all 13 Ananya journey steps with genuine state changes; localStorage has corrupt-JSON recovery. Demo and live AI modes are transparently distinguished.
- [x] Minimal PII onboarding uses alias, grade, weekly hours and broad interests, plus optional explained behavioral indicators. DNA has calibration, Indian micro-challenges and uncertainty intervals.
- [x] Dashboard contains computed readiness, 7-day plan, active mission and proactive agent insight. Explorer compares Indian and emerging pathways. Simulator compares MPC, MEC and Humanities/Design, displays heuristic Pivot Elasticity, and offers playable branching micro-simulations and a tentative direction.
- [x] Roadmap contains stages, 7-day actions and adaptation history. Agent offers context-aware guidance and action cards with before/after diffs. Roadmap changes occur only after Approve & Apply; Dismiss leaves it unchanged. Parent brief has a reviewable preview and explicit student consent before copy/export.
- [x] SVG skill graph supports pan/zoom, selectable nodes, linked proof-of-work evidence and inspector drawer. Mission pass updates evidence, graph, readiness and XP/streak.
- [x] Obsidian navy visual identity, electric blue/violet, Inter/JetBrains Mono, responsive layouts, calm motion, useful empty/error/loading states and accessible controls.
- [x] Automated tests cover readiness states, pass/revise, approval gates, persistence corruption, and all 13 demo transitions. A read-only integration reviewer checks connectivity and requirement gaps. Final README gives exact frontend/backend commands, Google AI Studio/Antigravity import guidance; BUILD_LEDGER distinguishes implemented/tested, partial and unimplemented.

## Evidence and boundaries

Completed core outcomes are supported by 59 passing tests, final TypeScript/build checks, HTTP smoke checks, and the read-only integration review. Live Gemini/provider testing, statistical validation, production authentication/distributed security, Docker deployment, and Google environment import are not claimed; see BUILD_LEDGER.md for partial and deferred work. Analytics and Settings remain deliberately absent.
