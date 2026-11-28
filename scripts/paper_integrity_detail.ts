import { allPapers } from "../src/content/index";
const bad = allPapers.filter((p) => /^[A-Z]\.\s*et al\.|^Various$|^UM$|国家/.test(p.authors) || /\bet al\.,\s*\d{4}$/.test(p.authors) || /国家/.test(p.authors));
console.log("suspicious authors:", bad.length);
console.log(bad.slice(0, 12).map((p) => p.id + " | " + p.authors + " | " + p.title).join("\n"));
