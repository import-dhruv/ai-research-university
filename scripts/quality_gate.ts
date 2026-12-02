import { concepts } from "../src/content/index";
import { scoreConcept } from "../src/lib/quality";
import { referenceLessons, REFERENCE_CONCEPT_SLUGS } from "../src/content/referenceLessons";
const reports = concepts.map((c) => ({ c, r: scoreConcept(c) }));
const reviewed = reports.filter((x) => x.r.verdict === "reference").length;
const needsReview = reports.filter((x) => x.r.verdict === "needs_review").length;
const avg = Math.round(reports.reduce((n,x)=>n+x.r.score,0)/reports.length);
console.log({ concepts: concepts.length, reviewed, needsReview, averageScore: avg, referenceLessons: referenceLessons.length, reviewedConcepts: REFERENCE_CONCEPT_SLUGS.length });
if (referenceLessons.length < 4 || REFERENCE_CONCEPT_SLUGS.length !== 6) process.exit(1);
