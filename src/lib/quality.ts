import type { Concept } from "@/lib/types";

export type QualityVerdict = "hand_authored" | "generated_template" | "outlined";

export interface QualityReport {
  /** Structural specificity score. It is NOT a measure of scientific accuracy. */
  score: number;
  flags: string[];
  verdict: QualityVerdict;
  template: boolean;
  measured: {
    topicSpecificity: number;
    derivationDepth: number;
    implementationRelevance: number;
    sourceCoverage: number;
    prerequisiteCoverage: number;
  };
  notMeasured: string[];
}

/**
 * Concepts written by a human for their own subject. Membership is explicit:
 * a heuristic cannot decide whether prose is correct, so authorship is data.
 */
export const HAND_AUTHORED_IDS = new Set([
  "gradient-descent",
  "svd-pca",
  "bayes-theorem",
  "kl-divergence",
  "taylor-expansion",
  "newtons-method",
  "backpropagation",
  "self-attention",
  "softmax-cross-entropy",
  "adam-w",
  "rmsnorm",
  "bellman-equations",
  "q-learning",
  "ppo",
  "convolution",
  "diffusion-models",
  "linear-algebra--rank-nullity-theorem",
  "transformer-architecture",
  "mathematics--quantifiers",
]);

/**
 * Phrases that only occur in the generator's shared boilerplate. They are not
 * proof that a page is wrong, but they are strong evidence that the prose was
 * not written for this concept. Template pages are surfaced, not scored as if
 * the heuristic could judge their accuracy.
 */
const TEMPLATE_MARKERS = [
  "What problem does this concept solve, and why did earlier approaches fail?",
  "the preceding modules of this domain",
  "the 11-step practical chain",
  "the hidden assumption is typically about regularity, independence or finite precision",
  "the pressure is usually scale",
  "O(n) for a single pass over n elements",
  "a invariant",
  "local approximation plus the defining inequality",
  "the same geometry survives in high dimensions",
  "Take a two-dimensional toy instance with simple numbers",
];

const IRRELEVANT_CODE_MARKERS = [
  "np.sum(x)",
  "np.asarray(x).sum()",
  "def demonstrate(x)",
];

export const NOT_MEASURED = [
  "Scientific accuracy",
  "Mathematical correctness",
  "Conceptual clarity",
  "Experimental validity",
  "Readability",
  "Pedagogical quality",
];

export const QUALITY_DIMENSIONS = [
  "Topic specificity (lexical)",
  "Derivation structure",
  "Implementation relevance",
  "Source coverage",
  "Prerequisite coverage",
  "Template detection",
] as const;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Heuristic screening only. Never treat the number as a correctness score. */
export function scoreConcept(c: Concept): QualityReport {
  const sectionValues = Object.values(c.sections).filter((v): v is string => !!v?.trim());
  const all = sectionValues.join("\n");
  const flags: string[] = [];
  const isHandAuthored = HAND_AUTHORED_IDS.has(c.id);

  if (c.status === "outlined" || sectionValues.length === 0) {
    return {
      score: 0,
      flags: ["No authored sections"],
      verdict: "outlined",
      template: false,
      measured: { topicSpecificity: 0, derivationDepth: 0, implementationRelevance: 0, sourceCoverage: 0, prerequisiteCoverage: 0 },
      notMeasured: [...NOT_MEASURED],
    };
  }

  const markerHits = TEMPLATE_MARKERS.filter((m) => all.includes(m)).length;
  const template = !isHandAuthored && markerHits > 0;

  const titleTokens = c.title.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3);
  const titleHits = titleTokens.filter((t) => all.toLowerCase().includes(t)).length;
  const topicSpecificity = template ? clamp(8 + markerHits * 2) : clamp(38 + 14 * titleHits + Math.min(12, sectionValues.length));

  const derivation = c.sections.derivation ?? "";
  const numberedSteps = (derivation.match(/(^|\n)\s*\d+[.)]/g) ?? []).length;
  const derivationDepth = template ? 8 : clamp(20 + numberedSteps * 9 + (derivation.includes("$$") ? 12 : 0) + (derivation.includes("Proof") || derivation.includes("proof") ? 8 : 0));

  const code = `${c.sections.implementation_scratch ?? ""}\n${c.sections.implementation_library ?? ""}`;
  const irrelevant = IRRELEVANT_CODE_MARKERS.some((m) => code.includes(m));
  const codeMentionsTopic = titleTokens.some((t) => code.toLowerCase().includes(t));
  const implementationRelevance = template || irrelevant ? 6 : clamp(35 + (code.includes("```") ? 15 : 0) + (code.includes("assert") ? 20 : 0) + (codeMentionsTopic ? 15 : 0));

  const sourceCoverage = clamp((c.papers?.length ?? 0) * 22 + (c.sections.important_papers ? 12 : 0) + (c.sections.further_reading ? 8 : 0));
  const prerequisiteCoverage = clamp(c.prerequisites.length * 20 + 8);

  if (c.canonicalId) flags.push(`Duplicate alias; canonical page is ${c.canonicalId}`);
  if (template) flags.push("Generated template: prose is not specific to this concept");
  if (irrelevant) flags.push("Implementation does not implement the concept");
  if (numberedSteps < 2) flags.push("Derivation has no explicit steps");
  if (!c.papers?.length) flags.push("No research papers linked");
  if (!c.prerequisites.length) flags.push("No prerequisites declared");
  if (sourceCoverage < 40) flags.push("Thin source coverage");
  if (prerequisiteCoverage < 40) flags.push("Prerequisite chain incomplete");
  if (!c.visual && c.status === "deep" && !isHandAuthored) flags.push("No interactive visual");

  const score = template
    ? clamp(10 + markerHits * 2)
    : clamp(
        0.3 * topicSpecificity +
          0.22 * derivationDepth +
          0.2 * implementationRelevance +
          0.14 * sourceCoverage +
          0.14 * prerequisiteCoverage,
      );

  const verdict: QualityVerdict = isHandAuthored ? "hand_authored" : "generated_template";

  return {
    score,
    flags,
    verdict,
    template,
    measured: { topicSpecificity, derivationDepth, implementationRelevance, sourceCoverage, prerequisiteCoverage },
    notMeasured: [...NOT_MEASURED],
  };
}
