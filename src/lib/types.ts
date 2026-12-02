/**
 * Canonical content schemas for the AI Research University.
 * Every persisted content object must satisfy one of these interfaces.
 * Content is data, never embedded in components: this lets the Python
 * validation pipeline and the frontend agree on one contract.
 */

export type Difficulty = "foundational" | "intermediate" | "advanced" | "research";

export type LearningState =
  | "not_started"
  | "ready_to_learn"
  | "currently_learning"
  | "theory_completed"
  | "implementation_completed"
  | "assessment_passed"
  | "research_applied"
  | "mastered";

export const LEARNING_STATES: LearningState[] = [
  "not_started",
  "ready_to_learn",
  "currently_learning",
  "theory_completed",
  "implementation_completed",
  "assessment_passed",
  "research_applied",
  "mastered",
];

export const STATE_LABELS: Record<LearningState, string> = {
  not_started: "Not started",
  ready_to_learn: "Ready to learn",
  currently_learning: "Currently learning",
  theory_completed: "Theory completed",
  implementation_completed: "Implementation completed",
  assessment_passed: "Assessment passed",
  research_applied: "Research applied",
  mastered: "Mastered",
};

/** The 39 mandatory sections of a complete concept learning page. */
export const CONCEPT_SECTIONS = [
  "overview",
  "why_exists",
  "historical_background",
  "fundamental_problem",
  "first_principles",
  "prerequisites",
  "mathematical_formulation",
  "notation_dictionary",
  "derivation",
  "proofs",
  "geometric_interpretation",
  "visual_explanation",
  "numerical_example",
  "real_world_analogy",
  "algorithm_pseudocode",
  "implementation_scratch",
  "implementation_library",
  "code_walkthrough",
  "tensor_memory_analysis",
  "time_complexity",
  "space_complexity",
  "experimental_demonstration",
  "benchmark_results",
  "limitations",
  "failure_scenarios",
  "common_misconceptions",
  "alternatives",
  "related_concepts",
  "research_applications",
  "important_papers",
  "further_reading",
  "practical_exercises",
  "debugging_challenges",
  "advanced_exercises",
  "interview_questions",
  "research_questions",
  "mastery_assessment",
  "implementation_submission",
  "completion_criteria",
] as const;

export type SectionKey = (typeof CONCEPT_SECTIONS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  overview: "1. Concept overview",
  why_exists: "2. Why this concept exists",
  historical_background: "3. Historical background",
  fundamental_problem: "4. Fundamental problem",
  first_principles: "5. First-principles explanation",
  prerequisites: "6. Prerequisite concepts",
  mathematical_formulation: "7. Complete mathematical formulation",
  notation_dictionary: "8. Notation dictionary",
  derivation: "9. Step-by-step derivation",
  proofs: "10. Proofs and proof intuition",
  geometric_interpretation: "11. Geometric interpretation",
  visual_explanation: "12. Visual explanation",
  numerical_example: "13. Numerical worked example",
  real_world_analogy: "14. Real-world analogy",
  algorithm_pseudocode: "15. Algorithm pseudocode",
  implementation_scratch: "16. Implementation from scratch",
  implementation_library: "17. Professional library implementation",
  code_walkthrough: "18. Code walkthrough",
  tensor_memory_analysis: "19. Tensor and memory analysis",
  time_complexity: "20. Time complexity",
  space_complexity: "21. Space complexity",
  experimental_demonstration: "22. Experimental demonstration",
  benchmark_results: "23. Benchmark results",
  limitations: "24. Limitations",
  failure_scenarios: "25. Failure scenarios",
  common_misconceptions: "26. Common misconceptions",
  alternatives: "27. Alternative approaches",
  related_concepts: "28. Related concepts",
  research_applications: "29. Research applications",
  important_papers: "30. Important research papers",
  further_reading: "31. Further reading",
  practical_exercises: "32. Practical exercises",
  debugging_challenges: "33. Debugging challenges",
  advanced_exercises: "34. Advanced exercises",
  interview_questions: "35. Interview questions",
  research_questions: "36. Research questions",
  mastery_assessment: "37. Mastery assessment",
  implementation_submission: "38. Implementation submission",
  completion_criteria: "39. Completion criteria",
};

export interface ConceptRef {
  id: string;
  title: string;
}

export interface Concept {
  id: string;
  title: string;
  domainId: string;
  field: string;
  subfield: string;
  module: string;
  topic: string;
  difficulty: Difficulty;
  estMinutes: number;
  /** 'deep' = all 39 sections authored and reviewed; 'outlined' = taxonomy node only. */
  status: "deep" | "outlined";
  summary: string;
  prerequisites: string[];
  related: string[];
  sections: Partial<Record<SectionKey, string>>;
  /** If set, this node duplicates another concept and should link to it. */
  canonicalId?: string;
  visual?: string;
  papers?: string[];
  tags?: string[];
  updated?: string;
}

export interface TaxonomyNode {
  id: string;
  title: string;
  topics: string[];
  children?: TaxonomyNode[];
}

export interface Domain {
  id: string;
  title: string;
  short: string;
  description: string;
  fields: TaxonomyNode[];
  icon: string;
  color: string;
}

export type TaskKind =
  | "lesson" | "reading" | "exercise" | "implementation" | "experiment"
  | "project" | "assessment" | "paper" | "research"
  | "debugging" | "ablation" | "benchmark" | "reproduction" | "visualization"
  | "optimization" | "error_analysis" | "deployment" | "derivation";

export interface Task {
  id: string;
  title: string;
  domainId: string;
  kind: TaskKind;
  difficulty: Difficulty;
  estMinutes: number;
  prerequisites: string[];
  instructions: string;
  outcomes: string[];
  resources: string[];
  deliverable: string;
  completionCriteria: string[];
  validation: string;
  relatedConcepts: string[];
  href?: string;
}

export interface Question {
  id: string;
  type: "derivation" | "proof" | "numerical" | "conceptual" | "code" | "debugging" | "architecture" | "experimental" | "paper_criticism" | "research_proposal";
  difficulty: Difficulty;
  conceptId: string;
  prompt: string;
  /** Markdown, revealed after attempt. */
  solution: string;
  rubric: string[];
  points: number;
}

export interface Assessment {
  conceptId: string;
  questions: Question[];
  passingScore: number;
}

export interface Project {
  id: string;
  title: string;
  domainId: string;
  level: 1 | 2 | 3 | 4 | 5;
  difficulty: Difficulty;
  estHours: number;
  problem: string;
  motivation: string;
  prerequisites: string[];
  objectives: string[];
  architecture: string[];
  math: string[];
  dataset: string[];
  steps: string[];
  implementation: string[];
  testing: string[];
  metrics: string[];
  outputs: string[];
  failures: string[];
  stretch: string[];
  researchExtensions: string[];
  submission: string[];
  rubric: string[];
}

export interface Paper {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  category: "foundational" | "seminal" | "historical" | "modern" | "important" | "survey" | "negative" | "controversial" | "emerging";
  domains: string[];
  url: string;
  codeUrl?: string;
  readingOrder: number;
  sequence: string;
  analysis: {
    problem: string;
    motivation: string;
    previous: string;
    contribution: string;
    formulation: string;
    methodology: string;
    architecture: string;
    experiments: string;
    datasets: string;
    results: string;
    limitations: string;
    critique: string;
    reproductionDifficulty: "low" | "medium" | "high" | "very_high";
    implementationTasks: string[];
    followUps: string[];
    openQuestions: string[];
  };
}

export interface Lab {
  id: string;
  title: string;
  level: 1 | 2 | 3 | 4 | 5;
  domainId: string;
  conceptId?: string;
  objective: string;
  math: string;
  instructions: string[];
  starterCode: string;
  checks: string[];
  stretch: string[];
}

export interface Edge {
  source: string;
  target: string;
  type: "prerequisite" | "related" | "task" | "paper" | "project";
}
