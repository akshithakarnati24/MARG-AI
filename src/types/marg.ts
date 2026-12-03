export type SkillStatus =
  | "interested"
  | "learning"
  | "completed_learning"
  | "verified_assignment"
  | "verified_project";
export interface Profile {
  name: string;
  grade: string;
  weeklyHours: number;
  interests: string[];
  behavioralOptIn: boolean;
}
export interface Trait {
  id: string;
  name: string;
  value: number;
  low: number;
  high: number;
  color: string;
}
export interface SkillNode {
  id: string;
  name: string;
  category: string;
  weight: number;
  status: SkillStatus;
  x: number;
  y: number;
  prerequisites: string[];
}
export interface RubricDimension {
  id: string;
  name: string;
  weight: number;
  guidance: string;
}
export interface DimensionScore {
  id: string;
  name: string;
  score: number;
  max: number;
  feedback: string;
}
export interface Evaluation {
  total: number;
  passed: boolean;
  dimensions: DimensionScore[];
  disclosure: string;
}
export interface Evidence {
  id: string;
  missionId: string;
  skillId: string;
  title: string;
  artifact: string;
  submittedAt: string;
  evaluation: Evaluation;
}
export interface Mission {
  id: string;
  title: string;
  category: string;
  description: string;
  brief: string;
  duration: string;
  difficulty: string;
  skillId: string;
  xp: number;
  project?: boolean;
  rubric: RubricDimension[];
  resources: { title: string; url: string }[];
}
export interface Submission {
  missionId: string;
  artifact: string;
  status: "passed" | "revision_requested";
  evaluation: Evaluation;
  submittedAt: string;
}
export interface PlanDay {
  day: string;
  title: string;
  minutes: number;
  done: boolean;
}
export interface Milestone {
  id: string;
  title: string;
  description: string;
  status: "complete" | "active" | "upcoming";
  period: string;
}
export interface AgentAction {
  id: string;
  title: string;
  rationale: string;
  before: string;
  after: string;
  status: "pending" | "approved" | "dismissed";
  proposedPlan: PlanDay[];
}
export interface Adaptation {
  id: string;
  date: string;
  title: string;
  before: string;
  after: string;
}
export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}
export interface SimulationResult {
  id: string;
  scenarioId: string;
  score: number;
  choices: string[];
  reflection: string;
}
export interface MargState {
  version: 1;
  profile: Profile;
  traits: Trait[];
  skills: SkillNode[];
  evidence: Evidence[];
  submissions: Submission[];
  direction: string | null;
  plan: PlanDay[];
  milestones: Milestone[];
  agentActions: AgentAction[];
  adaptations: Adaptation[];
  messages: AgentMessage[];
  simulations: SimulationResult[];
  demoStep: number;
  demoActive: boolean;
  xp: number;
  streak: number;
  dnaCalibrated: boolean;
  onboardingComplete: boolean;
  engineMode: "demo" | "live";
}
export interface Pathway {
  id: string;
  name: string;
  role: string;
  category: string;
  icon: string;
  color: string;
  summary: string;
  streams: string[];
  skills: string[];
  outlook: string;
  entrance: string;
  resources: { title: string; url: string }[];
}
export interface MicroChoice {
  id: string;
  label: string;
  feedback: string;
  points: number;
}
export interface MicroStep {
  prompt: string;
  promptByPreviousChoice?: Record<string, string>;
  choices: MicroChoice[];
}
export interface MicroSimulation {
  id: string;
  title: string;
  description: string;
  role: string;
  duration: string;
  steps: MicroStep[];
}
export type MargAction =
  | { type: "RESET"; seeded?: boolean }
  | { type: "SET_PROFILE"; profile: Profile }
  | { type: "CALIBRATE"; traits: Trait[] }
  | { type: "SET_DIRECTION"; direction: string }
  | { type: "GENERATE_ROADMAP" }
  | { type: "TOGGLE_DAY"; index: number }
  | { type: "SUBMIT_MISSION"; missionId: string; artifact: string }
  | { type: "PROPOSE_ACTION" }
  | { type: "APPROVE_ACTION"; id: string }
  | { type: "DISMISS_ACTION"; id: string }
  | { type: "ADD_MESSAGE"; role: "user" | "assistant"; content: string }
  | { type: "SIMULATION_RESULT"; result: SimulationResult }
  | { type: "DEMO_NEXT" }
  | { type: "SET_ENGINE"; mode: "demo" | "live" };
