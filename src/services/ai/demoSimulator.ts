import type { MargAction, MargState, PlanDay } from "../../types/marg";
import { passingSampleArtifact, missions } from "../../data/missionsCatalog";
import { evaluateMission } from "../../utils/rubricEvaluator";

export interface DemoStepLabel {
  title: string;
  path: string;
  description: string;
}
export type DemoReducer = (state: MargState, action: MargAction) => MargState;

export const demoSteps: DemoStepLabel[] = [
  {
    title: "Complete Ananya’s profile",
    path: "/onboarding",
    description:
      "Confirm broad interests, study time, and optional-indicator consent.",
  },
  {
    title: "Calibrate the skill map",
    path: "/dna",
    description:
      "Add transparent self-reflection traits with uncertainty ranges.",
  },
  {
    title: "Try an engineering decision",
    path: "/simulator",
    description: "Choose an evidence-led response to a model-bridge wobble.",
  },
  {
    title: "Compare a second scenario",
    path: "/simulator",
    description:
      "Work through a school-energy decision with uncertainty and stakeholder feedback.",
  },
  {
    title: "Choose a tentative direction",
    path: "/explorer",
    description: "Set an exploratory direction that can be revisited.",
  },
  {
    title: "Draft a seven-day plan",
    path: "/roadmap",
    description:
      "Create a plan proposal; the approved plan remains unchanged until approval.",
  },
  {
    title: "Submit a sample mission",
    path: "/missions",
    description:
      "Evaluate a detailed fictional artifact and link successful evidence to its skill.",
  },
  {
    title: "Review proof in the skill graph",
    path: "/skills",
    description:
      "Surface the mission’s linked evidence without asserting a psychometric result.",
  },
  {
    title: "Propose an adaptation",
    path: "/agent",
    description: "Prepare a reviewable before/after plan change.",
  },
  {
    title: "Approve & Apply the proposal",
    path: "/roadmap",
    description:
      "This step is the explicit approval; apply the chosen plan only when the UI presents and the student selects Approve & Apply.",
  },
  {
    title: "Prepare a parent-review preview",
    path: "/agent",
    description:
      "Record review metadata only; no automatic copy, export, or sharing occurs.",
  },
  {
    title: "Mark a first action complete",
    path: "/roadmap",
    description: "Record one small plan action as completed.",
  },
  {
    title: "Review the journey",
    path: "/dashboard",
    description:
      "Summarize the evidence-led next step without implying a guaranteed outcome.",
  },
];

const sampleMission = missions[0];

/** Advances exactly one action-bearing demo step; the thirteenth call ends at step 13. */
export function advanceDemo(
  state: MargState,
  reducer: DemoReducer = fallbackTransition,
): MargState {
  if (state.demoStep >= demoSteps.length) return state;
  const action = actionAt(state.demoStep, state);
  const changed = reducer(state, action);
  const demoStep = state.demoStep + 1;
  return { ...changed, demoStep, demoActive: demoStep < demoSteps.length };
}

function actionAt(index: number, state: MargState): MargAction {
  switch (index) {
    case 0:
      return {
        type: "SET_PROFILE",
        profile: {
          ...state.profile,
          name: "Ananya",
          grade: "10",
          weeklyHours: 5,
          interests: ["making things", "people and communities", "science"],
          behavioralOptIn: false,
        },
      };
    case 1:
      return {
        type: "CALIBRATE",
        traits: [
          {
            id: "curiosity",
            name: "Curiosity",
            value: 68,
            low: 50,
            high: 82,
            color: "#3B82F6",
          },
          {
            id: "making",
            name: "Making by testing",
            value: 72,
            low: 54,
            high: 86,
            color: "#8B5CF6",
          },
          {
            id: "reflection",
            name: "Reflective practice",
            value: 61,
            low: 43,
            high: 77,
            color: "#34D399",
          },
        ],
      };
    case 2:
      return {
        type: "SIMULATION_RESULT",
        result: {
          id: "demo-bridge-choice",
          scenarioId: "bridge-or-build",
          score: 100,
          choices: ["inspect-joints", "controlled-load"],
          reflection:
            "An evidence-first inspection and controlled test made the next step safer and more informative.",
        },
      };
    case 3:
      return {
        type: "SIMULATION_RESULT",
        result: {
          id: "demo-energy-choice",
          scenarioId: "school-energy-choice",
          score: 100,
          choices: ["check-method", "pilot"],
          reflection:
            "The team checked how readings were collected and proposed a reversible pilot that included comfort feedback.",
        },
      };
    case 4:
      return {
        type: "SET_DIRECTION",
        direction: "Human-Centered Product Design",
      };
    case 5:
      return { type: "GENERATE_ROADMAP" };
    case 6:
      return {
        type: "SUBMIT_MISSION",
        missionId: sampleMission.id,
        artifact: passingSampleArtifact,
      };
    case 7:
      return {
        type: "ADD_MESSAGE",
        role: "assistant",
        content:
          "Graph proof reviewed: the water-reminder mission is linked to Problem Framing evidence. The evaluation is a deterministic demo cue, not an expert or admissions judgment.",
      };
    case 8:
      return { type: "PROPOSE_ACTION" };
    case 9: {
      const pending = [...state.agentActions]
        .reverse()
        .find((item) => item.status === "pending");
      return pending
        ? { type: "APPROVE_ACTION", id: pending.id }
        : {
            type: "ADD_MESSAGE",
            role: "assistant",
            content:
              "The roadmap proposal was already approved, dismissed, or closed. This step made no new plan change.",
          };
    }
    case 10:
      return {
        type: "ADD_MESSAGE",
        role: "assistant",
        content:
          "Parent-review preview metadata: a review can be discussed with a trusted adult. Nothing has been copied, exported, or shared; student consent must be obtained in the interface before any sharing action.",
      };
    case 11:
      return { type: "TOGGLE_DAY", index: 0 };
    default:
      return {
        type: "ADD_MESSAGE",
        role: "assistant",
        content:
          "Journey review: keep testing the tentative direction with small projects, discuss subject eligibility with a trusted adult, and confirm current rules on official institution sites.",
      };
  }
}

/** Small standalone reducer used when the simulator is exercised without MargContext. */
function fallbackTransition(state: MargState, action: MargAction): MargState {
  switch (action.type) {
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
      return {
        ...state,
        traits: action.traits.map((trait) => ({ ...trait })),
        dnaCalibrated: true,
      };
    case "SIMULATION_RESULT":
      return {
        ...state,
        simulations: [
          ...state.simulations.filter((item) => item.id !== action.result.id),
          action.result,
        ],
      };
    case "SET_DIRECTION":
      return { ...state, direction: action.direction };
    case "GENERATE_ROADMAP":
      return {
        ...state,
        agentActions: [
          ...state.agentActions,
          {
            id: "demo-roadmap",
            title: "Review a draft 7-day exploration plan",
            rationale:
              "A draft only; approval is required before it becomes the active plan.",
            before: state.plan.length
              ? "Existing plan retained"
              : "No approved plan",
            after: "Seven small exploratory actions",
            status: "pending",
            proposedPlan: defaultPlan(),
          },
        ],
      };
    case "SUBMIT_MISSION": {
      const mission = missions.find((item) => item.id === action.missionId);
      if (
        !mission ||
        !state.skills.some((skill) => skill.id === mission.skillId)
      )
        return state;
      const submittedAt = new Date().toISOString();
      const evaluation = evaluateMission(mission, action.artifact);
      const status: "passed" | "revision_requested" = evaluation.passed
        ? "passed"
        : "revision_requested";
      const existing = state.evidence.find(
        (item) =>
          item.missionId === mission.id && item.skillId === mission.skillId,
      );
      const submission = {
        missionId: mission.id,
        artifact: action.artifact,
        status,
        evaluation,
        submittedAt,
      };
      if (!evaluation.passed)
        return { ...state, submissions: [...state.submissions, submission] };
      const skills = state.skills.map((skill) =>
        skill.id === mission.skillId && skill.status !== "verified_project"
          ? {
              ...skill,
              status: mission.project
                ? ("verified_project" as const)
                : ("verified_assignment" as const),
            }
          : skill,
      );
      const evidenceItem = {
        id: existing?.id ?? `${mission.id}-demo-evidence`,
        missionId: mission.id,
        skillId: mission.skillId,
        title: mission.title,
        artifact: action.artifact,
        submittedAt,
        evaluation,
      };
      return {
        ...state,
        skills,
        submissions: [...state.submissions, submission],
        evidence: existing
          ? state.evidence.map((item) =>
              item.id === existing.id ? evidenceItem : item,
            )
          : [...state.evidence, evidenceItem],
        xp: existing ? state.xp : state.xp + mission.xp,
      };
    }
    case "ADD_MESSAGE":
      return {
        ...state,
        messages: [
          ...state.messages,
          {
            id: `demo-message-${state.messages.length + 1}`,
            role: action.role,
            content: action.content,
          },
        ],
      };
    case "PROPOSE_ACTION": {
      const pending = [...state.agentActions]
        .reverse()
        .find((item) => item.status === "pending");
      if (!pending) return state;
      return {
        ...state,
        agentActions: state.agentActions.map((item) =>
          item.id === pending.id
            ? {
                ...item,
                title: "Adapt the first week around a hands-on test",
                rationale: "A small prototype provides reviewable evidence.",
                after: "Prioritize a reversible project and reflection",
              }
            : item,
        ),
      };
    }
    case "APPROVE_ACTION": {
      const pending = state.agentActions.find(
        (item) => item.id === action.id && item.status === "pending",
      );
      return pending
        ? {
            ...state,
            plan: pending.proposedPlan.map((day) => ({ ...day })),
            agentActions: state.agentActions.map((item) =>
              item.id === action.id ? { ...item, status: "approved" } : item,
            ),
          }
        : state;
    }
    case "TOGGLE_DAY":
      return {
        ...state,
        plan: state.plan.map((day, i) =>
          i === action.index ? { ...day, done: !day.done } : day,
        ),
      };
    default:
      return state;
  }
}

function defaultPlan(): PlanDay[] {
  return [
    {
      day: "Day 1",
      title: "Write one question about the chosen direction",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 2",
      title: "Collect one safe observation",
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
      title: "Sketch a small prototype",
      minutes: 35,
      done: false,
    },
    {
      day: "Day 5",
      title: "Ask for trusted feedback",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 6",
      title: "Record evidence and a limitation",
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
}
