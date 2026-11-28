import { concepts, resolveConceptId } from "../src/content/index";
import { slug } from "../src/content/domains";
const ids = new Set(concepts.map((c) => c.id));
const bySlug = new Map(concepts.map((c) => [slug(c.title), c.id]));
let missing = 0;
for (const c of concepts) {
  for (const p of [...c.prerequisites, ...c.related]) {
    if (!ids.has(resolveConceptId(p))) { missing++; console.log(`${c.id} -> ${p}`); }
  }
}
console.log("missing links:", missing);
