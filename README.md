# MARG AI

MARG AI (My Adaptive Roadmap Guide) is a portable React 18 + TypeScript + Vite 8 frontend with an Express/Node backend. It is a student career-exploration prototype, not an admissions, aptitude, accreditation, or employment decision system. The ten implemented routes are `/`, `/onboarding`, `/dna`, `/dashboard`, `/explorer`, `/simulator`, `/roadmap`, `/missions`, `/skills`, and `/agent`.

## Requirements

Use Node.js **22.12 or newer** (the development environment uses 22.23) and npm **10.9.9**. Install dependencies from the repository root:

```bash
npm ci
```

The app runs without a Gemini key. To enable the optional live Gemini path, copy the example file and set the server-only secret:

```bash
cp .env.example .env
# edit .env and set GEMINI_API_KEY=...
```

Never rename this variable with a `VITE_` prefix or place it in browser/client code. `.env` is for the backend runtime and should remain uncommitted.

## Development

Run the backend and frontend in separate terminals from the repository root:

```bash
# Terminal 1: Express API
npm run dev:server

# Terminal 2: Vite frontend and /api proxy
npm run dev
```

Open the Vite URL shown in Terminal 2 (normally `http://localhost:3000`). Vite proxies `/api` requests to the Express server on port 3001. The backend health endpoint is `http://localhost:3001/api/health`.

With no `GEMINI_API_KEY`, the shared AI core reports `demo` mode and uses deterministic local guidance, so the seeded experience remains runnable. With a key, it calls Gemini 2.5 Flash; provider failure or timeout falls back to deterministic guidance. Requests are validated server-side, limited to a 24 KB JSON body, and subject to a process-local limit of 20 requests per client key per 60 seconds. Live Gemini requests time out after 18 seconds. These safeguards are suitable for a prototype, not a distributed production security boundary.

## Demo and manual path

From the landing page, choose **Launch Seeded Demo: Ananya (Class 10)**. Use the 13-step journey bar to move through the connected state transitions. Step 10 (zero-based index 9) is explicitly **Approve & Apply**; it is the approval gate for the proposed roadmap adaptation. The manual path is also available through **Start Onboarding** and the individual routes.

The app stores the current learner state in this browser's `localStorage`; it does not require an account or database. Parent/mentor output is an on-device preview only: nothing is sent automatically, and copy/export requires the explicit consent action shown in the UI.

## Verify, build, and run production

Run the checks that are relevant to your change; do not rely on a fixed test count because the suite can grow:

```bash
npm test
npm run typecheck
npm run build
```

Build and start the production server:

```bash
npm run build
NODE_ENV=production PORT=3000 npm start
```

PowerShell equivalent:

```powershell
$env:NODE_ENV="production"; $env:PORT="3000"; npm start
```

The production Express process serves the generated Vite `dist` directory and the API from the same port. A platform deployment may still need explicit Node runtime, start-command, port, and server-side secret configuration; this repository does not auto-publish anywhere.

## Optional Docker run

The included Dockerfile uses Node 22 Alpine, installs with `npm ci`, builds the app, and starts the production server:

```bash
docker build -t marg-ai .
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your_key_here marg-ai
```

Omit the environment variable for deterministic demo mode. Do not bake secrets into an image.

## Honest prototype boundaries

Mission grading is a local deterministic cue-based rubric for formative practice. It is not semantic Gemini assessment, formal accreditation, or proof of ability. Gemini guidance is implemented, but the real provider path has not been tested in this environment because no key is available. Pivot Elasticity, confidence, traits, readiness, and stream comparisons are illustrative or qualitative indicators, not validated aptitude or admissions predictions. LocalStorage is browser-local: there are no accounts, database records, or cross-device sync. The API rate limiter is in-memory and per process, so production deployments need a shared, properly secured control plane. Parent briefs are never auto-sent.

## Google environment portability

This prototype was built in a Manus sandbox without Google AI Studio or Google Antigravity access or integration. It is a normal portable repository. See [IMPORT_GUIDE.md](./IMPORT_GUIDE.md) for local-folder and optional GitHub workflows. Official references are [AI Studio Build mode](https://aistudio.google.com/docs/aistudio-build-mode) and [Antigravity projects](https://antigravity.google/docs/projects/).
