# MARG AI implementation plan

The attached master execution prompt is the approved scope and autonomous execution direction. Build a portable React 18 + Vite + TypeScript application with Tailwind CSS, Framer Motion, Lucide icons, an Express server and a serverless AI handler. Persist minimal student data in localStorage. All user-facing features work without an AI key, with deterministic outcomes explicitly labeled. A single reducer owns profile, calibration, stream direction, roadmap, missions, evidence and approved actions. Readiness is derived, never fixture data.

## Structure
- `src/types`: shared domain and AI contracts.
- `src/data`: Indian pathways, branching scenarios, missions and seeded Ananya profile.
- `src/utils`: readiness formula and four-dimensional rubric evaluation.
- `src/services`: resilient local storage, deterministic demo engine and API orchestration.
- `src/context`: state reducer, persistence, and React context.
- `src/components`: shell, consent modal, graph, action card and micro-sim player.
- `src/pages`: landing, onboarding, DNA, dashboard, explorer, simulator, roadmap, missions, skills and career agent.
- `server`: shared validated Gemini core and Express adapter; `api/ai`: serverless adapter.
- `src/__tests__`: deterministic engine, persistence, approval and 13-step journey checks.

## Design
Use the specified Cognitive Flight Deck / Serious AI OS aesthetic. Deep obsidian navy (#060B19) with elevated navy glass (#0D1528), restrained hairline borders, electric blue (#3B82F6), violet (#8B5CF6), mint success signals and warm orange mission cues. Inter for interface typography, JetBrains Mono for telemetry. The dashboard is an asymmetric workspace: fixed narrow sidebar, a quiet top status strip, large personal greeting, an orbital readiness hero, next-action module, pathway preview and weekly activity strip. A custom angular M monogram with an orbit dot anchors the brand. Use subtle entrance transitions and hover changes, not decorative animation. Supporting content is composed in broad aligned surfaces, not repetitive card clutter. On small screens, navigation becomes an accessible horizontal rail. Voice is calm, precise and student-first: “Your future. In motion.” and “Build proof, not just a plan.” No mascots or decorative stock images.

## Delivery sequence
1. Scaffolding, shared server core, contracts and deterministic math.
2. Pathway data, state transitions, safe persistence and key-free simulator.
3. Shell, graph and first five screens.
4. Remaining core screens and real 13-step journey.
5. Essential tests, source/bundle key check, README, import instructions and honest build ledger.

Run TypeScript and production builds at each completed phase. Use a read-only integration reviewer once the app is connected. Do not claim live Gemini validation without a configured key. Do not add empty Progress Analytics or Settings routes. The application is a guidance prototype, not a psychometric test, admissions guarantee, or accreditation service.
