# MARG AI — Career Exploration & Skill-Development Co-Pilot

MARG AI (My Adaptive Roadmap Guide) is a full-stack, student-first career exploration and skill-development application built using React, TypeScript, Vite, Node.js, Express, and Google Gemini.

It helps learners explore career directions, identify skill gaps, complete practical missions, simulate career pathways, and follow personalized learning roadmaps.

MARG AI is a career-guidance prototype, not an admissions, aptitude, accreditation, or employment decision system.

## 1. Chosen Challenge Vertical

**Vertical:** Career Guidance and Exploration

**Primary Persona:** High school students (Grades 9–12) and early college learners who need personalized, practical guidance when exploring career pathways.

**Secondary Stakeholders:** Parents, guardians, and mentors who may review student-approved progress summaries. Summaries are not automatically shared.

**Core Logic:** MARG AI uses learner context, interests, study availability, skill evidence, practical missions, and advisory AI to help students explore career directions, identify development areas, and build personalized learning roadmaps.

## 2. Problem Statement

Students in late secondary and early undergraduate stages often face difficult career and subject-stream choices. They receive fragmented advice, generic personality quizzes, and limited opportunities to understand what working in a particular career actually involves.

MARG AI addresses this problem through practical, evidence-grounded exploration. Students can explore career directions, complete learning missions, identify skill gaps, simulate career pathways, and receive personalized AI guidance while retaining control over their learning decisions.

## 3. Solution Approach

MARG AI combines deterministic application logic with advisory AI assistance.

### Evidence-Based Skill Readiness

Uses skill information, progress, submitted evidence, and verification statuses to represent learner development.

### Personalized Roadmaps

Organizes learning activities around a learner's declared study availability and goals.

### Human-in-the-Loop AI Governance

Supports four structured AI intents:

- `guidance`
- `evaluate`
- `roadmap`
- `parent_brief`

AI responses are advisory. Proposed roadmap changes require explicit student approval before application.

### Opt-In Behavioral Personalization

Uses simulation interaction signals for personalization only when the learner explicitly enables the feature.

### Practice Streaks

Tracks consecutive unique UTC submission days rather than counting multiple submissions on the same day separately.

## 4. System Architecture

```text
             STUDENT
                |
                v
       React + TypeScript UI
                |
                v
        Express API Backend
                |
         /api/ai/orchestrate
                |
                v
       AI Orchestration Layer
                |
          +-----+------+
          |            |
          v            v
     Gemini API    Demo Fallback
          |            |
          +-----+------+
                |
                v
       Structured AI Response
                |
                v
       Student Reviews Guidance
                |
                v
      Explicit Student Approval
       for Proposed Changes
```

- **Frontend:** React 18, TypeScript, and Vite 8.
- **Backend:** Node.js and Express.
- **AI Integration:** Google Gemini API.
- **Persistence:** Browser `localStorage`.
- **AI Governance:** Advisory responses with student-controlled roadmap approval.

## 5. Application Modules

1. **Mission Control:** Learner progress, career direction, weekly study allocation, and practice streak.
2. **Career DNA:** Learner profile, interests, study availability, and optional behavioral personalization consent.
3. **Career Explorer:** Career tracks, foundational skills, and potential skill gaps.
4. **Future Simulator:** Career pathways, tradeoffs, and day-in-the-life scenarios.
5. **My Roadmap:** Learning milestones and proposed roadmap adaptations.
6. **Mission Mode:** Practical learning activities and written submissions.
7. **Skill Evidence Graph:** Skill relationships, progress, verification states, and submitted evidence.
8. **AI Career Agent:** Contextual assistance through four structured AI intents.

The application includes ten routes:

`/`, `/onboarding`, `/dna`, `/dashboard`, `/explorer`, `/simulator`, `/roadmap`, `/missions`, `/skills`, and `/agent`.

## 6. AI Integration

The Express backend connects to Google's Gemini API using:

**Model:** `gemini-3.5-flash-lite`

**Backend endpoints:**

- `GET /api/health`
- `POST /api/ai/orchestrate`

### AI Workflows

| Workflow | Purpose |
|---|---|
| Guidance | Contextual career guidance |
| Evaluate | Formative skill evaluation |
| Roadmap | Personalized learning roadmap generation |
| Parent Brief | Supportive learner progress summaries |

### Dual-Mode AI Orchestration

- Live mode communicates with Gemini through the backend.
- Demo mode provides deterministic fallback responses when the API key is unavailable or the provider request fails.
- Live requests have an 18-second timeout.
- The backend validates requests and limits JSON request body size.
- Rate limiting is maintained in process memory.

**Live integration verification:** All four AI workflows were successfully tested through the backend with live Gemini responses.

## 7. Implemented Functionality

- React 18 and TypeScript frontend.
- Vite 8 development and production build.
- Express and Node.js backend.
- Live Google Gemini API integration.
- Four structured AI orchestration intents.
- Server-side API key handling.
- Request validation and JSON payload size limits.
- Request rate limiting.
- Upstream request timeout handling.
- Sanitized error handling and API key redaction.
- Deterministic demo fallback behavior.
- Browser-based persistence using `localStorage`.
- Automated tests using Vitest and Testing Library.
- TypeScript type checking.
- Production build support.

## 8. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS |
| Backend | Node.js, Express |
| AI Integration | Google Gemini API |
| AI Model | gemini-3.5-flash-lite |
| Testing | Vitest, Testing Library |
| Type Checking | TypeScript Compiler |
| Persistence | Browser localStorage |

## 9. Requirements

- Node.js 22.12 or newer.
- npm 10 or newer.
- Google Gemini API key (optional for live AI responses).

## 10. Setup and Installation

Run commands from the repository root.

### Step 1: Install Dependencies

```bash
npm ci
```

### Step 2: Configure Environment Variables

Copy `.env.example` to `.env`.

**Windows CMD:**

```cmd
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Configure `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
PORT=3001
```

Replace the placeholder with your own Gemini API key.

Never commit `.env` or expose the API key in frontend code. Do not use a `VITE_` prefix for the secret.

### Step 3: Start the Backend

```bash
npm run dev:server
```

The backend normally runs on:

`http://localhost:3001`

### Step 4: Start the Frontend

Open a second terminal:

```bash
npm run dev
```

The frontend normally runs on:

`http://localhost:3000`

Vite proxies `/api` requests to the Express backend.

### Step 5: Verify Backend Status

Open:

`http://localhost:3001/api/health`

The health endpoint reports backend configuration status. A successful health response alone does not guarantee that an upstream Gemini request will succeed.

## 11. Demo and Manual Exploration

From the landing page, choose **Launch Seeded Demo: Ananya (Class 10)** to explore the seeded learner journey.

The application also supports manual exploration through **Start Onboarding** and the individual application routes.

The application stores learner state in browser `localStorage`. It does not currently require an account or database.

Parent and mentor summaries are previews only. They are not automatically transmitted.

## 12. Testing and Production Build

Run the automated test suite:

```bash
npm test
```

Run TypeScript type checking:

```bash
npm run typecheck
```

Build the production application:

```bash
npm run build
```

### Latest Verified Results

| Check | Result |
|---|---|
| Automated test files | 5 passed |
| Automated test cases | 59 passed |
| TypeScript compilation during build | Successful |
| Vite production build | Successful |
| Live Gemini workflows | 4 tested |

**Build note:** Vite reports a bundle-size advisory because a generated JavaScript chunk exceeds 500 kB after minification. The production build nevertheless completes successfully.

## 13. Optional Docker Deployment

Build the Docker image:

```bash
docker build -t marg-ai .
```

Run the container:

```bash
docker run --rm -p 3000:3000 -e GEMINI_API_KEY=your_gemini_api_key_here marg-ai
```

Do not bake API keys into Docker images or commit secrets to the repository.

## 14. Security and Privacy

- Gemini API credentials are handled on the server side.
- `.env` and other environment files containing secrets are excluded through `.gitignore` and `.dockerignore`.
- Incoming API requests are validated by the backend.
- Request body size limits and rate limiting help protect the API.
- Upstream AI requests have a timeout.
- Error handling avoids exposing sensitive API credentials.
- Learner information is stored locally in the browser.
- Parent and mentor summaries are not automatically shared.
- Students retain control over proposed roadmap changes.

These safeguards are intended for a prototype and should be strengthened before large-scale production deployment.

## 15. Prototype Limitations and Assumptions

### Assumptions

- Learners provide their interests, goals, and study availability voluntarily.
- Career exploration is more useful when combined with practical activities and skill evidence.
- AI-generated guidance should support, not replace, student judgment and human mentorship.
- Career indicators are exploratory and should not be interpreted as validated aptitude measurements.

### Limitations

- **Local Persistence:** No cloud accounts, database records, or cross-device synchronization.
- **AI Evaluation:** Intended for formative coaching, not formal certification or proof of ability.
- **Rate Limiting:** Counters are maintained in process memory and reset when the server restarts.
- **Single-Instance Deployment:** The current architecture is designed for local development and single-instance Node.js hosting.
- **Career Indicators:** Readiness, confidence, and simulation indicators are guidance tools, not validated aptitude, admissions, or employment predictions.
- **AI Reliability:** Generated content may be incomplete or inaccurate and should be reviewed.
- **Parent Summaries:** No automatic transmission to parents or mentors.

## 16. Future Enhancements

Potential future improvements include:

- Secure student accounts and cloud-based persistence.
- Cross-device progress synchronization.
- Expanded career and skill datasets.
- More practical missions and evidence verification.
- Improved AI response evaluation and monitoring.
- Accessibility and usability improvements.
- Distributed rate limiting.
- Mentor and guardian collaboration with explicit consent.

These are proposed enhancements, not claims about existing functionality.

## 17. Project Objective

MARG AI aims to make career exploration more practical, personalized, transparent, and accessible.

Instead of simply telling students which career to choose, it helps them explore possibilities, understand required skills, experiment through practical activities, and build their own learning direction.

**MARG AI — Your journey. Your skills. Your future.**
