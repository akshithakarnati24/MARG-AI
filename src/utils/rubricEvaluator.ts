import type { DimensionScore, Evaluation, Mission } from "../types/marg";

export const PASS_THRESHOLD = 70;
export const RUBRIC_WEIGHTS = Object.freeze([
  { id: "problem-framing", name: "Problem Framing", weight: 25 },
  { id: "reasoning", name: "Logical & Trade-off Reasoning", weight: 35 },
  { id: "execution", name: "Practical Execution", weight: 25 },
  { id: "reflection", name: "Reflection", weight: 15 },
] as const);

const SIGNALS: Record<
  (typeof RUBRIC_WEIGHTS)[number]["id"],
  readonly (readonly RegExp[])[]
> = {
  "problem-framing": [
    [/\b(problem|challenge|need|issue|gap|friction)\b/i],
    [
      /\b(student|learner|user|community|customer|teacher|farmer|patient|audience)\b/i,
    ],
    [
      /\b(observed|interviewed|surveyed|measured|noticed|data|evidence|example)\b/i,
    ],
    [
      /\b(constraint|limited|budget|time|access|safety|because|goal|aim|target)\b/i,
    ],
  ],
  reasoning: [
    [
      /\b(option|alternative|approach|方案|could|instead|compared|compare|versus|vs\.?|choice)\b/i,
    ],
    [
      /\b(trade[- ]?off|however|although|whereas|while|cost|benefit|risk|downside|limitation)\b/i,
    ],
    [
      /\b(because|therefore|so that|as a result|based on|criterion|criteria|reason|evidence)\b/i,
    ],
    [/\b(selected|chose|recommend|prioriti[sz]ed|decided|prefer)\b/i],
  ],
  execution: [
    [
      /\b(prototype|built|made|created|designed|sketched|implemented|materials|steps|workflow)\b/i,
    ],
    [/\b(test|tested|trial|pilot|measure|measured|check|record|sample)\b/i],
    [
      /\b(result|finding|found|observed|data|number|\d+(?:\.\d+)?\s*(?:%|minutes?|hours?|days?|rupees?|₹|people|users|litres?|liters?))\b/i,
    ],
    [
      /\b(iterat|changed|revised|improved|adjusted|next version|feedback)\w*\b/i,
    ],
  ],
  reflection: [
    [/\b(learned|learnt|realized|realised|understood|surprised|insight)\b/i],
    [
      /\b(limit|uncertain|uncertainty|could not|did not|weakness|caveat|not enough)\b/i,
    ],
    [
      /\b(next|future|improve|would change|follow[- ]?up|repeat|further|additional)\b/i,
    ],
  ],
};

/**
 * Scores the submitted content with reproducible text cues. This is a revision
 * aid, not expert assessment: it rewards the presence of concrete reasoning,
 * evidence, action and reflection signals rather than word count.
 */
export function evaluateMission(
  mission: Mission,
  artifact: string,
): Evaluation {
  const text = typeof artifact === "string" ? artifact.trim() : "";
  const dimensions: DimensionScore[] = RUBRIC_WEIGHTS.map(
    ({ id, name, weight }) => {
      const signalGroups = SIGNALS[id];
      const hits = signalGroups.map((group) =>
        group.some((pattern) => pattern.test(text)),
      );
      const coverage = hits.filter(Boolean).length / signalGroups.length;
      const score =
        text.length === 0
          ? 0
          : Math.min(weight, Math.round(weight * (0.12 + 0.88 * coverage)));
      return {
        id,
        name,
        score,
        max: weight,
        feedback: feedbackFor(id, coverage, mission.title),
      };
    },
  );
  const total = dimensions.reduce((sum, dimension) => sum + dimension.score, 0);
  return {
    total,
    passed: total >= PASS_THRESHOLD,
    dimensions,
    disclosure:
      "Deterministic demo heuristic: this score reflects textual evidence cues, not expert grading, accreditation, admissions likelihood, or a guarantee. Use it as a revision aid.",
  };
}

function feedbackFor(
  dimension: (typeof RUBRIC_WEIGHTS)[number]["id"],
  coverage: number,
  missionTitle: string,
): string {
  const suggestions: Record<typeof dimension, [string, string]> = {
    "problem-framing": [
      `For “${missionTitle}”, identify the affected person, a specific observed need, and a constraint or measurable goal.`,
      "The framing includes several useful cues; make the user, observation, and constraint explicit so another reader can verify the problem.",
    ],
    reasoning: [
      "Compare at least two options, name a trade-off, and explain why your evidence supports the choice.",
      "Your reasoning has a foundation; make the comparison and the reason for your final choice more explicit.",
    ],
    execution: [
      "Describe what you made or did, how you tested it, and one observable result or iteration.",
      "The execution is partly concrete; add a test method, a result, and what changed after feedback.",
    ],
    reflection: [
      "State what you learned, one limitation or uncertainty, and a specific next step.",
      "Your reflection has useful signals; distinguish what is known from what remains uncertain and name a next step.",
    ],
  };
  return coverage >= 0.75
    ? suggestions[dimension][1]
    : suggestions[dimension][0];
}
