import { concepts } from "../src/content/index";
import { scoreConcept, HAND_AUTHORED_IDS } from "../src/lib/quality";
import { referenceLessons, REFERENCE_CONCEPT_SLUGS } from "../src/content/referenceLessons";
import { auditPrerequisites } from "../src/lib/prerequisites";

const reports = concepts.map((c) => ({ c, r: scoreConcept(c) }));
const authored = reports.filter((x) => x.r.verdict === "hand_authored");
const templates = reports.filter((x) => x.r.verdict === "generated_template");
const outlined = reports.filter((x) => x.r.verdict === "outlined");
const avgAuthored = authored.length
  ? Math.round(authored.reduce((n, x) => n + x.r.score, 0) / authored.length)
  : 0;
const prereq = auditPrerequisites(concepts);

console.log({
  concepts: concepts.length,
  handAuthored: authored.length,
  generatedTemplates: templates.length,
  outlined: outlined.length,
  averageAuthoredStructuralScore: avgAuthored,
  referenceLessons: referenceLessons.length,
  referenceConcepts: REFERENCE_CONCEPT_SLUGS.length,
  prerequisiteCycles: prereq.cycles.length,
  missingPrerequisites: prereq.missing.length,
});

const failures: string[] = [];
if (authored.length < HAND_AUTHORED_IDS.size) failures.push("a hand-authored concept is missing from the registry");
if (referenceLessons.length < 4) failures.push("reference studies dropped below 4");
if (REFERENCE_CONCEPT_SLUGS.length < 9) failures.push("hand-authored reference concepts dropped below 9");
if (prereq.cycles.length > 0) failures.push(`prerequisite graph has ${prereq.cycles.length} cycle(s)`);
if (authored.some((x) => x.r.template)) failures.push("a hand-authored page was detected as a template");

if (failures.length) {
  console.error("QUALITY GATE FAILED");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("Quality gate passed: authorship is explicit, templates are labelled, prerequisite graph is acyclic.");
