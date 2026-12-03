import type {
  Adaptation,
  AgentAction,
  AgentMessage,
  DimensionScore,
  Evaluation,
  Evidence,
  MargState,
  Milestone,
  PlanDay,
  Profile,
  SimulationResult,
  SkillNode,
  SkillStatus,
  Submission,
  Trait,
} from "../../types/marg";
import { createInitialState } from "../../data/ananyaDemoSeed";
import { statePracticeStreak } from "../../utils/activityMath";

export const STORAGE_KEY = "margai-state-v1";
let recoveryNotice: string | null = null;
export function getStorageRecoveryNotice(): string | null {
  return recoveryNotice;
}

/** Missing data opens the labeled demo. Corrupt existing data opens a clean workspace with notice. */
export function loadState(): MargState {
  const storage = getStorage();
  if (!storage) return createInitialState(true);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return createInitialState(true);
    const value: unknown = JSON.parse(raw);
    if (isMargState(value))
      return { ...value, streak: statePracticeStreak(value) };
  } catch {
    /* A malformed or inaccessible stored value must not crash the app. */
  }
  const fresh = createInitialState(false);
  recoveryNotice =
    "Your saved workspace could not be read safely. We opened a clean workspace, without adding fictional demo evidence. Please re-enter your profile, or launch the seeded demo from Home.";
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    /* Storage may be disabled. */
  }
  return fresh;
}

/** Writes only complete validated state. Quota/privacy failures remain non-fatal. */
export function saveState(state: MargState): void {
  const storage = getStorage();
  if (!storage || !isMargState(state)) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Persistence is best-effort. */
  }
}

function getStorage(): Storage | null {
  try {
    return typeof globalThis.localStorage === "undefined"
      ? null
      : globalThis.localStorage;
  } catch {
    return null;
  }
}
function isMargState(value: unknown): value is MargState {
  if (!record(value)) return false;
  return (
    value.version === 1 &&
    isProfile(value.profile) &&
    arrayOf(value.traits, isTrait) &&
    arrayOf(value.skills, isSkill) &&
    arrayOf(value.evidence, isEvidence) &&
    arrayOf(value.submissions, isSubmission) &&
    (value.direction === null || string(value.direction)) &&
    arrayOf(value.plan, isPlanDay) &&
    arrayOf(value.milestones, isMilestone) &&
    arrayOf(value.agentActions, isAgentAction) &&
    arrayOf(value.adaptations, isAdaptation) &&
    arrayOf(value.messages, isMessage) &&
    arrayOf(value.simulations, isSimulation) &&
    integer(value.demoStep) &&
    value.demoStep >= 0 &&
    value.demoStep <= 13 &&
    boolean(value.demoActive) &&
    nonnegative(value.xp) &&
    nonnegative(value.streak) &&
    boolean(value.dnaCalibrated) &&
    boolean(value.onboardingComplete) &&
    (value.engineMode === "demo" || value.engineMode === "live")
  );
}
function isProfile(value: unknown): value is Profile {
  return (
    record(value) &&
    string(value.name) &&
    value.name.length <= 100 &&
    string(value.grade) &&
    nonnegative(value.weeklyHours) &&
    value.weeklyHours <= 168 &&
    arrayOf(value.interests, string) &&
    boolean(value.behavioralOptIn)
  );
}
function isTrait(value: unknown): value is Trait {
  return (
    record(value) &&
    string(value.id) &&
    string(value.name) &&
    bounded(value.value, 0, 100) &&
    bounded(value.low, 0, 100) &&
    bounded(value.high, 0, 100) &&
    value.low <= value.value &&
    value.value <= value.high &&
    string(value.color)
  );
}
function isSkill(value: unknown): value is SkillNode {
  return (
    record(value) &&
    string(value.id) &&
    string(value.name) &&
    string(value.category) &&
    bounded(value.weight, 1, 5) &&
    isSkillStatus(value.status) &&
    finite(value.x) &&
    finite(value.y) &&
    arrayOf(value.prerequisites, string)
  );
}
function isEvaluation(value: unknown): value is Evaluation {
  return (
    record(value) &&
    bounded(value.total, 0, 100) &&
    boolean(value.passed) &&
    arrayOf(value.dimensions, isDimension) &&
    value.dimensions.length === 4 &&
    string(value.disclosure)
  );
}
function isDimension(value: unknown): value is DimensionScore {
  return (
    record(value) &&
    string(value.id) &&
    string(value.name) &&
    bounded(value.score, 0, 100) &&
    bounded(value.max, 0, 100) &&
    value.max >= value.score &&
    string(value.feedback)
  );
}
function isEvidence(value: unknown): value is Evidence {
  return (
    record(value) &&
    string(value.id) &&
    string(value.missionId) &&
    string(value.skillId) &&
    string(value.title) &&
    string(value.artifact) &&
    string(value.submittedAt) &&
    isEvaluation(value.evaluation)
  );
}
function isSubmission(value: unknown): value is Submission {
  return (
    record(value) &&
    string(value.missionId) &&
    string(value.artifact) &&
    (value.status === "passed" || value.status === "revision_requested") &&
    isEvaluation(value.evaluation) &&
    string(value.submittedAt)
  );
}
function isPlanDay(value: unknown): value is PlanDay {
  return (
    record(value) &&
    string(value.day) &&
    string(value.title) &&
    nonnegative(value.minutes) &&
    boolean(value.done)
  );
}
function isMilestone(value: unknown): value is Milestone {
  return (
    record(value) &&
    string(value.id) &&
    string(value.title) &&
    string(value.description) &&
    (value.status === "complete" ||
      value.status === "active" ||
      value.status === "upcoming") &&
    string(value.period)
  );
}
function isAgentAction(value: unknown): value is AgentAction {
  return (
    record(value) &&
    string(value.id) &&
    string(value.title) &&
    string(value.rationale) &&
    string(value.before) &&
    string(value.after) &&
    (value.status === "pending" ||
      value.status === "approved" ||
      value.status === "dismissed") &&
    arrayOf(value.proposedPlan, isPlanDay)
  );
}
function isAdaptation(value: unknown): value is Adaptation {
  return (
    record(value) &&
    string(value.id) &&
    string(value.date) &&
    string(value.title) &&
    string(value.before) &&
    string(value.after)
  );
}
function isMessage(value: unknown): value is AgentMessage {
  return (
    record(value) &&
    string(value.id) &&
    (value.role === "user" || value.role === "assistant") &&
    string(value.content)
  );
}
function isSimulation(value: unknown): value is SimulationResult {
  return (
    record(value) &&
    string(value.id) &&
    string(value.scenarioId) &&
    bounded(value.score, 0, 100) &&
    arrayOf(value.choices, string) &&
    string(value.reflection)
  );
}
function isSkillStatus(value: unknown): value is SkillStatus {
  return (
    value === "interested" ||
    value === "learning" ||
    value === "completed_learning" ||
    value === "verified_assignment" ||
    value === "verified_project"
  );
}
function arrayOf<T>(
  value: unknown,
  guard: (item: unknown) => item is T,
): value is T[] {
  return Array.isArray(value) && value.every(guard);
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function string(value: unknown): value is string {
  return typeof value === "string";
}
function boolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}
function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
function nonnegative(value: unknown): value is number {
  return finite(value) && value >= 0;
}
function bounded(value: unknown, low: number, high: number): value is number {
  return finite(value) && value >= low && value <= high;
}
function integer(value: unknown): value is number {
  return Number.isInteger(value);
}
