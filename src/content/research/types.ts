/** The research-document sections. A dossier fills only the sections that
 *  suit its subject; it is never padded with generic material. */
export const RESEARCH_SECTIONS = [
  "research_context",
  "problem_formulation",
  "historical_development",
  "mathematical_foundations",
  "theoretical_framework",
  "mechanistic_explanation",
  "algorithmic_formulation",
  "computational_implementation",
  "research_literature",
  "experimental_methodology",
  "empirical_evidence",
  "comparative_analysis",
  "limitations_failure_modes",
  "critical_discussion",
  "open_questions",
  "research_exercises",
  "further_reading",
  "references",
] as const;

export type ResearchSectionKey = (typeof RESEARCH_SECTIONS)[number];

export const RESEARCH_SECTION_LABELS: Record<ResearchSectionKey, string> = {
  research_context: "1. Research context",
  problem_formulation: "2. Problem formulation",
  historical_development: "3. Historical development",
  mathematical_foundations: "4. Mathematical foundations",
  theoretical_framework: "5. Theoretical framework",
  mechanistic_explanation: "6. Mechanistic explanation",
  algorithmic_formulation: "7. Algorithmic formulation",
  computational_implementation: "8. Computational implementation",
  research_literature: "9. Research literature",
  experimental_methodology: "10. Experimental methodology",
  empirical_evidence: "11. Empirical evidence",
  comparative_analysis: "12. Comparative analysis",
  limitations_failure_modes: "13. Limitations and failure modes",
  critical_discussion: "14. Critical discussion",
  open_questions: "15. Open research questions",
  research_exercises: "16. Independent research exercises",
  further_reading: "17. Further reading",
  references: "18. References",
};

export type CitationRole = "foundational" | "seminal" | "method" | "competing" | "recent";

/** A citation to a paper that actually exists in the local paper library.
 *  The UI renders title/authors/year from the library, never from free text. */
export interface ResearchCitation {
  paperId: string;
  role: CitationRole;
  contribution: string;
  question: string;
}

export type QuestionStatus = "established" | "active" | "speculative";

export interface ResearchQuestion {
  status: QuestionStatus;
  question: string;
  approach: string;
}

/** A research dossier: a topic-specific technical document. */
export interface ResearchDossier {
  slug: string;
  domainId: string;
  title: string;
  subtitle: string;
  updated: string;
  sections: Partial<Record<ResearchSectionKey, string>>;
  citations: ResearchCitation[];
  questions: ResearchQuestion[];
  conceptIds: string[];
  derivationIds: string[];
  tags: string[];
}

/** Domain-level research framing. Every domain gets one; it is written from
 *  the field's literature, not assembled from the topic taxonomy. */
export interface DomainResearch {
  domainId: string;
  scientificProblem: string;
  historicalDevelopment: string;
  foundations: string;
  assumptions: string[];
  coreFramework: string;
  mechanisms: string;
  criticalAnalysis: string;
  frontier: string;
  investigationMethod: string;
  keyPaperIds: string[];
  dossierSlugs: string[];
  updated: string;
}
