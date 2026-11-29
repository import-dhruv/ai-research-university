import { researchProjects } from "../src/content/projects_research";
console.log({ count: researchProjects.length, uniqueIds: new Set(researchProjects.map(p=>p.id)).size, uniqueTitles: new Set(researchProjects.map(p=>p.title)).size });
