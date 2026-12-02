import type { Concept, Task, Paper, Project, Lab, Assessment, Difficulty } from "@/lib/types";
import { domains, domainById, countTopics, slug, walkTopics } from "@/content/domains";
import { gradientDescent } from "@/content/concepts/gradient-descent";
import { svdPca } from "@/content/concepts/svd-pca";
import { bayesTheorem } from "@/content/concepts/bayes-theorem";
import { klDivergence } from "@/content/concepts/kl-divergence";
import { taylorExpansion } from "@/content/concepts/taylor-expansion";
import { newtonsMethod } from "@/content/concepts/newtons-method";
import { backpropagation } from "@/content/concepts/backpropagation";
import { selfAttention } from "@/content/concepts/self-attention";
import { softmaxCrossEntropy } from "@/content/concepts/softmax-cross-entropy";
import { adamW } from "@/content/concepts/adam-w";
import { rmsnorm } from "@/content/concepts/rmsnorm";
import { bellmanEquations } from "@/content/concepts/bellman-equations";
import { qLearning } from "@/content/concepts/q-learning";
import { ppo } from "@/content/concepts/ppo";
import { convolution } from "@/content/concepts/convolution";
import { diffusionModels } from "@/content/concepts/diffusion-models";
import { rankNullityTheorem } from "@/content/concepts/rank-nullity-theorem";
import { transformerArchitecture } from "@/content/concepts/transformer-architecture";
import { quantifiers } from "@/content/concepts/quantifiers";
import { generatedConcepts } from "@/content/concepts/generated";
import { papers as basePapers } from "@/content/papers";
import { extraPapers } from "@/content/papers_extra";
import { morePapers } from "@/content/papers_more";
import { papers500 } from "@/content/papers_500";
import { domainPapers } from "@/content/papers_domain";
import { projects as baseProjects } from "@/content/projects";
import { researchProjects } from "@/content/projects_research";
import { labs as baseLabs } from "@/content/labs";
import { generateLabs } from "@/content/labs_more";
import { assessments } from "@/content/assessments";
import { biographies, biographyTasks } from "@/content/biographies";
import { DERIVATIONS, derivationTasks } from "@/content/derivations";
import { generatePracticalTasks, PRACTICAL_TARGET } from "@/content/practicalTasks";

const normalizeTitle = (t: string) => t.trim().toLowerCase().replace(/\(proper\)/g, "");
const seenPaperTitles = new Set<string>();
const suspiciousAuthor = (a: string) => /^[A-Z]\.\s*et al\.|^Various$|^UM$|国家|^[A-Z]\.\s+et al\./.test(a) || /et al\.,\s*\d{4}$/.test(a);
const mergedPapers = [...basePapers, ...extraPapers, ...morePapers, ...papers500, ...domainPapers];
const sequenceOrder: Record<string, number> = {};
for (const p of mergedPapers) { sequenceOrder[p.sequence] = (sequenceOrder[p.sequence] ?? 0) + 1; p.readingOrder = sequenceOrder[p.sequence]; }

export const allPapers: Paper[] = mergedPapers.filter((p) => {
  if (suspiciousAuthor(p.authors)) return false;
  const key = normalizeTitle(p.title);
  if (seenPaperTitles.has(key)) return false;
  seenPaperTitles.add(key);
  return true;
});

const seenProjectIds = new Set<string>();
const seenProjectTitles = new Set<string>();
export const allProjects: Project[] = [...baseProjects, ...researchProjects].filter((p) => {
  if (seenProjectIds.has(p.id) || seenProjectTitles.has(p.title.trim().toLowerCase())) return false;
  seenProjectIds.add(p.id); seenProjectTitles.add(p.title.trim().toLowerCase());
  return true;
});

export const deepConcepts: Concept[] = [
  gradientDescent, svdPca, bayesTheorem, klDivergence, taylorExpansion, newtonsMethod,
  backpropagation, selfAttention, softmaxCrossEntropy, adamW, rmsnorm,
  bellmanEquations, qLearning, ppo, convolution, diffusionModels,
  rankNullityTheorem, transformerArchitecture, quantifiers,
  ...generatedConcepts.filter((c) => ![
    "linear-algebra--rank-nullity-theorem",
    "transformer-architecture",
    "mathematics--quantifiers",
  ].includes(c.id)),
];

/** Taxonomy nodes become addressable concept stubs. They are honest "outlined"
 * entries, not fabricated deep content: the coverage audit reports them. */
function outlinedConcepts(): Concept[] {
  const out: Concept[] = [];
  const seen = new Set(deepConcepts.map((c) => slug(c.title)));
  for (const d of domains) {
    for (const f of d.fields) {
      for (const s of f.children ?? []) {
        const mods = s.children ?? [];
        for (let mi = 0; mi < mods.length; mi++) {
          const m = mods[mi];
          const previousTopics = mi > 0 ? mods[mi - 1].topics : [];
          for (const title of m.topics) {
            const topicSlug = slug(title);
            if (seen.has(topicSlug)) continue;
            seen.add(topicSlug);
            const inferredPrereqs = previousTopics.length
              ? [`${d.id}--${slug(previousTopics[previousTopics.length - 1])}`]
              : [];
            out.push({
              id: `${d.id}--${topicSlug}`,
              title,
              domainId: d.id,
              field: f.title,
              subfield: s.title,
              module: m.title,
              topic: title,
              difficulty: mi === 0 ? "foundational" : mi === 1 ? "intermediate" : "advanced",
              estMinutes: 45 + (title.length % 4) * 15,
              status: "outlined",
              summary: `Curriculum node in ${d.title} → ${f.title} → ${s.title} → ${m.title}. Deep content is authored by the content pipeline and validated before this node is promoted from 'outlined' to 'deep'.`,
              prerequisites: inferredPrereqs,
              related: [],
              sections: {},
            });
          }
        }
      }
    }
  }
  // Cross-references named by deep concepts but not present as topic names in
  // the taxonomy become explicit, honestly-labelled stub nodes. This keeps
  // every prerequisite/related link resolvable instead of silently 404ing.
  const known = new Set([...deepConcepts.map((c) => c.id), ...out.map((c) => c.id)]);
  for (const source of deepConcepts) {
    for (const ref of [...source.prerequisites, ...source.related]) {
      if (known.has(ref)) continue;
      known.add(ref);
      const title = ref.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      out.push({
        id: ref,
        title,
        domainId: source.domainId,
        field: "Cross-cutting reference",
        subfield: "Linked from deep concepts",
        module: "Pending taxonomy placement",
        topic: title,
        difficulty: "intermediate",
        estMinutes: 60,
        status: "outlined",
        summary: `Cross-reference node for '${title}', cited by ${source.title}. It has not been placed in the main taxonomy or authored yet; the coverage audit records it as a gap.`,
        prerequisites: [],
        related: [source.id],
        sections: {},
      });
    }
  }
  // A second pass catches domain-prefixed aliases whose topic title was
  // deduplicated into another domain (e.g. Constitutional AI appearing in
  // both post-training and specializations).
  const all = [...deepConcepts, ...out];
  for (const source of all) {
    for (const ref of source.prerequisites) {
      if (known.has(ref)) continue;
      known.add(ref);
      const title = ref.split("--").pop()!.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      out.push({
        id: ref, title, domainId: source.domainId, field: "Cross-domain alias",
        subfield: "Deduplicated topic", module: "Pending taxonomy placement", topic: title,
        difficulty: "intermediate", estMinutes: 60, status: "outlined",
        summary: `Alias for '${title}' referenced by ${source.title} from a different domain. It is a valid navigation target but has no authored page yet.`,
        prerequisites: [], related: [source.id], sections: {},
      });
    }
  }
  return out;
}

export const concepts: Concept[] = [...deepConcepts, ...outlinedConcepts()];

/** True duplicate pages with the same title and domain. The alias stays
 * addressable for old links, but the canonical page is the one to study. */
const HAND_AUTHORED_TITLE_IDS = new Set([
  "gradient-descent", "svd-pca", "bayes-theorem", "kl-divergence", "taylor-expansion", "newtons-method",
  "backpropagation", "self-attention", "softmax-cross-entropy", "adam-w", "rmsnorm", "bellman-equations",
  "q-learning", "ppo", "convolution", "diffusion-models", "linear-algebra--rank-nullity-theorem",
  "transformer-architecture", "mathematics--quantifiers",
]);

const CANONICAL_ALIASES: Record<string, string> = {
  "deep-learning--automatic-differentiation": "automatic-differentiation",
  "calculus--hessian": "hessian",
  "calculus--jacobian": "jacobian",
  "probability-statistics--markov-chain-monte-carlo": "markov-chain-monte-carlo",
  "reinforcement-learning--markov-decision-processes": "markov-decision-processes",
  "optimization--momentum": "momentum",
  "gaussian-distributions": "gaussian-distribution",
};

/** Titles generated from slugs lose capitalization and accents. Fix the ones
 * that are visibly wrong; ids stay stable so existing links keep working. */
const TITLE_FIXES: Record<string, string> = {
  "Sgd": "SGD",
  "Gans": "GANs",
  "Ddim": "DDIM",
  "Trpo": "TRPO",
  "Gae": "GAE",
  "Pad Approximants": "Padé Approximants",
  "Jensens Inequality": "Jensen's Inequality",
};

for (const c of concepts) {
  const target = CANONICAL_ALIASES[c.id];
  if (target) c.canonicalId = target;
  const fixed = TITLE_FIXES[c.title];
  if (fixed) c.title = fixed;
  // Generated prose sometimes inserts the title in lowercase mid-sentence.
  // Fix multi-word proper names only; common single words such as "attention"
  // must stay lowercase when they are not at the start of a sentence.
  if (!HAND_AUTHORED_TITLE_IDS.has(c.id) && c.title.includes(" ")) {
    const lower = c.title.toLowerCase();
    for (const [key, value] of Object.entries(c.sections)) {
      if (typeof value === "string" && value.includes(lower)) {
        c.sections[key as keyof typeof c.sections] = value.split(lower).join(c.title);
      }
    }
  }
}

export const canonicalConcepts: Concept[] = concepts.filter((c) => !c.canonicalId);

export const allLabs: Lab[] = generateLabs(concepts, baseLabs);
export const conceptById: Record<string, Concept> = Object.fromEntries(concepts.map((c) => [c.id, c]));

/** Resolve a taxonomy link to a deep concept page when one exists. */
export function conceptHref(c: Concept): string {
  return `/concept/${c.id}`;
}

/** Resolve a bare slug reference to a real concept page. */
export function resolveConceptId(ref: string): string {
  if (conceptById[ref]) return ref;
  const s = slug(ref);
  const match = concepts.find((c) => slug(c.title) === s || c.id === ref);
  return match?.id ?? ref;
}

const lessonIds = new Set(concepts.map((c) => `lesson-${c.id}`));
const domainGateway: Record<string, string | undefined> = {};
for (const c of concepts) if (c.status === "deep" && !domainGateway[c.domainId]) domainGateway[c.domainId] = `lesson-${c.id}`;

const coreTasks: Task[] = [
  ...concepts.map((c): Task => ({
    id: `lesson-${c.id}`,
    title: `Learn: ${c.title}`,
    domainId: c.domainId,
    kind: "lesson",
    difficulty: c.difficulty,
    estMinutes: c.estMinutes,
    prerequisites: c.prerequisites.map((p) => `lesson-${resolveConceptId(p)}`).filter((p) => lessonIds.has(p)),
    instructions: c.status === "deep"
      ? `Read all 39 sections of the ${c.title} learning page. Reproduce every derivation on paper before looking at the solution.`
      : `Study the ${c.title} node in the context of ${c.subfield} → ${c.module}. Establish the fundamental problem, why it exists, and its prerequisites. This node is currently 'outlined': use the linked papers and exercises, and record gaps you find.`,
    outcomes: [`Explain ${c.title} from first principles`, `Derive its central result`, `Identify when it fails`],
    resources: [conceptHref(c), ...(c.papers ?? []).map((p) => `/papers/${p}`)],
    deliverable: c.status === "deep" ? "Completed derivation notes and answers to the concept exercises" : "A structured note on the fundamental problem, assumptions and open questions",
    completionCriteria: ["Derivation reproduced without notes", "At least one failure case identified", "One numerical example worked through"],
    validation: "Self-assessment plus the linked mastery assessment",
    relatedConcepts: [c.id, ...c.related],
    href: conceptHref(c),
  })),
  ...concepts.filter((c) => c.status === "deep").map((c): Task => ({
    id: `assess-${c.id}`,
    title: `Pass mastery assessment: ${c.title}`,
    domainId: c.domainId,
    kind: "assessment",
    difficulty: c.difficulty,
    estMinutes: 45,
    prerequisites: [`lesson-${c.id}`],
    instructions: `Complete the ${c.title} assessment without notes. Show derivations and explain failure modes.`,
    outcomes: ["Demonstrate mathematical understanding", "Demonstrate implementation ability"],
    resources: [`/assessments?concept=${c.id}`],
    deliverable: "Assessment score with work shown",
    completionCriteria: ["Score at least 80%", "Every derivation question attempted"],
    validation: "Graded against the published rubric",
    relatedConcepts: [c.id],
    href: `/assessments?concept=${c.id}`,
  })),
  ...allProjects.map((p): Task => ({
    id: `project-${p.id}`,
    title: `Build project: ${p.title}`,
    domainId: p.domainId,
    kind: "project",
    difficulty: p.difficulty,
    estMinutes: p.estHours * 60,
    prerequisites: domainGateway[p.domainId] ? [domainGateway[p.domainId]!] : [],
    instructions: p.steps.join(" · "),
    outcomes: p.objectives,
    resources: [`/projects/${p.id}`],
    deliverable: p.outputs.join("; "),
    completionCriteria: p.rubric,
    validation: p.testing.join("; "),
    relatedConcepts: [],
    href: `/projects/${p.id}`,
  })),
  ...allLabs.map((l): Task => ({
    id: `lab-${l.id}`,
    title: `Lab: ${l.title}`,
    domainId: l.domainId,
    kind: "implementation",
    difficulty: l.level <= 2 ? "foundational" : l.level === 3 ? "intermediate" : l.level === 4 ? "advanced" : "research",
    estMinutes: 40 + l.level * 25,
    prerequisites: l.conceptId && lessonIds.has(`lesson-${l.conceptId}`) ? [`lesson-${l.conceptId}`] : [],
    instructions: l.instructions.join(" · "),
    outcomes: [l.objective],
    resources: [`/labs/${l.id}`],
    deliverable: "Working code and verification output",
    completionCriteria: l.checks,
    validation: l.checks.join("; "),
    relatedConcepts: l.conceptId ? [l.conceptId] : [],
    href: `/labs/${l.id}`,
  })),
  ...allPapers.map((p): Task => ({
    id: `paper-${p.id}`,
    title: `Master paper in 14 stages: ${p.title}`,
    domainId: p.domains[0] ?? "machine-learning",
    kind: "paper",
    difficulty: p.category === "foundational" ? "intermediate" : "advanced",
    estMinutes: 480,
    prerequisites: [],
    instructions: `Work through the 14-stage guided study path: problem, prior work, first pass, notation, formulation, method, architecture, experiments, results, limitations, critique, reproduction plan, reproduce-and-ablate, teach-and-extend. Open one stage at a time and produce its deliverable before continuing.`,
    outcomes: ["Reconstruct the paper's mathematics independently", "Critically evaluate assumptions and evidence", "Reproduce and ablate the central result"],
    resources: [`/papers/${p.id}/study`, `/papers/${p.id}`, p.url].filter(Boolean),
    deliverable: "All 14 stage deliverables, a reproduction repository and a one-page research proposal",
    completionCriteria: ["14/14 stages complete", "Reproduction with at least 3 seeds and one ablation", "Discrepancies documented", "Original falsifiable question written"],
    validation: "Stage completion checks plus the paper analysis rubric",
    relatedConcepts: [],
    href: `/papers/${p.id}/study`,
  })),
];

export const practicalTasks: Task[] = generatePracticalTasks(concepts);
export const tasks: Task[] = [...coreTasks, ...practicalTasks, ...biographyTasks, ...derivationTasks];
if (practicalTasks.length !== PRACTICAL_TARGET) {
  throw new Error(`Practical task generator produced ${practicalTasks.length}, expected ${PRACTICAL_TARGET}`);
}
const taskIdSet = new Set(tasks.map((t) => t.id));

export const taskById: Record<string, Task> = Object.fromEntries(tasks.map((t) => [t.id, t]));
export const papers: Paper[] = allPapers;
export const biographyById: Record<string, (typeof biographies)[number]> = Object.fromEntries(biographies.map((b) => [b.id, b]));
export { biographies, biographyTasks, DERIVATIONS, derivationTasks };
export { assessments, domains, domainById, countTopics };
export const projects: Project[] = allProjects;
export const labs: Lab[] = allLabs;
export const paperById: Record<string, Paper> = Object.fromEntries(allPapers.map((p) => [p.id, p]));
export const projectById: Record<string, Project> = Object.fromEntries(projects.map((p) => [p.id, p]));
export const labById: Record<string, Lab> = Object.fromEntries(labs.map((l) => [l.id, l]));
export const assessmentByConcept: Record<string, Assessment> = Object.fromEntries(assessments.map((a) => [a.conceptId, a]));

export interface SearchItem { id: string; kind: string; title: string; description: string; href: string; keywords: string; }
export const searchIndex: SearchItem[] = [
  ...concepts.map((c) => ({ id: c.id, kind: "Concept", title: c.title, description: c.summary, href: conceptHref(c), keywords: [c.domainId, c.field, c.subfield, c.module, c.topic, ...(c.tags ?? [])].join(" ") })),
  ...allProjects.map((p) => ({ id: p.id, kind: "Project", title: p.title, description: p.problem, href: `/projects/${p.id}`, keywords: [p.domainId, ...p.objectives].join(" ") })),
  ...DERIVATIONS.map((d) => ({ id: d.id, kind: "Derivation", title: d.title, description: d.statement, href: `/derivations/${d.id}`, keywords: [d.domainId, d.type, ...d.tags].join(" ") })),
  ...biographies.map((b) => ({ id: b.id, kind: "Biography", title: b.name, description: b.headline, href: `/biographies/${b.id}`, keywords: b.domains.join(" ") + " " + b.focus + " " + b.lesson })),
  ...allPapers.map((p) => ({ id: p.id, kind: "Paper", title: p.title, description: `${p.authors} · ${p.year} · ${p.venue}`, href: `/papers/${p.id}`, keywords: [p.sequence, ...p.domains, p.analysis.contribution].join(" ") })),
  ...labs.map((l) => ({ id: l.id, kind: "Lab", title: l.title, description: l.objective, href: `/labs/${l.id}`, keywords: [l.domainId, ...l.instructions].join(" ") })),
  ...domains.map((d) => ({ id: d.id, kind: "Domain", title: d.title, description: d.description, href: `/domain/${d.id}`, keywords: [d.title, ...walkTopics(d).map((t) => t.title)].join(" ") })),
];

export function search(q: string, limit = 60): SearchItem[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex
    .map((i) => {
      const hay = `${i.title} ${i.description} ${i.keywords}`.toLowerCase();
      const score = terms.reduce((n, t) => n + (hay.includes(t) ? (i.title.toLowerCase().includes(t) ? 3 : 1) : 0), 0);
      return { i, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.i);
}

export function conceptCountForDomain(domainId: string) {
  return concepts.filter((c) => c.domainId === domainId).length;
}

export function domainHref(domainId: string) {
  return `/domain/${domainId}`;
}
