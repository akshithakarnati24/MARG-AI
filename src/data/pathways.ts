import type { Pathway } from "../types/marg";

export interface StreamOption {
  id: string;
  name: string;
  subjects: string[];
  strengths: string[];
  tradeoff: string;
  entrance: string;
}

export interface PivotHeuristic {
  from: string;
  to: string;
  sharedSkills: string[];
  bridge: string;
  heuristic: string;
}

/** Human-readable labels for pathway stream IDs used by explorer chips. */
export const streamLabel = (id: string): string => STREAM_LABELS[id] ?? id;
const STREAM_LABELS: Record<string, string> = {
  mpc: "MPC",
  mec: "MEC",
  "humanities-design": "Humanities & Design",
  pcm: "Physics, Chemistry & Mathematics",
  pcb: "Physics, Chemistry & Biology",
  commerce: "Commerce & Economics",
  humanities: "Humanities & Social Sciences",
  design: "Design-oriented subjects",
  computing: "Computing foundations",
};

const nptel = {
  title: "NPTEL learning resources",
  url: "https://nptel.ac.in/",
};
const jee = {
  title: "JEE Main official site",
  url: "https://jeemain.nta.nic.in/",
};
const uceed = {
  title: "UCEED 2027 official site",
  url: "https://www.uceed.iitb.ac.in/2027/",
};

/** Exploratory pathways, not admission, aptitude, salary, or job-match predictions. */
export const pathways: Pathway[] = [
  {
    id: "engineering-computing",
    name: "Engineering & Computing",
    role: "Explore engineering and software work",
    category: "Technology",
    icon: "cpu",
    color: "#3B82F6",
    summary:
      "Build and test systems, software, devices, or infrastructure through mathematics, scientific methods, and iterative problem solving.",
    streams: ["mpc", "pcm", "computing"],
    skills: ["logical-reasoning", "prototyping", "data-literacy"],
    outlook:
      "Possible study areas include computer science, electrical, civil, mechanical, and related engineering disciplines; actual routes and roles vary.",
    entrance:
      "JEE Main is one national examination route for participating institutions; check each institution’s current criteria and eligibility.",
    resources: [jee, nptel],
  },
  {
    id: "design-built-world",
    name: "Design & the Built Environment",
    role: "Explore product, interaction, or spatial design",
    category: "Design",
    icon: "pen-tool",
    color: "#8B5CF6",
    summary:
      "Understand people and contexts, visualize alternatives, prototype, and improve products, interfaces, or places.",
    streams: ["humanities-design", "design", "mpc"],
    skills: ["human-centered-design", "visual-communication", "prototyping"],
    outlook:
      "Possible study areas include product, communication, interaction, and built-environment design; pathways differ by institute and program.",
    entrance:
      "UCEED is one design-entrance route for participating institutes. Eligibility and admissions rules vary by program and year.",
    resources: [uceed, nptel],
  },
  {
    id: "health-life-sciences",
    name: "Health & Life Sciences",
    role: "Explore health, biology, or research",
    category: "Science",
    icon: "heart-pulse",
    color: "#34D399",
    summary:
      "Study living systems and health questions using observation, careful evidence, quantitative methods, and ethical practice.",
    streams: ["pcb", "pcm"],
    skills: ["scientific-inquiry", "data-literacy", "communication"],
    outlook:
      "Possible study areas span biological sciences, public health, allied health, and clinical programs; each has distinct requirements.",
    entrance:
      "Entrance tests and eligibility depend on the course and institution. Verify current official notices before planning.",
    resources: [nptel],
  },
  {
    id: "commerce-analytics",
    name: "Commerce & Analytical Practice",
    role: "Explore business, economics, or accounting",
    category: "Commerce",
    icon: "chart-no-axes-combined",
    color: "#F59E0B",
    summary:
      "Interpret financial and market information, make accountable decisions, and communicate the assumptions behind them.",
    streams: ["mec", "commerce", "humanities-design"],
    skills: ["data-literacy", "logical-reasoning", "communication"],
    outlook:
      "Possible study areas include commerce, economics, accounting, operations, and business; professional routes may have separate requirements.",
    entrance:
      "Admission criteria differ by university and course. Check official institution and regulator information for current eligibility.",
    resources: [nptel],
  },
  {
    id: "humanities-public-impact",
    name: "Humanities & Public Impact",
    role: "Explore people, policy, or social research",
    category: "Humanities",
    icon: "users-round",
    color: "#FB7185",
    summary:
      "Investigate human experience and institutions through reading, research, argument, communication, and attention to context.",
    streams: ["humanities-design", "humanities", "mec"],
    skills: ["research-literacy", "communication", "human-centered-design"],
    outlook:
      "Possible study areas include history, languages, social sciences, law, education, and public policy; entry pathways vary.",
    entrance:
      "Requirements are course- and institution-specific. Review the official current prospectus for every option.",
    resources: [nptel],
  },
  {
    id: "media-communication",
    name: "Media & Communication",
    role: "Explore storytelling and information design",
    category: "Creative practice",
    icon: "message-square-text",
    color: "#22D3EE",
    summary:
      "Turn research and ideas into clear visual, written, or audio experiences for a defined audience and context.",
    streams: ["humanities-design", "humanities", "design", "mec"],
    skills: [
      "visual-communication",
      "research-literacy",
      "human-centered-design",
    ],
    outlook:
      "Possible study areas include journalism, communication, animation, and digital media; portfolios and admission processes differ.",
    entrance:
      "Check the official requirements for each course and institution; portfolio expectations and accepted qualifications vary.",
    resources: [uceed, nptel],
  },
];

/** Broad subject combinations to support exploration, not stream prescriptions. */
export const streams: StreamOption[] = [
  {
    id: "mpc",
    name: "MPC",
    subjects: ["Mathematics", "Physics", "Chemistry"],
    strengths: [
      "Quantitative modelling",
      "Physical systems",
      "Broad technical foundations",
    ],
    tradeoff:
      "Includes sustained mathematics and science workload; exact prerequisites for later programs still vary by institution.",
    entrance:
      "JEE Main is one route for participating engineering programs; check the latest official notice and each institution’s eligibility.",
  },
  {
    id: "mec",
    name: "MEC",
    subjects: [
      "Mathematics",
      "Economics",
      "Commerce or Accountancy (as offered)",
    ],
    strengths: [
      "Quantitative and economic reasoning",
      "Institutions and markets",
      "Business and data exploration",
    ],
    tradeoff:
      "School subject combinations and later degree prerequisites differ; check whether Mathematics or other subjects are required.",
    entrance:
      "University and professional routes set their own current criteria and eligibility.",
  },
  {
    id: "humanities-design",
    name: "Humanities & Design",
    subjects: [
      "Humanities or social-science subjects offered by the school",
      "Visual practice, making, and design projects as available",
    ],
    strengths: [
      "Contextual research",
      "Visual communication",
      "Human-centered prototyping",
    ],
    tradeoff:
      "No single school subject combination guarantees design-course eligibility; portfolio and entrance expectations vary.",
    entrance:
      "UCEED is one route for participating institutes; check the current official eligibility and admissions details.",
  },
  {
    id: "pcm",
    name: "Physics, Chemistry & Mathematics",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    strengths: [
      "Quantitative modelling",
      "Physical systems",
      "Broad technical foundations",
    ],
    tradeoff:
      "Usually includes sustained mathematics and science workload; specific required subjects depend on later programs.",
    entrance:
      "JEE Main is one route for participating engineering programs; verify current institute and course eligibility.",
  },
  {
    id: "pcb",
    name: "Physics, Chemistry & Biology",
    subjects: ["Physics", "Chemistry", "Biology"],
    strengths: [
      "Life-science foundations",
      "Scientific observation",
      "Health-related exploration",
    ],
    tradeoff:
      "Some programs require additional subjects, tests, or qualifications; options differ by institution.",
    entrance:
      "Check the official current requirements for the particular course; eligibility varies.",
  },
  {
    id: "commerce",
    name: "Commerce & Economics",
    subjects: [
      "Accountancy",
      "Business Studies",
      "Economics",
      "Mathematics or Applied Mathematics where offered",
    ],
    strengths: [
      "Financial reasoning",
      "Institutions and markets",
      "Quantitative or case analysis",
    ],
    tradeoff:
      "Mathematics availability and prerequisite rules vary; confirm the subject combination accepted by intended courses.",
    entrance:
      "University and professional routes set their own current criteria and eligibility.",
  },
  {
    id: "humanities",
    name: "Humanities & Social Sciences",
    subjects: [
      "History",
      "Geography",
      "Political Science",
      "Psychology",
      "Languages or other offered subjects",
    ],
    strengths: [
      "Contextual research",
      "Argument and writing",
      "Human and institutional perspectives",
    ],
    tradeoff:
      "Programs can require specific subjects or evidence of preparation; broad labels do not guarantee eligibility.",
    entrance:
      "Check each institution’s current prospectus and official admission notices.",
  },
  {
    id: "design",
    name: "Design-oriented subject mix",
    subjects: [
      "Choose from school offerings; add visual practice and making through projects",
    ],
    strengths: [
      "Visual thinking",
      "User observation",
      "Prototyping and critique",
    ],
    tradeoff:
      "There is no single school-stream prerequisite across design programs; portfolio and entrance expectations vary.",
    entrance:
      "UCEED is one route for participating institutes; see its current official eligibility and admissions details.",
  },
  {
    id: "computing",
    name: "Computing foundations",
    subjects: [
      "Mathematics where available",
      "Computer Science or Informatics Practices where offered",
      "Physics depending on target course",
    ],
    strengths: [
      "Algorithmic thinking",
      "Data and systems literacy",
      "Small software experiments",
    ],
    tradeoff:
      "Subject prerequisites differ substantially by degree and institution; introductory coding alone does not establish admission eligibility.",
    entrance:
      "Review current institute rules and official examination notices for the chosen program.",
  },
];

/** Qualitative bridge notes. These are not quantified transferability scores. */
export const pivotElasticity: PivotHeuristic[] = [
  {
    from: "engineering-computing",
    to: "design-built-world",
    sharedSkills: ["prototyping", "systems thinking", "testing"],
    bridge:
      "Add user observation, visual communication, and critique practice.",
    heuristic:
      "Some making and testing habits can carry over; methods and portfolio expectations still need exploration.",
  },
  {
    from: "design-built-world",
    to: "engineering-computing",
    sharedSkills: ["problem framing", "prototyping", "iteration"],
    bridge:
      "Build foundations in mathematics, programming, and technical problem decomposition as relevant.",
    heuristic:
      "Project practice may transfer, while formal prerequisites and technical depth can be substantial.",
  },
  {
    from: "health-life-sciences",
    to: "humanities-public-impact",
    sharedSkills: ["research literacy", "ethics", "communication"],
    bridge:
      "Practice social-science methods, contextual analysis, and argumentation.",
    heuristic:
      "Evidence-minded habits can travel between fields; subject preparation and methods are different.",
  },
  {
    from: "commerce-analytics",
    to: "engineering-computing",
    sharedSkills: [
      "quantitative reasoning",
      "data literacy",
      "structured analysis",
    ],
    bridge:
      "Check mathematics and science prerequisites; add programming and technical projects.",
    heuristic:
      "Analytical habits can provide a starting point, not a substitute for course prerequisites.",
  },
  {
    from: "humanities-public-impact",
    to: "media-communication",
    sharedSkills: ["research", "writing", "audience awareness"],
    bridge:
      "Create and critique visual, audio, or digital communication samples.",
    heuristic:
      "Research and audience skills may help; production tools and portfolio practice are additional work.",
  },
  {
    from: "media-communication",
    to: "design-built-world",
    sharedSkills: ["visual communication", "audience awareness", "iteration"],
    bridge:
      "Explore spatial/product constraints, user research, and program-specific portfolio expectations.",
    heuristic:
      "Some communication practice may transfer; design methods depend on the target discipline.",
  },
];
