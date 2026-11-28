import { concepts, paperById } from "../src/content/index";
let n=0;
for (const c of concepts) for (const p of c.papers ?? []) if (!paperById[p]) { n++; console.log(c.id,'->',p); }
console.log('missing paper refs:',n);
