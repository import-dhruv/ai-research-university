import { allPapers } from "../src/content/index";
for(const p of allPapers.filter(p=>/judge|MT-Bench|Chatbot Arena/i.test(p.title))) console.log(p.id,p.title);
