import { allPapers } from "../src/content/index";
const counts: Record<string, number> = {};
for (const p of allPapers) counts[p.sequence] = (counts[p.sequence] ?? 0) + 1;
for (const k of ["AI for chemistry","AI for materials science","AI for mathematics","AI for physics","AI for biology","Scientific machine learning","Automated machine learning","Computer Vision"]) console.log(k, counts[k] ?? 0);
