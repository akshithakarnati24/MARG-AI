import { describe, expect, it } from "vitest";
import { calculatePracticeStreak } from "../utils/activityMath";
import { calculateReadiness } from "../utils/readinessMath";
import { createInitialState } from "../data/ananyaDemoSeed";
import { margReducer } from "../context/MargContext";
import { missions, passingSampleArtifact } from "../data/missionsCatalog";

describe("review-driven trust regressions", () => {
  it("counts unique consecutive UTC days, not same-day mission submissions", () => {
    const now = new Date("2026-12-03T15:00:00.000Z");
    expect(
      calculatePracticeStreak(
        ["2026-12-03T10:00:00Z", "2026-12-03T11:00:00Z"],
        now,
      ),
    ).toBe(1);
    expect(
      calculatePracticeStreak(
        [
          "2026-12-01T10:00:00Z",
          "2026-12-02T10:00:00Z",
          "2026-12-03T10:00:00Z",
        ],
        now,
      ),
    ).toBe(3);
    expect(calculatePracticeStreak(["2026-12-02T10:00:00Z"], now)).toBe(1);
    expect(calculatePracticeStreak(["2026-11-20T10:00:00Z"], now)).toBe(0);
    expect(calculatePracticeStreak(["bad date"], now)).toBe(0);
  });

  it("does not award multiple streak days for multiple passing missions on one day", () => {
    let state = createInitialState(false);
    for (const mission of missions)
      state = margReducer(state, {
        type: "SUBMIT_MISSION",
        missionId: mission.id,
        artifact: passingSampleArtifact,
      });
    expect(state.streak).toBe(1);
  });

  it("never uses out-of-range skill weights in readiness", () => {
    const skill = createInitialState(false).skills[0];
    expect(
      calculateReadiness([
        { ...skill, weight: 100, status: "verified_project" },
      ]),
    ).toBe(0);
    expect(
      calculateReadiness([
        { ...skill, weight: 0.5, status: "verified_project" },
      ]),
    ).toBe(0);
    expect(
      calculateReadiness([{ ...skill, weight: 5, status: "verified_project" }]),
    ).toBe(100);
  });

  it("fits initial plan drafts to the chosen weekly time capacity", () => {
    const fresh = createInitialState(false);
    fresh.profile.weeklyHours = 2;
    const draft = margReducer(fresh, { type: "GENERATE_ROADMAP" })
      .agentActions[0];
    expect(
      draft.proposedPlan.reduce((sum, day) => sum + day.minutes, 0),
    ).toBeLessThanOrEqual(120);
    expect(draft.proposedPlan).toHaveLength(7);
  });

  it("uses practice patterns only when opted in and leaves both proposals pending", () => {
    const initial = createInitialState(true);
    initial.simulations = [
      {
        id: "low-score",
        scenarioId: "bridge-or-build",
        score: 20,
        choices: ["add-material"],
        reflection: "",
      },
    ];
    const optedOut = margReducer(initial, { type: "PROPOSE_ACTION" });
    expect(optedOut.agentActions[0].after).toContain(
      "Make a small first artifact",
    );
    expect(optedOut.agentActions[0].rationale).toContain(
      "Behavioral indicators are off",
    );
    const optedIn = margReducer(
      { ...initial, profile: { ...initial.profile, behavioralOptIn: true } },
      { type: "PROPOSE_ACTION" },
    );
    expect(optedIn.agentActions[0].after).toContain(
      "Revisit the last simulation",
    );
    expect(optedIn.agentActions[0].rationale).toContain("You opted in");
    expect(optedOut.plan).toEqual(initial.plan);
    expect(optedIn.plan).toEqual(initial.plan);
  });

  it("keeps the Before summary tied to the approved plan when replacing an unapproved draft", () => {
    const fresh = createInitialState(false);
    const draft = margReducer(fresh, { type: "GENERATE_ROADMAP" });
    const adapted = margReducer(draft, { type: "PROPOSE_ACTION" });
    expect(adapted.plan).toEqual([]);
    expect(adapted.agentActions[0].before).toBe("No first action");
    expect(adapted.agentActions[0].proposedPlan).toHaveLength(7);
    expect(adapted.agentActions[0].status).toBe("pending");
  });
});
