import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import type { Dispatch, ReactNode } from "react";
import type {
  AgentAction,
  MargAction,
  MargState,
  PlanDay,
  SkillStatus,
} from "../types/marg";
import { createInitialState } from "../data/ananyaDemoSeed";
import { missions } from "../data/missionsCatalog";
import { evaluateMission } from "../utils/rubricEvaluator";
import { calculateReadiness } from "../utils/readinessMath";
import { advanceDemo } from "../services/ai/demoSimulator";
import { loadState, saveState } from "../services/storage/localStorageAdapter";
import { statePracticeStreak } from "../utils/activityMath";

interface MargContextValue {
  state: MargState;
  dispatch: Dispatch<MargAction>;
  readiness: number;
  resetDemo: () => void;
}

const MargContext = createContext<MargContextValue | null>(null);
const rank: Record<SkillStatus, number> = {
  interested: 0,
  learning: 1,
  completed_learning: 2,
  verified_assignment: 3,
  verified_project: 4,
};

/** One pure transition function for all product state; safe to import in non-browser tests. */
export function margReducer(state: MargState, action: MargAction): MargState {
  switch (action.type) {
    case "RESET":
      return createInitialState(action.seeded ?? true);
    case "SET_PROFILE":
      return {
        ...state,
        profile: {
          ...action.profile,
          interests: [...action.profile.interests],
        },
        onboardingComplete: true,
      };
    case "CALIBRATE":
      return setMilestones(
        {
          ...state,
          traits: action.traits.map((trait) => ({ ...trait })),
          dnaCalibrated: true,
        },
        { explore: "complete", "choose-direction": "active" },
      );
    case "SET_DIRECTION":
      return setMilestones(
        {
          ...state,
          direction: action.direction.trim() || null,
        },
        { "choose-direction": "complete", "build-proof": "active" },
      );
    case "GENERATE_ROADMAP":
      return proposeRoadmap(state);
    case "TOGGLE_DAY": {
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= state.plan.length
      )
        return state;
      const plan = state.plan.map((day, index) =>
        index === action.index ? { ...day, done: !day.done } : day,
      );
      const next = { ...state, plan };
      return action.index === 0 && plan[0].done
        ? setMilestones(next, {
            "follow-plan": "complete",
            "review-options": "active",
          })
        : next;
    }
    case "SUBMIT_MISSION":
      return submitMission(state, action.missionId, action.artifact);
    case "PROPOSE_ACTION":
      return proposeAdaptation(state);
    case "APPROVE_ACTION":
      return approveAction(state, action.id);
    case "DISMISS_ACTION":
      return {
        ...state,
        agentActions: state.agentActions.map((item) =>
          item.id === action.id && item.status === "pending"
            ? { ...item, status: "dismissed" }
            : item,
        ),
      };
    case "ADD_MESSAGE":
      return {
        ...state,
        messages: [
          ...state.messages,
          {
            id: `message-${state.messages.length + 1}`,
            role: action.role,
            content: action.content,
          },
        ],
      };
    case "SIMULATION_RESULT":
      return {
        ...state,
        simulations: [
          ...state.simulations.filter((item) => item.id !== action.result.id),
          { ...action.result, choices: [...action.result.choices] },
        ],
      };
    case "DEMO_NEXT":
      return advanceDemo(state, margReducer);
    case "SET_ENGINE":
      return { ...state, engineMode: action.mode };
  }
}

export function MargProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(margReducer, undefined, () =>
    loadState(),
  );
  useEffect(() => {
    saveState(state);
  }, [state]);
  const value = useMemo<MargContextValue>(
    () => ({
      state,
      dispatch,
      readiness: calculateReadiness(state.skills),
      resetDemo: () => dispatch({ type: "RESET", seeded: true }),
    }),
    [state],
  );
  return <MargContext.Provider value={value}>{children}</MargContext.Provider>;
}

export function useMarg(): MargContextValue {
  const value = useContext(MargContext);
  if (!value) throw new Error("useMarg must be used inside MargProvider");
  return value;
}

function proposeRoadmap(state: MargState): MargState {
  const proposedPlan = buildPlan(
    state.direction ?? "open exploration",
    state.profile.weeklyHours,
  );
  const existing = [...state.agentActions]
    .reverse()
    .find(
      (item) =>
        item.id.startsWith("roadmap-draft-") && item.status === "pending",
    );
  const evidenceContext = state.evidence.length
    ? `${state.evidence.length} existing evidence item(s)`
    : "no submitted evidence yet";
  const action: AgentAction = {
    id: existing?.id ?? nextActionId(state, "roadmap-draft"),
    title: "Review a draft 7-day exploration plan",
    rationale: `This draft uses ${state.profile.weeklyHours} available weekly hour(s) and ${evidenceContext} to suggest small, reversible actions for “${state.direction ?? "open exploration"}”. It remains only a proposal until approved.`,
    before: planFirstAction(state.plan),
    after: planFirstAction(proposedPlan),
    status: "pending",
    proposedPlan,
  };
  // The pending proposal is reviewable; the approved plan remains untouched.
  return { ...state, agentActions: upsertAction(state.agentActions, action) };
}

function proposeAdaptation(state: MargState): MargState {
  const pending = [...state.agentActions]
    .reverse()
    .find((item) => item.status === "pending");
  const baseline =
    pending?.proposedPlan ??
    (state.plan.length
      ? state.plan
      : buildPlan(
          state.direction ?? "open exploration",
          state.profile.weeklyHours,
        ));
  const latestPractice = state.profile.behavioralOptIn
    ? state.simulations.at(-1)
    : undefined;
  const completedTasks = state.profile.behavioralOptIn
    ? state.plan.filter((day) => day.done).length
    : 0;
  const firstTask =
    latestPractice && latestPractice.score < 50
      ? "Revisit the last simulation, explain one trade-off, and retry"
      : `Make a small first artifact for ${state.direction ?? "your exploration"}`;
  const behavioralBasis = state.profile.behavioralOptIn
    ? ` You opted in to in-app indicators: ${completedTasks} completed plan action(s), ${state.simulations.length} practice result(s)${latestPractice ? `, latest scenario points ${latestPractice.score}/100` : ""}. These are activity cues, not aptitude scores.`
    : " Behavioral indicators are off; task-completion patterns and practice choices were not used to shape this suggestion.";
  const proposedPlan = baseline.map((day, index) =>
    index === 0
      ? { ...day, title: firstTask, minutes: Math.min(day.minutes, 35) }
      : day,
  );
  const action: AgentAction = {
    id: pending?.id ?? nextActionId(state, "adaptation"),
    title: "Adapt the first week around a hands-on test",
    rationale: `With ${state.evidence.length} evidence item(s) and “${state.direction ?? "open exploration"}” as the current focus, a small prototype and evidence note offer a reversible next test.${behavioralBasis}`,
    before: planFirstAction(state.plan),
    after: planFirstAction(proposedPlan),
    status: "pending",
    proposedPlan,
  };
  return { ...state, agentActions: upsertAction(state.agentActions, action) };
}

function approveAction(state: MargState, id: string): MargState {
  const action = state.agentActions.find(
    (item) => item.id === id && item.status === "pending",
  );
  if (!action) return state;
  const previous =
    state.plan.map((day) => `${day.title} (${day.minutes} min)`).join(" · ") ||
    "No approved plan";
  const plan = action.proposedPlan.map((day) => ({ ...day }));
  const after = plan
    .map((day) => `${day.title} (${day.minutes} min)`)
    .join(" · ");
  return setMilestones(
    {
      ...state,
      plan,
      agentActions: state.agentActions.map((item) =>
        item.id === id ? { ...item, status: "approved" } : item,
      ),
      adaptations: [
        ...state.adaptations,
        {
          id: `adaptation-${state.adaptations.length + 1}`,
          date: new Date().toISOString(),
          title: action.title,
          before: previous,
          after,
        },
      ],
    },
    { "follow-plan": "active" },
  );
}

function submitMission(
  state: MargState,
  missionId: string,
  artifact: string,
): MargState {
  const mission = missions.find((item) => item.id === missionId);
  if (!mission || !state.skills.some((skill) => skill.id === mission.skillId))
    return state;
  const evaluation = evaluateMission(mission, artifact);
  const status = evaluation.passed ? "passed" : "revision_requested";
  const submittedAt = new Date().toISOString();
  const submission = {
    missionId,
    artifact,
    status,
    evaluation,
    submittedAt,
  } as const;
  const existingProof = state.evidence.find(
    (item) => item.missionId === missionId && item.skillId === mission.skillId,
  );
  if (!evaluation.passed) {
    // A revision request never removes existing accepted evidence or changes skill maturity.
    return { ...state, submissions: [...state.submissions, { ...submission }] };
  }

  const promoted: SkillStatus = mission.project
    ? "verified_project"
    : "verified_assignment";
  const skills = state.skills.map((item) =>
    item.id === mission.skillId && rank[promoted] > rank[item.status]
      ? { ...item, status: promoted }
      : item,
  );
  const acceptedProof = {
    id:
      existingProof?.id ?? `${missionId}-evidence-${state.evidence.length + 1}`,
    missionId,
    skillId: mission.skillId,
    title: mission.title,
    artifact,
    submittedAt,
    evaluation,
  };
  const evidence = existingProof
    ? state.evidence.map((item) =>
        item.id === existingProof.id ? acceptedProof : item,
      )
    : [...state.evidence, acceptedProof];
  return setMilestones(
    {
      ...state,
      skills,
      evidence,
      submissions: [...state.submissions, { ...submission }],
      xp: existingProof ? state.xp : state.xp + mission.xp,
      streak: statePracticeStreak({
        submissions: [...state.submissions, { ...submission }],
        evidence,
      }),
    },
    { "build-proof": "complete", "follow-plan": "active" },
  );
}

function buildPlan(direction: string, weeklyHours: number): PlanDay[] {
  const focus = direction.toLowerCase().includes("design")
    ? "design"
    : "chosen direction";
  const draft: PlanDay[] = [
    {
      day: "Day 1",
      title: `Write one question about ${focus}`,
      minutes: 20,
      done: false,
    },
    {
      day: "Day 2",
      title: "Collect one safe, non-sensitive observation",
      minutes: 25,
      done: false,
    },
    {
      day: "Day 3",
      title: "Compare two possible approaches",
      minutes: 30,
      done: false,
    },
    {
      day: "Day 4",
      title: "Sketch or outline a small prototype",
      minutes: 35,
      done: false,
    },
    {
      day: "Day 5",
      title: "Ask for feedback from a trusted reviewer",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 6",
      title: "Record evidence and one limitation",
      minutes: 25,
      done: false,
    },
    {
      day: "Day 7",
      title: "Reflect and choose a next experiment",
      minutes: 20,
      done: false,
    },
  ];
  const capacity =
    Number.isFinite(weeklyHours) && weeklyHours > 0
      ? Math.floor(weeklyHours * 60)
      : 0;
  const proposedTotal = draft.reduce((sum, day) => sum + day.minutes, 0);
  if (proposedTotal <= capacity) return draft;
  let allocated = 0;
  return draft.map((day, index) => {
    const minutes =
      index === draft.length - 1
        ? Math.max(0, capacity - allocated)
        : Math.floor((day.minutes / proposedTotal) * capacity);
    allocated += minutes;
    return { ...day, minutes };
  });
}

function setMilestones(
  state: MargState,
  updates: Partial<Record<string, "complete" | "active" | "upcoming">>,
): MargState {
  return {
    ...state,
    milestones: state.milestones.map((milestone) =>
      updates[milestone.id]
        ? { ...milestone, status: updates[milestone.id]! }
        : milestone,
    ),
  };
}

function planFirstAction(plan: PlanDay[]): string {
  return plan[0]
    ? `${plan[0].title} (${plan[0].minutes} min)`
    : "No first action";
}
function upsertAction(
  actions: AgentAction[],
  action: AgentAction,
): AgentAction[] {
  const index = actions.findIndex((item) => item.id === action.id);
  if (index < 0) return [...actions, action];
  return actions.map((item, position) => (position === index ? action : item));
}
function nextActionId(state: MargState, prefix: string): string {
  let n = state.agentActions.length + 1;
  while (state.agentActions.some((item) => item.id === `${prefix}-${n}`))
    n += 1;
  return `${prefix}-${n}`;
}
