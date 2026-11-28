/**
 * Exports real content counts from the same modules the app uses.
 * Used by the Python CI validators instead of fragile regex counting.
 */
import { concepts, projects, papers, labs, assessments, tasks, practicalTasks, domains } from "../src/content/index";

const manifest = {
  generated: new Date().toISOString(),
  concepts: concepts.length,
  deepConcepts: concepts.filter((c) => c.status === "deep").length,
  outlinedConcepts: concepts.filter((c) => c.status === "outlined").length,
  projects: projects.length,
  papers: papers.length,
  labs: labs.length,
  assessments: assessments.length,
  tasks: tasks.length,
  practicalTasks: practicalTasks.length,
  domains: domains.length,
  projectLevels: projects.reduce<Record<string, number>>((m, p) => { m[`L${p.level}`] = (m[`L${p.level}`] ?? 0) + 1; return m; }, {}),
  paperCategories: papers.reduce<Record<string, number>>((m, p) => { m[p.category] = (m[p.category] ?? 0) + 1; return m; }, {}),
};

console.log(JSON.stringify(manifest, null, 2));
