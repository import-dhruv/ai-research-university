import { allPapers } from "../src/content/index";
const counts: Record<string, number> = {};
for (const p of allPapers) counts[p.sequence] = (counts[p.sequence] ?? 0) + 1;
console.log(Object.entries(counts).filter(([,n])=>n<15).sort((a,b)=>a[1]-b[1]).map(([k,n])=>`${k}: ${n}`).join("\n"));
console.log("sequences", Object.keys(counts).length);
