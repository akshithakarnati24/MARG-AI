# MARG AI build ledger

Built on 2026-12-03 within the requested one-hour execution window. Work began at approximately 15:22 UTC. No direct Google AI Studio or Google Antigravity integration was available, so the application was built as a portable repository in the Manus sandbox. It has not been published. Opening or importing the source in either Google environment remains a user-side step described in `IMPORT_GUIDE.md`.

## Implemented & Tested

### Connected core experience

All ten explicitly listed routes are implemented: landing `/`, onboarding `/onboarding`, Career DNA `/dna`, dashboard `/dashboard`, career explorer `/explorer`, future simulator `/simulator`, roadmap `/roadmap`, missions `/missions`, evidence graph `/skills`, and agent `/agent`. The actual production router is reused by DOM rendering tests; every route renders in both clean and seeded states. The JSON route manifest contains exactly these ten routes. Unknown routes redirect home. There are no empty Analytics or Settings stubs.

The responsive visual system uses the requested obsidian/navy palette, blue/violet/mint/orange signals, Inter and JetBrains Mono with system fallbacks, an original SVG M mark, Framer Motion transitions, reusable panels, keyboard-focus styling, and reduced-motion rules. Compact stylesheet metadata has a readable nine-pixel floor; primary dashboard explanations are larger. This was validated through source/diagnostics and DOM tests, not a browser screenshot or a full WCAG audit.

### Deterministic state and evidence

A shared reducer connects profile, DNA calibration, direction, plan, milestones, mission submissions, evidence, graph nodes, adaptations, chat, and scenario results. Readiness is always derived by `src/utils/readinessMath.ts` from valid weights 1–5 and maturity anchors 0 / .15 / .35 / .75 / 1, using the requested rounded weighted formula. It is not a hardcoded suitability score. The UI exposes the formula and skill breakdown.

All missions use the four dimensions worth 25 / 35 / 25 / 15 points. The current evaluator is an explicitly disclosed, deterministic local cue heuristic. Passing at >=70 promotes the linked skill, upserts reviewable evidence, updates computed readiness, awards XP once, and records a real UTC-date practice streak. Revision requests do not inflate readiness or remove older accepted proof. The required formative-feedback / no-accreditation disclosure is visible. The score is not a professional verification claim.

The SVG evidence graph has working zoom, pointer pan, reset, keyboard-selectable nodes, and an inspector containing submitted artifact text, date, dimension feedback, and disclosure. DOM tests exercise zoom, actual viewBox panning, and inspection.

### Indian exploration and student controls

The explorer supports search, domain filters, pathway details, and side-by-side comparison. The simulator compares MPC, MEC, and Humanities & Design, explains course-specific eligibility caveats, offers qualitative pivot bridges, and creates a pending roadmap proposal when a tentative direction is chosen. The three fictional Indian learning scenarios are Hyderabad Metro: Model Safety Lab, Bengaluru School Energy Brief, and Diwali Inventory: Margin Rescue. Each has choice-specific feedback, a follow-up prompt that depends on the previous choice, a normalized result, optional reflection, and persistence. They are not aptitude tests or real operational simulations.

Minimal-PII onboarding collects an alias, grade stage, weekly hours, and broad interests. Behavioral indicators are explained and off by default. Opted-out task-completion patterns and scenario choices do not shape adaptations. DNA sliders save self-reported calibration with explicitly illustrative uncertainty bands.

Roadmap proposals show before/after first-action summaries and a complete task-and-duration preview. Only `Approve & Apply` copies a proposal into the approved plan and records adaptation history. `Dismiss` leaves the plan unchanged. Drafts fit the chosen weekly time capacity. Parent/mentor briefs have a local reviewable preview, focus management, and an unchecked consent control; copy/export stay disabled until the student consents. Nothing is automatically sent to a parent.

The 13-step Ananya journey executes real reducer transitions and can be replayed. Its roadmap mutation step replaces the generic Next button with a diff-backed `Approve & Apply` control. Fictional example evidence is labeled. Starting fresh does not inherit demo proof.

### Backend and portable runtime

The React 18 / TypeScript / Vite 8 application uses a shared Express + serverless AI core with Gemini 2.5 Flash, strict request/response schemas, a 24 KB request limit, process-local request limiting, an 18-second provider timeout, and meaningful deterministic fallbacks. The client also bounds guidance and health requests. Provider success, malformed model JSON, upstream failure, body limits, strict validation, and rate limits are covered with mocks. Mission grading remains local regardless of the optional guidance provider.

Development runs a managed frontend on 3000 and API on 3001. The stale pre-upgrade Vite process was explicitly restarted onto the patched toolchain. Local HTTP health and JSON manifest requests pass. Production Express serves `dist` and SPA routes as well as the API; a finite production HTTP smoke test passed all ten route responses, the JSON manifest, no-key health/guidance, and malformed JSON returning 400. This proves HTTP serving, not visual browser rendering.

`README.md` includes exact development, verification, production, PowerShell, and optional Docker commands. `IMPORT_GUIDE.md` provides the verified official GitHub-import route for AI Studio and local-folder/project route for Antigravity. Source includes a locked dependency tree, `.env.example`, Dockerfile, and shared serverless adapter.

## Partially Implemented / Important Limits

- Gemini guidance is implemented and mock-tested, but no real provider call was made because no Gemini key was supplied. A configured-key badge is not a claim that connectivity has been verified.
- The mission evaluator detects textual cues. It does not assess originality, semantic correctness, real-world testing, or the actual contents behind an artifact URL. A passing example can be copied. It is formative practice feedback, not robust certification; live semantic grading is not integrated into Mission Mode.
- Trait intervals and pivot bridges are illustrative author-created heuristics, not statistically calibrated confidence intervals, validated psychometrics, transfer probabilities, or admissions advice. Entrance resources are starting points; current institution-specific requirements still need verification.
- Plans and adaptations are deterministic local templates informed by explicit profile/evidence context and optional activity cues. Live model text does not directly mutate or generate executable roadmap tasks.
- State persistence is browser-local, best-effort, and user-editable. Corrupt data recovers to a clean workspace with a notice, not fictitious demo evidence. Storage disabled/quota conditions do not crash the app, but can prevent saving. There is no secure or immutable evidence registry.
- API limits are per process. Authentication, a distributed rate-limit store, abuse prevention, formal child-privacy/legal review, and operational monitoring are still needed before public production use.
- The portable Dockerfile is prepared but an image was not built or deployed in this task. The serverless adapter is typechecked and shares tested core logic, but has not been deployed to a serverless host. Google environment import and hosting were not performed.

## Unimplemented / Phase 2

Progress Analytics and Settings are deliberately absent from the router. Also not implemented: student accounts, school integrations, database/cross-device sync, verified guardian identities, parent messaging, formal admissions eligibility matching, accredited assessment, cryptographic/blockchain verification, and validated aptitude prediction. Publication is a separate user-controlled step and auto-publish remains disabled.

## Verification evidence

- Early integration gate, 15:35 UTC: TypeScript and production build passed after missing in-progress modules were implemented; backend no-key HTTP checks and the initial core tests passed.
- Trust/UI gate, 15:45 UTC: 31 tests passed. Read-only integration review findings were addressed: real date-based streaks, weights constrained to 1–5, clean corrupt-storage recovery, opt-in-only behavioral adaptation, and accurate engine labels.
- Expanded route/scenario gate, 15:49–15:50 UTC: all ten routes rendered in clean and seeded states; three Indian scenarios, comparison, pan/zoom, and simulator-to-roadmap approval passed.
- Final code gate, 15:52 UTC: `npx tsc --noEmit` passed; `npm run build` passed; **59 Vitest tests passed in 5 files** (8 core, 6 trust regressions, 13 UI interactions, 21 route/manifest, 11 backend).
- Final build: Vite 8.4.1, 1,958 modules; JS about 483 KB / 153 KB gzip. Exact generated hashes can change after builds; no source maps or provider secrets are bundled.
- `npm audit`: zero known info/low/moderate/high/critical advisories in the locked tree at the final audit.
- `grep -R GEMINI_API_KEY src dist`: zero matches. No populated `.env` or credential file is included in the source handoff.
- Managed Preview and API local health checks passed. Production HTTP smoke checks passed. No browser/Playwright test, screenshot inspection, actual Gemini provider test, Docker image test, or Google import is claimed.

The source archive and saved Version history checkpoint are the handoff artifacts. They are separate from publication.

### Portable clean-folder confirmation — 15:54 UTC

A separate folder containing only the portable project files (no original `node_modules`, `.git`, `dist`, or populated environment file) successfully ran `npm ci`, `npm run build`, and `npm test`: all 59 tests passed. The install audited 282 packages and reported zero vulnerabilities. The clean build produced the same frontend asset hashes as the final workspace build. This checks repository portability rather than relying on pre-existing workspace dependencies.
