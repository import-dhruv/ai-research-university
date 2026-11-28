import { papers, paperById, allPapers } from "../src/content/index";
const ids = new Set<string>(); let dup=0;
for (const p of allPapers) { if (ids.has(p.id)) { dup++; console.log("DUP",p.id); } ids.add(p.id); }
console.log({ total: allPapers.length, base: 80, extra: allPapers.length-80, unique: ids.size, duplicates: dup, sequences: new Set(allPapers.map(p=>p.sequence)).size });
const badFields = allPapers.filter((p) => !p.title || !p.authors || !p.year || !p.venue || !p.sequence || !p.analysis?.contribution);
console.log("incomplete analyses:", badFields.length);
if (dup || badFields.length || allPapers.length < 300) process.exit(1);
