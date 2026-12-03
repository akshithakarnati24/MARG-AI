import type { MargState } from "../types/marg";

const DAY_MS = 86_400_000;

/** Consecutive practice days, using UTC dates consistently across devices. */
export function calculatePracticeStreak(
  timestamps: string[],
  now: Date = new Date(),
): number {
  const days = new Set(
    timestamps
      .map((value) => {
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime())
          ? ""
          : parsed.toISOString().slice(0, 10);
      })
      .filter(Boolean),
  );
  const today = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const yesterday = new Date(today.getTime() - DAY_MS);
  let cursor = days.has(today.toISOString().slice(0, 10)) ? today : yesterday;
  let streak = 0;
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}

export function statePracticeStreak(
  state: Pick<MargState, "submissions" | "evidence">,
  now = new Date(),
): number {
  return calculatePracticeStreak(
    [
      ...state.submissions
        .filter((submission) => submission.status === "passed")
        .map((submission) => submission.submittedAt),
      ...state.evidence
        .filter((evidence) => evidence.evaluation.passed)
        .map((evidence) => evidence.submittedAt),
    ],
    now,
  );
}
