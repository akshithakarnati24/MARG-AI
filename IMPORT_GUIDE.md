# MARG AI import guide

MARG AI is a portable React/Vite/TypeScript project with an Express Node backend. It was built in a Manus sandbox; there is no Google AI Studio or Antigravity integration, account access, or automatic publishing in this repository. Importing the folder gives you source code to configure and run; it does not publish a site for you.

## 1. Prepare a local working folder

Use the repository folder as-is, or copy/clone it to a local machine. Keep the complete project tree, including `package.json`, `package-lock.json`, `src/`, `server/`, `public/`, `index.html`, `vite.config.ts`, `tsconfig.json`, and `Dockerfile`. Do not commit a populated `.env` file.

Install and run it locally with Node 22.12+ and npm 10.9.9:

```bash
cd /path/to/margai
npm ci
cp .env.example .env       # optional; set GEMINI_API_KEY only if live Gemini is wanted
npm run dev:server         # Terminal 1, Express on 3001
npm run dev                # Terminal 2, Vite on 3000
```

The frontend's `/api` proxy targets `http://127.0.0.1:3001`. Without `GEMINI_API_KEY`, the app is intentionally usable in deterministic demo mode. If a hosting or coding platform imports only the frontend, configure a separate Node backend or serverless adapter for the API routes and preserve the server-side `GEMINI_API_KEY` secret; a static frontend alone cannot provide the backend runtime.

## 2. Optional GitHub route for AI Studio

If you want a hosted repository, create an empty GitHub repository and push this folder using your normal Git client. Review `.gitignore` first and verify that `.env` and credentials are not staged. A generic sequence is:

```bash
git init
git add .
git commit -m "Initial MARG AI prototype"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPO.git
git push -u origin main
```

In [AI Studio Build mode](https://aistudio.google.com/docs/aistudio-build-mode), use **Add files (+) → Import from GitHub** and select the repository. The official documentation also describes two-way repository sync under **Settings → GitHub**. Labels and availability can change, so follow the current AI Studio UI. Do not put `GEMINI_API_KEY` in client code or a `VITE_` variable; configure it as a server-side secret in whatever runtime hosts the backend. Verify the Node start command, port, API proxy or serverless route, and environment variables after import.

This guide does not claim that AI Studio directly imports a ZIP. If you only have a local folder, either run it locally or push it to GitHub first, then use the documented GitHub import flow.

## 3. Antigravity local-folder route

The official [Antigravity projects documentation](https://antigravity.google/docs/projects/) describes projects containing local folders or local Git checkouts. Create a project, add the extracted `margai` folder (or check out the Git repository), and use local mode for the existing working tree. Exact labels may vary by installed version. Then run the same `npm ci`, backend, frontend, and build commands above from the project folder.

If Antigravity offers a deployment or hosting action, treat it as a separate platform configuration step. Confirm that it supports the Node 22 runtime, the Express process or an equivalent serverless handler, port forwarding, and a server-only `GEMINI_API_KEY`. Importing or opening the project does not itself prove that the API backend is deployed.

## 4. What to verify after import

Open the landing page and launch **Ananya (Class 10)**. Confirm that the 13-step bar advances through real state transitions and that step 10 (index 9) says **Approve & Apply**. Also test the manual onboarding path, `/api/health`, `npm run typecheck`, `npm run build`, and `npm test` without assuming a fixed test count.

The app's limitations remain after import: mission grading is deterministic local cue-based formative feedback, not semantic Gemini assessment or accreditation; live Gemini guidance was not provider-tested here because no key was available; readiness, traits, confidence, and Pivot Elasticity are illustrative/qualitative rather than validated aptitude measures; localStorage is browser-local with no accounts, database, or cross-device sync; the in-memory API rate limit is not distributed production security; and parent briefs are previews that are never sent automatically.
