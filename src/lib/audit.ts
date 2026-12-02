import type { Concept, Project, Paper, Assessment, Task, Lab } from "@/lib/types";
import { HAND_AUTHORED_IDS } from "@/lib/quality";

export interface AuditIssue {
  id: string;
  severity: "critical" | "warning" | "info";
  category: string;
  message: string;
  target: string;
  href?: string;
}

export interface AuditReport {
  generated: string;
  totals: {
    concepts: number;
    deepConcepts: number;
    outlinedConcepts: number;
    projects: number;
    papers: number;
    labs: number;
    tasks: number;
    assessments: number;
  };
  coverage: {
    conceptsWithImplementation: number;
    conceptsWithAssessment: number;
    conceptsWithPapers: number;
    conceptsWithPrerequisites: number;
    conceptsWithVisual: number;
    deepSectionFill: number;
  };
  issues: AuditIssue[];
  score: number;
}

export function runAudit(data: {
  concepts: Concept[];
  projects: Project[];
  papers: Paper[];
  assessments: Assessment[];
  tasks: Task[];
  labs: Lab[];
}): AuditReport {
  const { concepts, projects, papers, assessments, tasks, labs } = data;
  const issues: AuditIssue[] = [];
  const deep = concepts.filter((c) => c.status === "deep");
  const ids = new Set(concepts.map((c) => c.id));
  const projectIds = new Set(projects.map((p) => p.id));
  const paperIds = new Set(papers.map((p) => p.id));
  const labIds = new Set(labs.map((l) => l.id));
  const taskIds = new Set(tasks.map((t) => t.id));
  const assessed = new Set(assessments.map((a) => a.conceptId));
  const linkedFromTasks = new Set(tasks.flatMap((t) => t.relatedConcepts));

  for (const c of concepts) {
    // Critical means "a page presented as a hand-authored lesson is missing
    // something essential". Generated templates are already labelled gaps.
    const presentedAsLesson = HAND_AUTHORED_IDS.has(c.id);
    if (!c.sections.implementation_scratch) {
      issues.push({ id: `impl-${c.id}`, severity: presentedAsLesson ? "critical" : "warning", category: "Missing implementation", message: `No from-scratch implementation for ${c.title}`, target: c.id, href: `/concept/${c.id}` });
    }
    if (!assessed.has(c.id)) {
      issues.push({ id: `assess-${c.id}`, severity: presentedAsLesson ? "critical" : "warning", category: "Missing assessment", message: `No mastery assessment for ${c.title}`, target: c.id, href: `/concept/${c.id}` });
    }
    if (!c.prerequisites.length) {
      issues.push({ id: `prereq-${c.id}`, severity: "info", category: "Missing prerequisites", message: `No prerequisite links declared for ${c.title}`, target: c.id, href: `/concept/${c.id}` });
    }
    if (!c.papers?.length) {
      issues.push({ id: `papers-${c.id}`, severity: "info", category: "Missing research references", message: `No papers linked to ${c.title}`, target: c.id, href: `/concept/${c.id}` });
    }
    for (const p of c.prerequisites) {
      if (!ids.has(p)) issues.push({ id: `broken-${c.id}-${p}`, severity: "warning", category: "Broken prerequisite", message: `${c.title} references unknown concept '${p}'`, target: c.id, href: `/concept/${c.id}` });
    }
  }

  for (const t of tasks) {
    for (const p of t.prerequisites) {
      if (!taskIds.has(p)) issues.push({ id: `taskdep-${t.id}-${p}`, severity: "warning", category: "Broken task dependency", message: `Task '${t.title}' references unknown task '${p}'`, target: t.id });
    }
  }
  for (const p of projects) {
    if (!p.steps.length || !p.metrics.length || !p.rubric.length) issues.push({ id: `proj-${p.id}`, severity: "critical", category: "Incomplete project", message: `Project '${p.title}' lacks steps, metrics or rubric`, target: p.id, href: `/projects/${p.id}` });
  }
  for (const l of labs) {
    if (!l.starterCode || !l.checks.length) issues.push({ id: `lab-${l.id}`, severity: "critical", category: "Incomplete lab", message: `Lab '${l.title}' lacks starter code or checks`, target: l.id, href: `/labs/${l.id}` });
  }
  for (const p of papers) {
    if (!p.url && p.category !== "historical") issues.push({ id: `paperurl-${p.id}`, severity: "warning", category: "Missing source link", message: `Paper '${p.title}' has no verified source URL`, target: p.id, href: `/papers/${p.id}` });
  }

  const withImpl = concepts.filter((c) => !!c.sections.implementation_scratch).length;
  const withAssess = concepts.filter((c) => assessed.has(c.id)).length;
  const withPapers = concepts.filter((c) => (c.papers?.length ?? 0) > 0).length;
  const withPrereq = concepts.filter((c) => c.prerequisites.length > 0).length;
  const withVisual = concepts.filter((c) => !!c.visual).length;

  let filled = 0;
  let total = 0;
  for (const c of deep) {
    for (const v of Object.values(c.sections)) {
      total++;
      if (v && v.trim().length > 120) filled++;
    }
  }
  const deepSectionFill = total ? filled / total : 0;
  const score = Math.round(
    100 * (0.25 * (withImpl / concepts.length) + 0.2 * (withAssess / concepts.length) + 0.1 * (withPrereq / concepts.length) + 0.15 * deepSectionFill + 0.1 * (papers.length ? 1 : 0) + 0.1 * (projects.length >= 300 ? 1 : projects.length / 300) + 0.1 * (tasks.length > 0 ? 1 : 0)),
  );

  return {
    generated: new Date().toISOString(),
    totals: { concepts: concepts.length, deepConcepts: deep.length, outlinedConcepts: concepts.length - deep.length, projects: projects.length, papers: papers.length, labs: labs.length, tasks: tasks.length, assessments: assessments.length },
    coverage: { conceptsWithImplementation: withImpl, conceptsWithAssessment: withAssess, conceptsWithPapers: withPapers, conceptsWithPrerequisites: withPrereq, conceptsWithVisual: withVisual, deepSectionFill },
    issues: issues.sort((a, b) => (a.severity === "critical" ? -1 : b.severity === "critical" ? 1 : 0)),
    score: Math.min(100, score),
  };
}
