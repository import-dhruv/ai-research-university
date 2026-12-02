import type { Concept } from "@/lib/types";

export interface QualityReport {
  score: number;
  flags: string[];
  verdict: "reference" | "draft" | "needs_review";
  topicSpecificity: number;
  derivationDepth: number;
  implementationRelevance: number;
  sourceCoverage: number;
  prerequisiteCoverage: number;
}

const GENERIC_MARKERS = [
  "local approximation", "smooth manifold", "continuous and differentiable",
  "np.sum(x)", "np.asarray(x", "logical calculus of computation",
];

/** Heuristic audit — deliberately unable to give a full-page score without review. */
export function scoreConcept(c: Concept): QualityReport {
  const all = Object.values(c.sections).join("\n");
  const flags: string[] = [];
  let topicSpecificity = 60;
  for (const m of GENERIC_MARKERS) if (all.includes(m)) topicSpecificity -= 12;
  if (all.includes("{topic}")) topicSpecificity -= 25;
  if (!c.summary || c.summary.length < 60) topicSpecificity -= 10;

  const derivation = c.sections.derivation ?? "";
  const derivationDepth = Math.min(100, 30 + (derivation.match(/\d+\./g)?.length ?? 0) * 8 + (derivation.includes("$$") ? 15 : 0));
  if (derivationDepth < 60) flags.push("Derivation is shallow or formulaic");

  const code = `${c.sections.implementation_scratch ?? ""}\n${c.sections.implementation_library ?? ""}`;
  let implementationRelevance = 70;
  if (/np\.sum\(x\)|np\.asarray\(x/.test(code)) implementationRelevance -= 45;
  if (!code.includes("```")) implementationRelevance -= 20;
  if (implementationRelevance < 60) flags.push("Implementation does not clearly implement the concept");

  const sourceCoverage = Math.min(100, (c.papers?.length ?? 0) * 34 + (c.sections.important_papers ? 15 : 0));
  if (sourceCoverage < 50) flags.push("Missing verified primary sources");

  const prerequisiteCoverage = Math.min(100, c.prerequisites.length * 22 + 12);
  if (prerequisiteCoverage < 50) flags.push("Prerequisite chain is incomplete");

  if (topicSpecificity < 60) flags.push("Generic filler detected across unrelated sections");

  const score = Math.round(
    0.3 * topicSpecificity + 0.2 * derivationDepth + 0.2 * implementationRelevance + 0.15 * sourceCoverage + 0.15 * prerequisiteCoverage,
  );
  const verdict = score >= 80 && flags.length === 0 ? "reference" : score >= 60 ? "draft" : "needs_review";
  return { score, flags, verdict, topicSpecificity, derivationDepth, implementationRelevance, sourceCoverage, prerequisiteCoverage };
}

export const QUALITY_DIMENSIONS = [
  "Scientific accuracy", "Conceptual clarity", "Mathematical depth", "Topic specificity",
  "Derivation quality", "Implementation correctness", "Practical relevance", "Experimental quality",
  "Source quality", "Assessment quality", "Prerequisite completeness", "Research depth",
  "Readability", "Reproducibility",
] as const;
