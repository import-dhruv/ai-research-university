import { biographies, paperById } from "../src/content/index";
let missing=0;
for (const b of biographies) for (const p of b.papers) if (!paperById[p]) { missing++; console.log(b.id,'->',p); }
console.log({ bios: biographies.length, missingPaperRefs: missing });
if (missing || biographies.length < 25) process.exit(1);
