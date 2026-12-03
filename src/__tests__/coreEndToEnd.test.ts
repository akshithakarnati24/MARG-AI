import { afterEach, describe, expect, it, vi } from "vitest";
import type { SkillNode } from "../types/marg";
import { createInitialState } from "../data/ananyaDemoSeed";
import { missions, passingSampleArtifact } from "../data/missionsCatalog";
import {
  loadState,
  saveState,
  STORAGE_KEY,
} from "../services/storage/localStorageAdapter";
import {
  calculateReadiness,
  MATURITY,
  readinessBreakdown,
} from "../utils/readinessMath";
import {
  evaluateMission,
  PASS_THRESHOLD,
  RUBRIC_WEIGHTS,
} from "../utils/rubricEvaluator";
import { demoSteps } from "../services/ai/demoSimulator";
import { margReducer } from "../context/MargContext";

const skill = (
  id: string,
  weight: number,
  status: SkillNode["status"],
): SkillNode => ({
  id,
  name: id,
  category: "test",
  weight,
  status,
  x: 0,
  y: 0,
  prerequisites: [],
});

afterEach(() => vi.unstubAllGlobals());

describe("readiness engine", () => {
  it("uses the required maturity anchors and weighted formula", () => {
    const skills = [
      skill("project", 1, "verified_project"),
      skill("learning", 3, "learning"),
    ];
    expect(MATURITY).toEqual({
      interested: 0,
      learning: 0.15,
      completed_learning: 0.35,
      verified_assignment: 0.75,
      verified_project: 1,
    });
    expect(calculateReadiness(skills)).toBe(36); // round(((1×1)+(3×0.15))/(1+3)×100)
    const rows = readinessBreakdown(skills);
    expect(rows[0].weightedMaturity).toBe(1);
    expect(rows[1].weightedMaturity).toBeCloseTo(0.45);
    expect(rows.reduce((sum, row) => sum + row.readinessPoints, 0)).toBeCloseTo(
      36.25,
    );
    expect(calculateReadiness([])).toBe(0);
  });

  it("returns zero for all-interested skills and the exact verified-project endpoint", () => {
    expect(
      calculateReadiness([
        skill("a", 2, "interested"),
        skill("b", 5, "interested"),
      ]),
    ).toBe(0);
    expect(calculateReadiness([skill("a", 1, "verified_project")])).toBe(100);
  });
});

describe("rubric and evidence transitions", () => {
  const mission = missions[0];

  it("uses exact 25/35/25/15 rubric and passes rich evidence but revises weak evidence", () => {
    const pass = evaluateMission(mission, passingSampleArtifact);
    const weak = evaluateMission(mission, "I made a poster. It looks good.");
    expect(RUBRIC_WEIGHTS.map((dimension) => dimension.weight)).toEqual([
      25, 35, 25, 15,
    ]);
    expect(pass.dimensions.map((dimension) => dimension.max)).toEqual([
      25, 35, 25, 15,
    ]);
    expect(pass.total).toBeGreaterThanOrEqual(PASS_THRESHOLD);
    expect(pass.passed).toBe(true);
    expect(weak.total).toBeLessThan(PASS_THRESHOLD);
    expect(weak.passed).toBe(false);
    expect(weak.dimensions).toHaveLength(4);
    expect(
      weak.dimensions.every((dimension) => dimension.feedback.length > 10),
    ).toBe(true);
    expect(pass.disclosure).toMatch(/deterministic demo heuristic/i);
    expect(pass.disclosure).toMatch(/not expert grading/i);
  });

  it("requests revision without changing skill readiness, then promotes on a passing submission", () => {
    const initial = createInitialState(true);
    const baseline = calculateReadiness(initial.skills);
    const weak = margReducer(initial, {
      type: "SUBMIT_MISSION",
      missionId: mission.id,
      artifact: "I made a poster.",
    });
    expect(weak.submissions.at(-1)?.status).toBe("revision_requested");
    expect(weak.skills).toEqual(initial.skills);
    expect(calculateReadiness(weak.skills)).toBe(baseline);
    expect(weak.evidence).toHaveLength(initial.evidence.length);

    const passed = margReducer(weak, {
      type: "SUBMIT_MISSION",
      missionId: mission.id,
      artifact: passingSampleArtifact,
    });
    expect(passed.submissions.at(-1)?.status).toBe("passed");
    expect(passed.evidence).toHaveLength(initial.evidence.length + 1);
    expect(
      passed.skills.find((item) => item.id === mission.skillId)?.status,
    ).toBe("verified_project");
    expect(calculateReadiness(passed.skills)).toBeGreaterThan(baseline);

    const alreadyVerifiedProject = {
      ...passed,
      skills: passed.skills.map((item) =>
        item.id === mission.skillId
          ? { ...item, status: "verified_project" as const }
          : item,
      ),
    };
    const repeated = margReducer(alreadyVerifiedProject, {
      type: "SUBMIT_MISSION",
      missionId: mission.id,
      artifact: passingSampleArtifact,
    });
    expect(
      repeated.skills.find((item) => item.id === mission.skillId)?.status,
    ).toBe("verified_project");
    expect(
      repeated.evidence.filter((item) => item.missionId === mission.id),
    ).toHaveLength(1);
    const revisedPass = margReducer(repeated, {
      type: "SUBMIT_MISSION",
      missionId: mission.id,
      artifact: `${passingSampleArtifact}\n\nFollow-up: I would also document the date and repeat observations.`,
    });
    expect(
      revisedPass.evidence.find((item) => item.missionId === mission.id)
        ?.artifact,
    ).toContain("Follow-up");
    expect(revisedPass.xp).toBe(repeated.xp);
    expect(revisedPass.streak).toBe(repeated.streak);
  });
});

describe("roadmap approval gate", () => {
  it("keeps the plan unchanged while pending and applies only on approval; dismissal is inert", () => {
    let state = createInitialState(false);
    state = margReducer(state, { type: "SET_DIRECTION", direction: "Design" });
    state = margReducer(state, { type: "GENERATE_ROADMAP" });
    expect(state.plan).toEqual([]);
    const draft = state.agentActions.at(-1)!;
    expect(draft.status).toBe("pending");
    expect(draft.proposedPlan).toHaveLength(7);

    const dismissed = margReducer(state, {
      type: "DISMISS_ACTION",
      id: draft.id,
    });
    expect(dismissed.plan).toEqual([]);
    expect(dismissed.agentActions.at(-1)?.status).toBe("dismissed");

    state = margReducer(dismissed, { type: "GENERATE_ROADMAP" });
    const pending = state.agentActions.at(-1)!;
    state = margReducer(state, { type: "PROPOSE_ACTION" });
    expect(state.plan).toEqual([]);
    state = margReducer(state, { type: "APPROVE_ACTION", id: pending.id });
    expect(state.plan).toHaveLength(7);
    expect(
      state.agentActions.find((item) => item.id === pending.id)?.status,
    ).toBe("approved");
    expect(state.adaptations).toHaveLength(1);
    expect(margReducer(state, { type: "APPROVE_ACTION", id: pending.id })).toBe(
      state,
    );
  });
});

describe("persistence adapter", () => {
  function fakeStorage(initial: Record<string, string> = {}) {
    const values = new Map(Object.entries(initial));
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
      clear: () => values.clear(),
      key: (index: number) => [...values.keys()][index] ?? null,
      get length() {
        return values.size;
      },
    } as Storage;
  }

  it("recovers from corrupt JSON and malformed nested values", () => {
    const corrupt = fakeStorage({ [STORAGE_KEY]: "{not-json" });
    vi.stubGlobal("localStorage", corrupt);
    const recovered = loadState();
    expect(recovered.profile.name).toBe("");
    expect(recovered.demoActive).toBe(false);
    expect(recovered.evidence).toEqual([]);
    expect(recovered.demoStep).toBe(0);
    expect(corrupt.getItem(STORAGE_KEY)).not.toBeNull();

    corrupt.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...createInitialState(true),
        skills: [{ id: "unsafe" }],
      }),
    );
    expect(loadState().profile.name).toBe("");
    expect(loadState().evidence).toEqual([]);
    expect(corrupt.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it("round-trips a complete state", () => {
    const storage = fakeStorage();
    vi.stubGlobal("localStorage", storage);
    const state = createInitialState(true);
    saveState(state);
    expect(loadState()).toEqual(state);
  });
});

describe("13-step Ananya journey", () => {
  it("executes each step once, with real state changes, and is idempotent after completion", () => {
    const mission = missions[0];
    expect(demoSteps).toHaveLength(13);
    expect(
      demoSteps.every(
        (step) => step.title && step.path.startsWith("/") && step.description,
      ),
    ).toBe(true);
    let state = createInitialState(true);
    for (let index = 0; index < 13; index += 1) {
      const before = state;
      state = margReducer(state, { type: "DEMO_NEXT" });
      expect(state.demoStep).toBe(index + 1);
      expect(state).not.toBe(before);
    }
    expect(state.demoStep).toBe(13);
    expect(state.demoActive).toBe(false);
    expect(state.onboardingComplete).toBe(true);
    expect(state.dnaCalibrated).toBe(true);
    expect(state.simulations).toHaveLength(2);
    expect(state.direction).toBe("Human-Centered Product Design");
    expect(state.plan).toHaveLength(7);
    expect(state.plan[0].done).toBe(true);
    expect(
      state.submissions.some(
        (item) => item.missionId === mission.id && item.status === "passed",
      ),
    ).toBe(true);
    expect(state.evidence.some((item) => item.missionId === mission.id)).toBe(
      true,
    );
    expect(state.agentActions.some((item) => item.status === "approved")).toBe(
      true,
    );
    expect(
      state.messages.some((item) =>
        item.content.includes("Parent-review preview metadata"),
      ),
    ).toBe(true);
    expect(
      state.messages.some((item) =>
        item.content.includes("copied, exported, or shared"),
      ),
    ).toBe(true);
    expect(margReducer(state, { type: "DEMO_NEXT" })).toBe(state);
  });
});
