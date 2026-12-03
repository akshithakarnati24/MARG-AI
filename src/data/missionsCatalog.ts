import type { Mission, RubricDimension } from "../types/marg";
import { RUBRIC_WEIGHTS } from "../utils/rubricEvaluator";

const rubric: RubricDimension[] = RUBRIC_WEIGHTS.map(
  ({ id, name, weight }) => ({
    id,
    name,
    weight,
    guidance: guidanceFor(id),
  }),
);

/** A substantive fictional example; it is not a claim of a real field test. */
export const passingSampleArtifact = `Problem framing — In a fictional school audit, students noticed that taps were sometimes left running during short cleaning breaks. Two students observed three break periods and counted 8, 6, and 7 instances; this small convenience sample suggests a question, not a school-wide rate. The goal is to reduce avoidable running-water time without making handwashing harder. The constraints are a low-cost, removable reminder and no changes to plumbing or safety signs.\n\nReasoning and trade-offs — We compared a spoken reminder, a permanent poster, and a small reusable cue placed beside the sink. A spoken reminder costs nothing but depends on someone being present; a permanent poster is visible but may blend into the background. We chose the removable cue because it can be tested briefly, moved if it obstructs access, and removed without altering the tap. This choice prioritizes visibility and reversibility over broader coverage.\n\nPractical execution — We made a paper prototype with a short message and tested it during three comparable breaks on another day. We recorded the number of taps still running after the break and asked two volunteers whether the cue was noticeable and easy to ignore when irrelevant. The count was 4, 3, and 4; this is a small uncontrolled trial, so it cannot establish that the cue caused the change. One volunteer found the first version too wordy, so we revised it to one line and placed it away from the handle.\n\nReflection — I learned to separate an observation from a causal claim and to collect feedback before assuming a design is clear. The trial had few observations, no comparison sink, and may have changed behavior because people knew they were observed. Next I would repeat the test over more days, compare similar sinks with and without the cue if permission is granted, and ask facilities staff about placement and accessibility. This proposal does not replace school policy or professional safety advice.`;

export const missions: Mission[] = [
  {
    id: "school-water-audit",
    title: "Prototype a Better Water Reminder",
    category: "Human-centered problem solving",
    description:
      "Investigate a small everyday friction, compare approaches, make a low-cost prototype, and evaluate its limits.",
    brief:
      "Use the fictional school-water scenario or an approved observation of your own. Identify a real user and constraint; compare at least two approaches; describe a safe, reversible prototype and how you would test it. Do not make changes to school facilities without permission.",
    duration: "45–60 min",
    difficulty: "Starter project",
    skillId: "problem-framing",
    xp: 80,
    project: true,
    rubric,
    resources: [
      { title: "NPTEL learning resources", url: "https://nptel.ac.in/" },
    ],
  },
  {
    id: "learning-friction-prototype",
    title: "Map a Learning Friction",
    category: "Design research",
    description:
      "Turn a specific learning challenge into a small, testable and accessible support concept.",
    brief:
      "Describe who faces the challenge and what you observed or would ask to learn more. Sketch two possible supports, note accessibility and privacy trade-offs, choose one, and describe a small feedback test. Use fictional or consented examples only.",
    duration: "40–55 min",
    difficulty: "Guided",
    skillId: "human-centered-design",
    xp: 70,
    rubric,
    resources: [
      { title: "NPTEL learning resources", url: "https://nptel.ac.in/" },
      {
        title: "UCEED 2027 official site",
        url: "https://www.uceed.iitb.ac.in/2027/",
      },
    ],
  },
  {
    id: "local-data-story",
    title: "Explain a Local Data Pattern",
    category: "Data literacy",
    description:
      "Use a small, non-sensitive dataset to explain a pattern and communicate uncertainty honestly.",
    brief:
      "Choose public or invented non-personal data. State a question, compare at least two explanations, show the steps used to summarize it, report one result with units, and explain what the data cannot establish. Never collect classmates’ personal data.",
    duration: "50–70 min",
    difficulty: "Stretch",
    skillId: "data-literacy",
    xp: 100,
    project: true,
    rubric,
    resources: [
      { title: "NPTEL learning resources", url: "https://nptel.ac.in/" },
    ],
  },
];

function guidanceFor(id: string): string {
  switch (id) {
    case "problem-framing":
      return "Name the affected person, observable need, context, and a constraint or goal.";
    case "reasoning":
      return "Compare options, explain a trade-off, and connect your choice to reasons or evidence.";
    case "execution":
      return "Describe your method, test, concrete result, and any iteration.";
    default:
      return "Say what you learned, what remains uncertain, and what you would do next.";
  }
}
