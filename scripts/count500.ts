import { papers500 } from "../src/content/papers_500";
console.log("papers500 exported:", papers500.length);
console.log("with real contribution:", papers500.filter(p=>p.analysis.contribution && !p.analysis.contribution.startsWith("Already")).length);
