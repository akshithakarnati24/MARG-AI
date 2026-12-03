import type { MargState, SkillNode, Trait } from "../types/marg";

const initialSkills: SkillNode[] = [
  {
    id: "problem-framing",
    name: "Problem Framing",
    category: "Reasoning",
    weight: 5,
    status: "learning",
    x: 170,
    y: 150,
    prerequisites: [],
  },
  {
    id: "logical-reasoning",
    name: "Logical Reasoning",
    category: "Reasoning",
    weight: 4,
    status: "completed_learning",
    x: 360,
    y: 90,
    prerequisites: [],
  },
  {
    id: "human-centered-design",
    name: "Human-centered Design",
    category: "Design",
    weight: 4,
    status: "verified_assignment",
    x: 365,
    y: 235,
    prerequisites: ["problem-framing"],
  },
  {
    id: "prototyping",
    name: "Prototyping",
    category: "Making",
    weight: 3,
    status: "learning",
    x: 565,
    y: 160,
    prerequisites: ["logical-reasoning"],
  },
  {
    id: "data-literacy",
    name: "Data Literacy",
    category: "Evidence",
    weight: 3,
    status: "interested",
    x: 555,
    y: 315,
    prerequisites: [],
  },
  {
    id: "communication",
    name: "Clear Communication",
    category: "Communication",
    weight: 2,
    status: "completed_learning",
    x: 170,
    y: 315,
    prerequisites: [],
  },
];

const demoTraits: Trait[] = [
  {
    id: "curiosity",
    name: "Curiosity reflection",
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
];

const neutralTraits: Trait[] = [
  {
    id: "curiosity",
    name: "Curiosity reflection",
    value: 50,
    low: 0,
    high: 100,
    color: "#3B82F6",
  },
  {
    id: "making",
    name: "Making by testing",
    value: 50,
    low: 0,
    high: 100,
    color: "#8B5CF6",
  },
  {
    id: "reflection",
    name: "Reflective practice",
    value: 50,
    low: 0,
    high: 100,
    color: "#34D399",
  },
];

function initialMilestones(): MargState["milestones"] {
  return [
    {
      id: "explore",
      title: "Explore interests",
      description: "Name questions worth testing in small projects.",
      status: "active",
      period: "This week",
    },
    {
      id: "choose-direction",
      title: "Choose a tentative direction",
      description: "Compare options and keep the choice open to revision.",
      status: "upcoming",
      period: "Next",
    },
    {
      id: "build-proof",
      title: "Build proof of work",
      description: "Use a mission to practice and reflect on a skill.",
      status: "upcoming",
      period: "Next",
    },
    {
      id: "follow-plan",
      title: "Try an approved first action",
      description: "Start one small roadmap action you reviewed and approved.",
      status: "upcoming",
      period: "When ready",
    },
    {
      id: "review-options",
      title: "Review options with a trusted adult",
      description:
        "Check current subject and course eligibility from official sources.",
      status: "upcoming",
      period: "When ready",
    },
  ];
}

const seed: MargState = {
  version: 1,
  profile: {
    name: "Ananya",
    grade: "Class 10",
    weeklyHours: 5,
    interests: ["making things", "people and communities", "science"],
    behavioralOptIn: false,
  },
  traits: neutralTraits,
  skills: initialSkills,
  evidence: [
    {
      id: "seed-evidence-learning-friction",
      missionId: "learning-friction-prototype",
      skillId: "human-centered-design",
      title: "Starter proof: mapping a learning friction",
      artifact:
        "Example field note: Two fictional students said they lose their place when a worksheet changes topic without a visual cue. I mapped the worksheet sequence, sketched a simple section marker, and compared it with a color-only highlight. The marker is easier to print in grayscale but may add clutter for readers who already scan the page quickly. A next test would ask a small, consented group to find one section using both versions and record completion time and preference. This is an example artifact for the demo, not a report of real student research.",
      submittedAt: "2026-11-20T12:00:00.000Z",
      evaluation: {
        total: 76,
        passed: true,
        dimensions: [
          {
            id: "problem-framing",
            name: "Problem Framing",
            score: 20,
            max: 25,
            feedback:
              "The example identifies an audience, observed friction, and design context.",
          },
          {
            id: "reasoning",
            name: "Logical & Trade-off Reasoning",
            score: 26,
            max: 35,
            feedback:
              "It compares alternatives and names a trade-off; the evidence is illustrative.",
          },
          {
            id: "execution",
            name: "Practical Execution",
            score: 19,
            max: 25,
            feedback: "A prototype and a possible test method are described.",
          },
          {
            id: "reflection",
            name: "Reflection",
            score: 11,
            max: 15,
            feedback: "The note names a limitation and next step.",
          },
        ],
        disclosure:
          "Seeded fictional example for product demonstration; not expert grading, accreditation, or verified real-world research.",
      },
    },
  ],
  submissions: [],
  direction: null,
  plan: [
    {
      day: "Day 1",
      title: "Example: note one question about everyday design",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 2",
      title: "Example: compare two ways to mark worksheet sections",
      minutes: 25,
      done: true,
    },
    {
      day: "Day 3",
      title: "Example: write one accessibility trade-off",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 4",
      title: "Example: sketch a reversible paper prototype",
      minutes: 30,
      done: false,
    },
    {
      day: "Day 5",
      title: "Example: ask a trusted reviewer for feedback",
      minutes: 20,
      done: false,
    },
    {
      day: "Day 6",
      title: "Example: record one finding and one limitation",
      minutes: 25,
      done: false,
    },
    {
      day: "Day 7",
      title: "Example: choose a small next experiment",
      minutes: 20,
      done: false,
    },
  ],
  milestones: initialMilestones(),
  agentActions: [],
  adaptations: [],
  messages: [],
  simulations: [],
  demoStep: 0,
  demoActive: true,
  xp: 40,
  streak: 0,
  dnaCalibrated: false,
  onboardingComplete: false,
  engineMode: "demo",
};

/** Public seed fixture; call createInitialState to obtain a detached copy. */
export const ananyaDemoSeed: MargState = seed;

/** Creates a detached state; true seeds Ananya's journey, false starts a fresh profile. */
export function createInitialState(seeded = true): MargState {
  if (seeded) return clone(seed);
  return {
    version: 1,
    profile: {
      name: "",
      grade: "",
      weeklyHours: 0,
      interests: [],
      behavioralOptIn: false,
    },
    traits: clone(neutralTraits),
    skills: initialSkills.map((item) => ({
      ...item,
      status: "interested",
      prerequisites: [...item.prerequisites],
    })),
    evidence: [],
    submissions: [],
    direction: null,
    plan: [],
    milestones: initialMilestones(),
    agentActions: [],
    adaptations: [],
    messages: [],
    simulations: [],
    demoStep: 0,
    demoActive: false,
    xp: 0,
    streak: 0,
    dnaCalibrated: false,
    onboardingComplete: false,
    engineMode: "demo",
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
