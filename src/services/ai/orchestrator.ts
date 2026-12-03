import type { AIRequest, AIResponse } from "../../types/ai";

const REQUEST_TIMEOUT_MS = 18_000;
const HEALTH_TIMEOUT_MS = 4_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAIResponse(value: unknown): value is AIResponse {
  if (!isRecord(value) || (value.mode !== "demo" && value.mode !== "live"))
    return false;
  if (typeof value.message !== "string" || !value.message.trim()) return false;
  if (
    !Array.isArray(value.reasoning) ||
    !value.reasoning.every((item) => typeof item === "string")
  )
    return false;
  if (
    value.fallbackReason !== undefined &&
    typeof value.fallbackReason !== "string"
  )
    return false;
  if (value.suggestion !== undefined) {
    const suggestion = value.suggestion;
    if (
      !isRecord(suggestion) ||
      !["title", "before", "after"].every(
        (key) => typeof suggestion[key] === "string",
      )
    )
      return false;
  }
  if (value.evaluation !== undefined) {
    const evaluation = value.evaluation;
    if (!isRecord(evaluation)) return false;
    const dimensions = [
      "problemFraming",
      "reasoning",
      "execution",
      "reflection",
    ];
    if (
      !dimensions.every(
        (key) =>
          typeof evaluation[key] === "number" &&
          Number.isFinite(evaluation[key]) &&
          (evaluation[key] as number) >= 0 &&
          (evaluation[key] as number) <= 100,
      )
    )
      return false;
  }
  return true;
}

function asksAboutReadinessFormula(text: string): boolean {
  return /\b(readiness|ready)\b.{0,40}\b(calculat(?:e|ed|ion|ing)|formula|work|score)\b|\b(how|calculate|explain)\b.{0,30}\b(readiness|ready)\b/i.test(
    text,
  );
}

function hasDesignAndTechnologyInterest(text: string): boolean {
  return (
    /\b(tech|technology|coding|code|programming|software|digital)\b/i.test(
      text,
    ) && /\b(design|ux|ui|product|visual)\b/i.test(text)
  );
}

function localDemo(request: AIRequest, fallbackReason: string): AIResponse {
  const direction =
    request.context.direction?.trim() || "your current area of interest";
  const greeting = request.context.name?.trim()
    ? `${request.context.name.trim()}, `
    : "";
  const grade = request.context.grade
    ? ` (grade ${request.context.grade})`
    : "";
  const skills = request.context.skills
    ?.slice(0, 3)
    .map(({ name, status }) => `${name} (${status})`)
    .join(", ");
  const skillsSentence = skills ? ` Your profile lists ${skills}.` : "";

  if (request.intent === "evaluate") {
    const text = request.message.toLowerCase();
    const contains = (terms: string[]) =>
      terms.some((term) => text.includes(term));
    return {
      mode: "demo",
      message:
        "Offline demo feedback only: these rough text cues are for revision, not a measure of ability. This does not verify skills or award a credential.",
      reasoning: [
        "Clarify the problem and intended user, show why your approach fits, describe what you tried, and reflect on a next iteration.",
        "Any score is a simple deterministic text heuristic, not a calibrated or psychometric assessment.",
      ],
      evaluation: {
        problemFraming: contains(["problem", "user", "challenge", "goal"])
          ? 55
          : 35,
        reasoning: contains(["because", "therefore", "reason", "if "])
          ? 55
          : 35,
        execution: contains(["built", "made", "tested", "prototype"]) ? 55 : 35,
        reflection: contains(["learned", "improve", "next time", "reflection"])
          ? 55
          : 35,
      },
      fallbackReason,
    };
  }

  if (request.intent === "parent_brief") {
    const readiness =
      typeof request.context.readiness === "number"
        ? ` The readiness indicator is ${request.context.readiness}/100 and is only a planning aid.`
        : "";
    return {
      mode: "demo",
      message: `Parent-support preview: ${request.context.name || "the learner"} is exploring ${direction}.${grade}${readiness}${skillsSentence} Ask what they would like to make next and help protect time for a small project. This is a preview, not a message being sent or shared. Nothing is sent automatically. Copy and export happen only when you choose an action on this device and provide consent. The consent wording is: “I consent to copy or export this summary on this device.” Only the profile, direction, plan, readiness summary and recorded evidence shown above are included. No email, phone number or hidden behavioral data is added.`,
      reasoning: [
        "This preview uses only profile details supplied with this request.",
        "It is learning-support context, not formal accreditation, qualification, psychometric diagnosis, or an admission guarantee; nothing is sent or shared automatically.",
      ],
      fallbackReason,
    };
  }

  if (asksAboutReadinessFormula(request.message)) {
    const provided =
      typeof request.context.readiness === "number"
        ? `The readiness value supplied by your profile for ${direction}${grade} is ${request.context.readiness}/100.`
        : `No readiness value was supplied with this request for ${direction}${grade}, so I cannot state your current number.`;
    const skillNames =
      request.context.skills
        ?.slice(0, 3)
        .map((skill) => skill.name)
        .filter(Boolean) ?? [];
    const listedSkills = skillNames.length
      ? ` The profile also lists ${skillNames.join(", ")}.`
      : "";
    return {
      mode: "demo",
      message: `${greeting}${provided}${listedSkills} The calculation is round(Σ(skill weight × maturity) / Σ(weights) × 100). Each skill has a weight from 1–5; maturity anchors are interested = 0, learning = 0.15, completed learning = 0.35, verified assignment = 0.75, and verified project = 1. I am explaining the supplied readiness value, not recomputing it from this chat. It is a progress/planning indicator, not a measure of suitability for a subject, career, or admission.`,
      reasoning: [
        "The formula uses each skill’s weight and its maturity anchor, then rounds the weighted percentage.",
        "This request supplies no per-skill weights, so the response uses the profile readiness value rather than inferring missing data.",
      ],
      fallbackReason,
    };
  }

  const crossover = hasDesignAndTechnologyInterest(
    `${request.message} ${direction}`,
  );
  if (request.intent === "roadmap") {
    const readiness =
      typeof request.context.readiness === "number"
        ? ` Your profile's readiness indicator is ${request.context.readiness}/100; use it only as a planning signal, not a prediction.`
        : "";
    return {
      mode: "demo",
      message: `${greeting}try a one-week, reversible project experiment in ${direction}${grade}${readiness}${skillsSentence}\n1. Spend 20 minutes choosing one small problem and writing who it helps.\n2. In two short sessions, make a low-cost prototype${crossover ? "—a product/UX sketch and one tiny coded interaction to compare both sides" : " using one skill you already have"} and ask one person to try it.\n3. Spend 15 minutes noting what you enjoyed, what was difficult, and whether to repeat, change, or stop the experiment. This tests one project, not whether you fit a career; there is no commitment to keep this direction.`,
      reasoning: [
        "The profile direction and listed skills make the experiment relevant while keeping it small and reversible.",
        "A project reflection can guide the next learning choice; it is not a guaranteed pathway or career-fit judgment.",
      ],
      suggestion: {
        title: `One-week experiment in ${direction}`,
        before:
          "Treat a career direction as a permanent choice before trying it.",
        after:
          "Try one small prototype, get one person’s reaction, then decide whether to continue, change, or stop.",
      },
      fallbackReason,
    };
  }

  if (crossover) {
    return {
      mode: "demo",
      message: `${greeting}your interest in both technology and design${grade} is a good reason to try a crossover project, not to force a fixed label. In ${direction}, sketch a simple product/UX screen for one real need, then code one small interaction in it; ask one person to try it and compare which part you want to explore further.${skillsSentence} Treat this as a reversible experiment, not a test of career suitability.`,
      reasoning: [
        "A small project can let you compare product/UX problem framing with coding and iteration directly.",
        "Keep the choice open: one experiment does not determine a career direction.",
      ],
      suggestion: {
        title: "Compare a product/UX sketch with a coded interaction",
        before: "Assume design and technology require choosing one label now.",
        after:
          "Sketch one screen, code one interaction, get one reaction, and note which activity you want to try again.",
      },
      fallbackReason,
    };
  }

  return {
    mode: "demo",
    message: `${greeting}for ${direction}${grade}, try one small experiment that connects to your current skills: define who it helps, make the simplest useful version, and ask someone for feedback.${skillsSentence} Share a specific constraint or goal to make the next step more precise.`,
    reasoning: [
      "Turn the question into an action small enough to complete and reflect on.",
      "Use what you make to choose what to learn next; readiness is only a planning signal.",
    ],
    suggestion: {
      title: "Try one focused experiment",
      before: "Wait for a complete plan before starting.",
      after:
        "Write one question, build a small artifact in under an hour, and record one piece of feedback.",
    },
    fallbackReason,
  };
}

export async function orchestrate(request: AIRequest): Promise<AIResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch("/api/ai/orchestrate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    if (!response.ok) {
      return localDemo(
        request,
        `AI service returned HTTP ${response.status}; local deterministic guidance was used.`,
      );
    }
    const payload: unknown = await response.json();
    if (isAIResponse(payload)) return payload;
    return localDemo(
      request,
      "AI service returned an invalid response; local deterministic guidance was used.",
    );
  } catch {
    return localDemo(
      request,
      "AI service is unreachable; local deterministic guidance was used.",
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function getEngineMode(): Promise<"demo" | "live"> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
  try {
    const response = await fetch("/api/health", { signal: controller.signal });
    if (!response.ok) return "demo";
    const payload: unknown = await response.json();
    return isRecord(payload) && payload.ok === true && payload.mode === "live"
      ? "live"
      : "demo";
  } catch {
    return "demo";
  } finally {
    clearTimeout(timeout);
  }
}
