/** Client-side research-paper writing workspace: data model and templates.
 *  No content is sent to a server; drafts are stored in localStorage. */

export type PaperSectionSpec = { key: string; title: string; prompt: string };

export type PaperTemplate = {
  id: string;
  title: string;
  description: string;
  venue: string;
  sections: PaperSectionSpec[];
  checklist: string[];
};

export type PaperReference = {
  id: string;
  paperId?: string;
  title: string;
  authors: string;
  year: string;
  venue: string;
  url: string;
};

export type PaperFigure = {
  id: string;
  title: string;
  caption: string;
  kind: "bar" | "table";
  rows: { label: string; value: string }[];
};

export type PaperDraft = {
  templateId: string;
  title: string;
  authors: string;
  affiliation: string;
  abstract: string;
  keywords: string;
  sections: Record<string, string>;
  references: PaperReference[];
  figures: PaperFigure[];
  updated: string;
};

export const PAPER_TEMPLATES: PaperTemplate[] = [
  {
    id: "empirical",
    title: "Empirical study",
    description: "A method or system paper with a controlled evaluation, baselines and ablations.",
    venue: "NeurIPS / ICML / ICLR style",
    sections: [
      { key: "introduction", title: "1. Introduction", prompt: "State the scientific problem, why it matters, what is unknown, and your precise claim. End with a bullet list of contributions." },
      { key: "related", title: "2. Related work", prompt: "Group prior work by approach, not by author. State exactly what each line of work assumes and where it fails." },
      { key: "method", title: "3. Method", prompt: "Give formal notation, assumptions, the derivation or algorithm, and complexity. Distinguish intuition from proof." },
      { key: "setup", title: "4. Experimental setup", prompt: "Datasets, baselines, metrics, hardware, seeds, hyperparameters and the pre-registered hypothesis." },
      { key: "results", title: "5. Results", prompt: "Report effect sizes and uncertainty. Reference figures and tables. State what the numbers do and do not support." },
      { key: "ablations", title: "6. Ablations", prompt: "Remove one component at a time. Explain what each ablation identifies about the mechanism." },
      { key: "limitations", title: "7. Limitations", prompt: "Name assumptions that fail, distributions not covered, and results you cannot explain." },
      { key: "conclusion", title: "8. Conclusion", prompt: "Restate the supported claim and list concrete open questions, not future-work platitudes." },
    ],
    checklist: [
      "The central claim is falsifiable and appears in the introduction.",
      "Baselines use comparable compute and tuned hyperparameters.",
      "At least one ablation isolates the proposed mechanism.",
      "Every experiment reports seeds, variance or confidence intervals.",
      "Assumptions are stated before the derivation that uses them.",
      "Limitations are specific rather than generic.",
      "All cited papers were added from the library with verified metadata.",
    ],
  },
  {
    id: "theory",
    title: "Theory paper",
    description: "Definitions, assumptions, lemmas and proofs with explicit scope conditions.",
    venue: "COLT / NeurIPS theory style",
    sections: [
      { key: "introduction", title: "1. Introduction", prompt: "What question is unresolved, and what exact statement do you prove? Explain why existing arguments are insufficient." },
      { key: "notation", title: "2. Notation and assumptions", prompt: "Introduce every symbol before use. List assumptions and say where each is needed." },
      { key: "results", title: "3. Main results", prompt: "State theorems formally, then give the proof idea before the proof. Separate upper and lower bounds." },
      { key: "proofs", title: "4. Proofs", prompt: "Write complete proofs. Mark the crux step and verify dimensions and boundary cases." },
      { key: "discussion", title: "5. Discussion", prompt: "Which assumptions are load-bearing? What breaks when they are removed? Relation to prior bounds." },
      { key: "conclusion", title: "6. Conclusion", prompt: "State what is proved, what remains conjectural, and a concrete falsification test." },
    ],
    checklist: [
      "Every theorem has all hypotheses stated explicitly.",
      "Proofs show the crux step rather than citing intuition.",
      "Constants and rates are not hidden in big-O notation where they matter.",
      "A counterexample or tightness result is discussed.",
      "No claim of novelty is made without a comparison to prior results.",
    ],
  },
  {
    id: "survey",
    title: "Survey / position paper",
    description: "A taxonomy-driven review with evaluation gaps and research agenda.",
    venue: "Survey / TMLR style",
    sections: [
      { key: "introduction", title: "1. Introduction", prompt: "Define the scope and the classification principle. Explain why existing surveys are insufficient." },
      { key: "taxonomy", title: "2. Taxonomy", prompt: "Define axes of variation and assign methods to cells. Justify the axes rather than listing papers." },
      { key: "methods", title: "3. Methods", prompt: "For each family: problem, assumptions, mechanism, evidence and failure mode." },
      { key: "evaluation", title: "4. Evaluation and reproducibility", prompt: "Compare benchmarks, metrics, contamination risks and statistical practices." },
      { key: "gaps", title: "5. Open problems", prompt: "Separate established knowledge, active debate and speculation. Give a research hypothesis per gap." },
      { key: "conclusion", title: "6. Conclusion", prompt: "Summarise the map, not a ranking. State what evidence would change the consensus." },
    ],
    checklist: [
      "The taxonomy axes are mutually motivated and cover the cited work.",
      "Claims about papers are tied to their recorded methods and limitations.",
      "Evaluation differences are compared, not averaged away.",
      "Open problems include a falsifiable hypothesis and an experiment.",
      "No paper is cited from memory without library verification.",
    ],
  },
  {
    id: "replication",
    title: "Replication report",
    description: "Reproduce a published result, isolate deviations and report failure honestly.",
    venue: "Replication studies / benchmark reports",
    sections: [
      { key: "claim", title: "1. Target claim", prompt: "Quote the original claim and identify the exact experiment and metric it rests on." },
      { key: "setup", title: "2. Reproduction setup", prompt: "Code, data, hardware, seeds and every deviation from the original protocol." },
      { key: "results", title: "3. Results", prompt: "Report reproduced numbers with uncertainty next to the original numbers." },
      { key: "deviations", title: "4. Why results differ", prompt: "Ablate each deviation. Distinguish implementation, data and compute causes." },
      { key: "lessons", title: "5. Lessons", prompt: "What should authors report differently? What should reviewers demand?" },
    ],
    checklist: [
      "The original claim is stated precisely with its metric.",
      "All deviations from the protocol are enumerated.",
      "Multiple seeds are reported.",
      "Failure to reproduce is reported without being softened.",
    ],
  },
  {
    id: "short",
    title: "Short paper",
    description: "A compact four-section note for a single result or idea.",
    venue: "Workshop / short paper",
    sections: [
      { key: "introduction", title: "1. Problem", prompt: "One paragraph: what is unknown and what you show." },
      { key: "method", title: "2. Approach", prompt: "Formal statement plus the minimal derivation or algorithm." },
      { key: "results", title: "3. Evidence", prompt: "One decisive experiment or proof, with uncertainty or scope conditions." },
      { key: "conclusion", title: "4. Conclusion", prompt: "What is established and what is not." },
    ],
    checklist: [
      "One claim, one decisive piece of evidence.",
      "No result is overstated beyond the evidence.",
      "Limitations fit in the conclusion, not a footnote.",
    ],
  },
];

export const LATEX_SNIPPETS = [
  { label: "R", insert: "\\mathbb{R}" },
  { label: "∇", insert: "\\nabla" },
  { label: "Σ", insert: "\\sum_{i=1}^{n}" },
  { label: "≤", insert: "\\le" },
  { label: "≥", insert: "\\ge" },
  { label: "≈", insert: "\\approx" },
  { label: "∈", insert: "\\in" },
  { label: "∀", insert: "\\forall" },
  { label: "∃", insert: "\\exists" },
  { label: "α", insert: "\\alpha" },
  { label: "θ", insert: "\\theta" },
  { label: "λ", insert: "\\lambda" },
  { label: "fraction", insert: "\\frac{a}{b}" },
  { label: "equation", insert: "$$E = mc^2$$" },
  { label: "bold", insert: "**important**" },
  { label: "cite", insert: "[1]" },
];

export const EMPTY_DRAFT: PaperDraft = {
  templateId: "empirical",
  title: "Untitled research paper",
  authors: "",
  affiliation: "",
  abstract: "",
  keywords: "",
  sections: {},
  references: [],
  figures: [],
  updated: "",
};

export function createDraft(templateId: string): PaperDraft {
  const template = PAPER_TEMPLATES.find((t) => t.id === templateId) ?? PAPER_TEMPLATES[0];
  const sections: Record<string, string> = {};
  for (const s of template.sections) sections[s.key] = "";
  return { ...EMPTY_DRAFT, templateId: template.id, sections, updated: new Date().toISOString() };
}

export function countWords(draft: PaperDraft): number {
  const text = [draft.title, draft.abstract, ...Object.values(draft.sections), ...draft.figures.map((f) => f.caption)].join(" ");
  return text.trim().split(/\s+/).filter(Boolean).length;
}
