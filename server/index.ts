
import express from "express";
import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AIIntent, AIRequest, AIResponse } from "../src/types/ai";

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_GEMINI_TIMEOUT_MS = 18_000;
const MAX_BODY_SIZE = "24kb";
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

// Load local .env values before the server reads GEMINI_API_KEY.
function loadLocalEnvFile(): void {
  const envPath = path.resolve(currentDirectory, "..", ".env");

  if (!fs.existsSync(envPath)) return;

  try {
    const content = fs.readFileSync(envPath, "utf8");

    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith("#")) continue;

      const separator = trimmed.indexOf("=");
      if (separator <= 0) continue;

      const key = trimmed.slice(0, separator).trim();
      let value = trimmed.slice(separator + 1).trim();

      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
      if (process.env[key] !== undefined) continue;

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      process.env[key] = value;
    }
  } catch {
    // Continue safely in demo mode if the local file cannot be read.
  }
}

loadLocalEnvFile();

type AppOptions = {
  apiKey?: string;
  geminiTimeoutMs?: number;
  fetchImpl?: typeof fetch;
  production?: boolean;
  staticDirectory?: string;
  rateLimitMaxRequests?: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const validIntents: AIIntent[] = [
  "guidance",
  "evaluate",
  "roadmap",
  "parent_brief",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidRequest(body: unknown): body is AIRequest {
  if (!isRecord(body)) return false;

  if (
    typeof body.intent !== "string" ||
    !validIntents.includes(body.intent as AIIntent)
  ) {
    return false;
  }

  if (typeof body.message !== "string" || !body.message.trim()) {
    return false;
  }

  if (!isRecord(body.context)) return false;

  return true;
}

function createFallbackResponse(
  intent: AIIntent,
  message: string,
  reason: string,
): AIResponse {
  const responses: Record<AIIntent, string> = {
    guidance:
      "Start by identifying one area that interests you. Explore its basics, try a small practical activity, and reflect on what you learned.",
    evaluate:
      "Your work is a starting point. Review how clearly you defined the problem, explained your reasoning, executed your idea, and reflected on the result.",
    roadmap:
      "Build your journey in small stages: understand the fundamentals, practise with guided activities, complete a small project, and review your progress.",
    parent_brief:
      "The learner is developing skills through guided activities and practical exploration. Regular reflection and encouragement can help build confidence.",
  };

  return {
    mode: "demo",
    message: responses[intent],
    reasoning: [
      "The response was generated using MARG's deterministic fallback.",
      `Original request: ${message.trim().slice(0, 180)}`,
      "The live AI service was unavailable for this request.",
    ],
    fallbackReason: reason,
  };
}

function extractGeminiText(data: unknown): string | null {
  if (!isRecord(data)) return null;

  const candidates = data.candidates;
  if (!Array.isArray(candidates) || !candidates.length) return null;

  const firstCandidate = candidates[0];
  if (!isRecord(firstCandidate)) return null;

  const content = firstCandidate.content;
  if (!isRecord(content) || !Array.isArray(content.parts)) return null;

  const textParts = content.parts
    .filter(
      (part): part is Record<string, unknown> =>
        isRecord(part) && typeof part.text === "string",
    )
    .map((part) => part.text as string);

  const result = textParts.join("\n").trim();
  return result || null;
}

function buildPrompt(request: AIRequest): string {
  return [
    "You are MARG AI, a supportive educational and career exploration assistant.",
    "Give practical, age-appropriate, encouraging guidance.",
    "Do not invent achievements, scores, or personal details.",
    "Use simple language and actionable steps.",
    `Intent: ${request.intent}`,
    `Learner message: ${request.message}`,
    `Learner context: ${JSON.stringify(request.context)}`,
    "Return a useful response in plain text.",
  ].join("\n\n");
}

export function createApp(options: AppOptions = {}) {
  const app = express();

  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
  const geminiTimeoutMs =
    options.geminiTimeoutMs ?? DEFAULT_GEMINI_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? fetch;
  const rateLimitMaxRequests =
    options.rateLimitMaxRequests ?? RATE_LIMIT_MAX_REQUESTS;

  const rateLimits = new Map<string, RateLimitEntry>();

  app.disable("x-powered-by");
  app.use(express.json({ limit: MAX_BODY_SIZE }));

  // Reject malformed JSON and oversized request bodies.
  app.use(
    (
      error: unknown,
      _req: Request,
      res: Response,
      next: NextFunction,
    ) => {
      if (!isRecord(error)) {
        next(error);
        return;
      }

      if (error.type === "entity.too.large") {
        res.status(413).json({
          ok: false,
          error: "Request body is too large.",
        });
        return;
      }

      if (error.type === "entity.parse.failed") {
        res.status(400).json({
          ok: false,
          error: "Malformed JSON request body.",
        });
        return;
      }

      next(error);
    },
  );

  app.use("/api", (req, res, next) => {
    const now = Date.now();
    const clientKey = req.ip || "unknown";
    const current = rateLimits.get(clientKey);

    if (!current || now >= current.resetAt) {
      rateLimits.set(clientKey, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW_MS,
      });
      next();
      return;
    }

    current.count += 1;

    if (current.count > rateLimitMaxRequests) {
      res.status(429).json({
        ok: false,
        error: "Too many requests. Please try again shortly.",
      });
      return;
    }

    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      mode: apiKey ? "live" : "demo",
      model: GEMINI_MODEL,
    });
  });

  app.post("/api/ai/orchestrate", async (req, res) => {
    if (!isValidRequest(req.body)) {
      res.status(400).json({
        ok: false,
        error: "Invalid AI request.",
      });
      return;
    }

    const request = req.body;

    if (!apiKey) {
      res.json(
        createFallbackResponse(
          request.intent,
          request.message,
          "Gemini API key is not configured.",
        ),
      );
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      geminiTimeoutMs,
    );

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const upstream = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: buildPrompt(request) }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
        signal: controller.signal,
      });

      // Read Google's error response so the actual problem is visible.
      if (!upstream.ok) {
        const errorBody = await upstream.text();
        let detail = `HTTP ${upstream.status}`;

        try {
          const parsed: unknown = JSON.parse(errorBody);

          if (isRecord(parsed) && isRecord(parsed.error)) {
            if (typeof parsed.error.message === "string") {
              detail = parsed.error.message;
            }

            if (typeof parsed.error.status === "string") {
              detail = `${parsed.error.status}: ${detail}`;
            }
          }
        } catch {
          // Keep the HTTP status if Google's response isn't JSON.
        }

        detail = detail.split(apiKey).join("[REDACTED_KEY]");
        detail = detail.replace(
          /AIza[0-9A-Za-z_-]{10,}/g,
          "[REDACTED_KEY]",
        );

        throw new Error(detail.slice(0, 240));
      }

      const data: unknown = await upstream.json();
      const generatedText = extractGeminiText(data);

      if (!generatedText) {
        throw new Error("Gemini returned an empty response.");
      }

      const response: AIResponse = {
        mode: "live",
        message: generatedText,
        reasoning: [
          "Response generated using Gemini.",
          "The response is based on the supplied learner context and request.",
        ],
      };

      res.json(response);
    } catch (error) {
      const reason =
        error instanceof Error && error.name === "AbortError"
          ? `Gemini request timed out after ${
              geminiTimeoutMs < 1000
                ? `${geminiTimeoutMs}ms`
                : `${Math.round(geminiTimeoutMs / 1000)}s`
            }.`
          : error instanceof Error
            ? error.message
            : "Unknown Gemini request error.";

      res.json(
        createFallbackResponse(
          request.intent,
          request.message,
          reason,
        ),
      );
    } finally {
      clearTimeout(timeout);
    }
  });

  // Unknown API routes should return JSON rather than the frontend.
  app.use("/api", (_req, res) => {
    res.status(404).json({
      ok: false,
      error: "API route not found.",
    });
  });

  const production =
    options.production ?? process.env.NODE_ENV === "production";

  if (production) {
    const staticDirectory =
      options.staticDirectory ??
      path.resolve(currentDirectory, "../dist");

    if (fs.existsSync(staticDirectory)) {
      app.use(express.static(staticDirectory));

      app.get("*", (_req, res) => {
        res.sendFile(path.join(staticDirectory, "index.html"));
      });
    }
  }

  app.use(
    (
      error: unknown,
      _req: Request,
      res: Response,
      _next: NextFunction,
    ) => {
      if (res.headersSent) return;

      res.status(500).json({
        ok: false,
        error: "Internal server error.",
      });
    },
  );

  return app;
}

const isDirectExecution = (() => {
  if (!process.argv[1]) return false;

  try {
    return (
      fs.realpathSync(path.resolve(process.argv[1])).toLowerCase() ===
      fs.realpathSync(currentFile).toLowerCase()
    );
  } catch {
    return false;
  }
})();

if (isDirectExecution) {
  const port = Number(process.env.PORT) || 3001;

  createApp().listen(port, "0.0.0.0", () => {
    console.log(`MARG AI server running on http://localhost:${port}`);
  });
}
