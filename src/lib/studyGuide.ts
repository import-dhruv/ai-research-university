import type { Paper } from "@/lib/types";

export interface StudyStage {
  id: string;
  title: string;
  goal: string;
  instructions: string[];
  questions: string[];
  deliverable: string;
  check: string;
  minutes: number;
}

/** A fixed, dependency-ordered path for mastering one paper. */
export function buildStudyGuide(p: Paper): StudyStage[] {
  const a = p.analysis;
  const short = p.title.length > 64 ? p.title.slice(0, 62) + "…" : p.title;
  return [
    {
      id: "problem", title: "1. Problem & motivation", minutes: 20,
      goal: "State the exact problem the paper solves before reading any technical section.",
      instructions: [
        `Write down the problem in your own words: ${a.problem}`,
        `Identify who would have cared in ${p.year} and what failed before: ${a.motivation}`,
        "Write one sentence on why a smarter version of the old approach would not obviously solve it.",
      ],
      questions: ["What would count as success for this paper?", "Which assumption about the world does the problem statement already smuggle in?"],
      deliverable: "A three-sentence problem statement with no jargon from the method.",
      check: "You can explain the problem to a colleague without naming the paper's technique.",
    },
    {
      id: "prior", title: "2. Prior work & positioning", minutes: 30,
      goal: "Place the paper on a timeline of ideas rather than treating it as isolated.",
      instructions: [
        `Read the related work section and list the approaches it positions against: ${a.previous}`,
        "For each predecessor, write the specific limitation the authors claim to fix.",
        "Find one citation you do not know and open it; note its actual contribution.",
      ],
      questions: ["Which predecessor is the strongest baseline?", "What did the authors choose not to compare against?"],
      deliverable: "A 5-row comparison table: method, year, assumption, limitation, what this paper changes.",
      check: "You can place the paper in a reading sequence and say what came immediately before it.",
    },
    {
      id: "first-pass", title: "3. First pass: abstract, intro, figures", minutes: 35,
      goal: "Build a rough mental model without getting trapped in equations.",
      instructions: [
        "Read title, abstract, introduction and conclusion only. Do not follow references yet.",
        "Skim every figure and caption; write one sentence per figure describing what it proves.",
        `Write your current one-line summary of the contribution: ${a.contribution}`,
      ],
      questions: ["What is the single most important figure?", "What claim would you doubt until you see the experiments?"],
      deliverable: "A one-paragraph summary and a list of the three figures you would reproduce first.",
      check: "Your summary mentions both the method and the evidence, not just the topic.",
    },
    {
      id: "notation", title: "4. Notation dictionary", minutes: 25,
      goal: "Remove symbol friction before the derivation.",
      instructions: [
        "List every symbol used in the method section with its type, shape and domain.",
        "Mark symbols whose meaning changes between sections — a common source of confusion.",
        "Translate the objective into a single sentence using only the symbols you defined.",
      ],
      questions: ["Which symbol hides a distributional assumption?", "Which shape or dimension is never stated explicitly?"],
      deliverable: "A notation table you can reuse when implementing the method.",
      check: "You can read the equations aloud and explain each term without pausing.",
    },
    {
      id: "formulation", title: "5. Mathematical formulation", minutes: 45,
      goal: "Reconstruct the mathematical object at the centre of the paper.",
      instructions: [
        `Write the core formulation and derive it from the earlier model: ${a.formulation}`,
        "State every assumption needed for the derivation; mark where each is used.",
        "Check dimensions, normalization and signs by hand on a tiny instance.",
      ],
      questions: ["Which step of the derivation would fail without smoothness or independence?", "Is the objective convex, and does the paper need it to be?"],
      deliverable: "A derivation page with each step justified and assumption labels in the margin.",
      check: "You can re-derive the central equation with the paper closed.",
    },
    {
      id: "method", title: "6. Method step by step", minutes: 50,
      goal: "Turn the equations into an algorithm you could explain at a whiteboard.",
      instructions: [
        `Follow the methodology section line by line: ${a.methodology}`,
        "Write pseudocode with explicit inputs, outputs, shapes and termination conditions.",
        "List the implementation tricks the paper mentions in passing — these often dominate results.",
      ],
      questions: ["Which step is most sensitive to numerical precision?", "What is the cheapest ablation that tests whether the trick matters?"],
      deliverable: "Half a page of pseudocode plus a table of implementation details.",
      check: "A engineer could implement your pseudocode without reading the paper.",
    },
    {
      id: "architecture", title: "7. Architecture & tensors", minutes: 35,
      goal: "Map the method onto concrete modules and memory.",
      instructions: [
        `Reconstruct the architecture as a diagram: ${a.architecture}`,
        "Annotate every edge with tensor shapes for the smallest experimental setting.",
        "Estimate parameter count, activation memory and the dominant memory traffic.",
      ],
      questions: ["Where is the memory bottleneck?", "Which component could be replaced with a simpler baseline?"],
      deliverable: "A diagram with shapes, a parameter/memory estimate and one simplification hypothesis.",
      check: "You can account for every tensor in the forward pass.",
    },
    {
      id: "experiments", title: "8. Experimental setup", minutes: 35,
      goal: "Audit the evidence before trusting the conclusions.",
      instructions: [
        `Record datasets, splits, metrics, seeds and budgets: ${a.experiments} / ${a.datasets}`,
        "Check for train/test contamination, normalization leakage and validation-set tuning.",
        "Write the exact baseline configuration you would use to challenge the claim.",
      ],
      questions: ["Are all methods given the same compute budget?", "What is left out of the main table and placed in the appendix?"],
      deliverable: "An experimental setup sheet sufficient to rerun the study.",
      check: "You can spot at least one confound or ambiguity in the setup.",
    },
    {
      id: "results", title: "9. Results & tables", minutes: 40,
      goal: "Read numbers as evidence under conditions, not as universal truth.",
      instructions: [
        `Reproduce the main table as a blank template and fill in the reported numbers: ${a.results}`,
        "Compute or look for error bars, significance tests and effect sizes.",
        "Identify one result that contradicts the paper's narrative and explain it.",
      ],
      questions: ["How large is the improvement relative to the spread across seeds?", "Would a different metric reverse the ranking?"],
      deliverable: "A results table with your own annotations and one counter-interpretation.",
      check: "You can state what the results do NOT show.",
    },
    {
      id: "limitations", title: "10. Assumptions & limitations", minutes: 30,
      goal: "Find the boundary of the paper's claims.",
      instructions: [
        `List limitations from the authors and add at least two they did not mention: ${a.limitations}`,
        "For each limitation, name the assumption that fails and the observable symptom.",
        "Describe a deployment setting where the method should fail outright.",
      ],
      questions: ["Which limitation threatens practical adoption most?", "How would you detect the failure early?"],
      deliverable: "A limitation table with detector ideas.",
      check: "You can predict a concrete failure before reading anyone else's critique.",
    },
    {
      id: "critique", title: "11. Critical analysis", minutes: 40,
      goal: "Form an independent judgement, separated from the authors' framing.",
      instructions: [
        `Write your critique: ${a.critique}`,
        "Label every claim in your notes as theorem, heuristic or empirical observation.",
        "State the strongest objection a reviewer could raise, then answer it fairly.",
      ],
      questions: ["Is the contribution a method, an empirical finding or a new problem formulation?", "What would make you stop citing this paper?"],
      deliverable: "A one-page critique with verdict, caveats and a recommendation.",
      check: "Your critique contains a specific objection, not a vague impression.",
    },
    {
      id: "repro-plan", title: "12. Reproduction plan", minutes: 30,
      goal: "Design a reproduction that produces evidence, not a demo.",
      instructions: [
        `Reproduction difficulty for this paper: ${a.reproductionDifficulty}. Write the smallest experiment that still tests the central claim.`,
        "Fix hardware, precision, seeds, dataset version and metric before running.",
        `List the implementation tasks: ${a.implementationTasks.join("; ")}`,
      ],
      questions: ["What single number will tell you the reproduction succeeded?", "What will you do if it fails?"],
      deliverable: "A pre-registered reproduction plan with success criteria and a fallback.",
      check: "Your plan could be handed to another person and executed unchanged.",
    },
    {
      id: "reproduce", title: "13. Reproduce & ablate", minutes: 180,
      goal: "Run the experiment and document discrepancies honestly.",
      instructions: [
        "Implement the core method on a small but real dataset; log every run in the Experiment Tracker.",
        "Run the baseline with the same budget, at least three seeds, and one ablation.",
        "Record reproduced numbers, gaps versus the paper, and the most likely cause of each gap.",
      ],
      questions: ["Which discrepancy is most informative?", "Did the ablation behave as the paper predicted?"],
      deliverable: "A repository, a results table and a discrepancy log.",
      check: "You can explain every difference between your numbers and the paper's.",
    },
    {
      id: "teach", title: "14. Teach it & extend it", minutes: 60,
      goal: "Convert understanding into an original research direction.",
      instructions: [
        `Teach ${short} in a 10-minute note with the derivation and one failure case.`,
        `Review follow-up work: ${a.followUps.join("; ")}`,
        `Choose one open question and write a falsifiable hypothesis: ${a.openQuestions.join("; ")}`,
      ],
      questions: ["What is still unknown after this paper?", "What experiment would you run next Monday?"],
      deliverable: "A teaching note plus a one-page research proposal with a falsifiable hypothesis.",
      check: "Another person could critique your proposal using only what you wrote.",
    },
  ];
}

export const STUDY_STAGE_COUNT = 14;
