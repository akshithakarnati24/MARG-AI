export type AIIntent = "guidance" | "evaluate" | "roadmap" | "parent_brief";
export interface AIRequest {
  intent: AIIntent;
  message: string;
  context: {
    name?: string;
    grade?: string;
    direction?: string | null;
    readiness?: number;
    skills?: { name: string; status: string }[];
  };
}
export interface AIResponse {
  mode: "demo" | "live";
  message: string;
  reasoning: string[];
  suggestion?: { title: string; before: string; after: string };
  evaluation?: {
    problemFraming: number;
    reasoning: number;
    execution: number;
    reflection: number;
  };
  fallbackReason?: string;
}
