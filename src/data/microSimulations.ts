import type { MicroSimulation } from "../types/marg";

/** Fictional educational situations. Points are scenario feedback, never aptitude measures. */
export const microSimulations: MicroSimulation[] = [
  {
    id: "bridge-or-build",
    title: "Hyderabad Metro: Model Safety Lab",
    description:
      "At a fictional Hyderabad school exhibition, investigate a wobble in a tabletop metro viaduct model. This is not a real railway or operating simulation.",
    role: "Student systems designer",
    duration: "4 min",
    steps: [
      {
        prompt:
          "Your tabletop metro model wobbles when a small weight is added. What is your first move?",
        choices: [
          {
            id: "add-material",
            label: "Add more material everywhere",
            feedback:
              "That may reduce movement, but adds cost and does not identify the weak point. What evidence could guide the next change?",
            points: 1,
          },
          {
            id: "inspect-joints",
            label: "Inspect joints and record where movement starts",
            feedback:
              "Good: localizing the movement helps form a testable explanation before changing the model.",
            points: 3,
          },
          {
            id: "showcase",
            label: "Keep the planned showcase and avoid mentioning it",
            feedback:
              "Concealing a concern prevents others from making an informed choice. Pause the demonstration and ask the supervising teacher to review the model.",
            points: 0,
          },
        ],
      },
      {
        prompt:
          "The supervising teacher helps identify one loose joint. How should the team compare the repaired model?",
        promptByPreviousChoice: {
          "inspect-joints":
            "Your inspection localizes movement at one joint. With the teacher supervising, which comparison gives useful evidence?",
          "add-material":
            "The extra material hides the weak joint without explaining it. The teacher asks you to compare a targeted repair. What is the next test?",
          showcase:
            "A teammate raises the unreported wobble, and the teacher pauses the showcase. How can you rebuild trust with a transparent, controlled test?",
        },
        choices: [
          {
            id: "controlled-load",
            label:
              "Secure the model, add small measured loads, and log deflection",
            feedback:
              "A teacher-supervised, recorded tabletop test supports comparison. Real structures require qualified engineers and cannot be evaluated using this exercise.",
            points: 3,
          },
          {
            id: "full-load",
            label: "Apply the largest load immediately",
            feedback:
              "A dramatic test can damage the model and reveal little about intermediate behavior. Ask the teacher to set safe limits first.",
            points: 0,
          },
          {
            id: "ask-peers",
            label: "Ask peers which bridge looks strongest",
            feedback:
              "Peer critique can surface ideas, but appearance alone does not answer how the joint behaves under load.",
            points: 1,
          },
        ],
      },
    ],
  },
  {
    id: "school-energy-choice",
    title: "Bengaluru School Energy Brief",
    description:
      "In a fictional Bengaluru school, prepare an evidence-based recommendation when classroom readings and comfort priorities differ.",
    role: "Student sustainability analyst",
    duration: "5 min",
    steps: [
      {
        prompt:
          "Two classroom meter readings differ, and students report different comfort levels. What do you do first?",
        choices: [
          {
            id: "check-method",
            label: "Check when and how each reading was taken",
            feedback:
              "Comparing measurement conditions helps explain the discrepancy before drawing a conclusion.",
            points: 3,
          },
          {
            id: "pick-high",
            label: "Use the larger number because it is more cautious",
            feedback:
              "A conservative choice may be appropriate later, but first disclose the disagreement and check the methods.",
            points: 1,
          },
          {
            id: "dismiss-comfort",
            label: "Ignore comfort reports and optimize only the meter",
            feedback:
              "A reading is useful, but a recommendation should consider the people affected and the limits of the data.",
            points: 0,
          },
        ],
      },
      {
        prompt:
          "Your brief must recommend one low-risk next step. Which path is most defensible?",
        promptByPreviousChoice: {
          "check-method":
            "You discover that readings were taken at different times of day. How can your recommendation improve comparability and include comfort?",
          "pick-high":
            "The teacher asks why the larger reading is more representative. Which next step tests that assumption rather than defending it?",
          "dismiss-comfort":
            "Students explain that the proposed saving would make one room uncomfortable. How can you revise your brief to include their experience?",
        },
        choices: [
          {
            id: "pilot",
            label:
              "Run a short, consented pilot and compare readings with comfort feedback",
            feedback:
              "A bounded, school-approved pilot gathers both kinds of evidence and gives stakeholders a review point. Students should not alter electrical equipment.",
            points: 3,
          },
          {
            id: "big-spend",
            label:
              "Request an expensive upgrade based on the current two readings",
            feedback:
              "Two inconsistent observations are weak support for a major commitment; first reduce uncertainty.",
            points: 0,
          },
          {
            id: "wait",
            label: "Make no recommendation until data are perfect",
            feedback:
              "More data may help, but a reversible low-risk measurement plan can be a useful next step.",
            points: 1,
          },
        ],
      },
    ],
  },
  {
    id: "diwali-inventory",
    title: "Diwali Inventory: Margin Rescue",
    description:
      "Help a fictional neighbourhood student stall choose a reversible inventory experiment without treating last year’s sales as a forecast.",
    role: "Student commerce analyst",
    duration: "4 min",
    steps: [
      {
        prompt:
          "Your Diwali stall has 40 handmade lantern kits left. Last year’s sales cover only one weekend. What do you check before ordering more?",
        choices: [
          {
            id: "check-demand",
            label:
              "Check current stock, unit costs, and consented customer interest",
            feedback:
              "This separates what you know from uncertain demand. Keep customer feedback anonymous and collect no phone numbers or personal details.",
            points: 3,
          },
          {
            id: "double-order",
            label: "Double the order because festival demand must rise",
            feedback:
              "A seasonal story is not a demand estimate. A large order commits cash before checking unsold stock and costs.",
            points: 0,
          },
          {
            id: "copy-rival",
            label:
              "Match another stall’s order without asking about its customers",
            feedback:
              "Another stall may have different costs and customers. Its order can prompt a question, not settle your decision.",
            points: 1,
          },
        ],
      },
      {
        prompt:
          "A supplier offers a bulk discount, but unsold kits cannot be returned. Which recommendation best manages the trade-off?",
        promptByPreviousChoice: {
          "check-demand":
            "Your check finds mixed customer interest and a non-returnable bulk discount. How do you protect a small student budget while learning?",
          "double-order":
            "The supervising teacher asks you to pause the larger order because unsold stock cannot be returned. What smaller experiment would you propose?",
          "copy-rival":
            "You learn the other stall has pre-orders, but yours does not. How should your plan change before accepting a bulk discount?",
        },
        choices: [
          {
            id: "small-batch",
            label:
              "Test a small batch, record costs and sales, and review before reordering",
            feedback:
              "A bounded batch limits exposure and creates local evidence. Compare revenue with all relevant costs; a discount alone does not guarantee a better outcome.",
            points: 3,
          },
          {
            id: "discount-all",
            label: "Discount every kit immediately and ignore the unit cost",
            feedback:
              "Lower prices can increase sales while reducing the money available for materials. Check the cost and review alternatives before committing.",
            points: 0,
          },
          {
            id: "hold-all",
            label: "Stop selling until demand is certain",
            feedback:
              "Avoiding commitment reduces one risk but also prevents learning. A supervised, limited experiment may be more informative.",
            points: 1,
          },
        ],
      },
    ],
  },
];
