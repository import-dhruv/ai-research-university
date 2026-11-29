import { DERIVATIONS, derivationTasks } from "../src/content/derivations";
console.log({ derivations: DERIVATIONS.length, tasks: derivationTasks.length, uniqueIds: new Set(DERIVATIONS.map(d=>d.id)).size, uniqueTitles: new Set(DERIVATIONS.map(d=>d.title)).size, experiments: DERIVATIONS.filter(d=>d.type==='experiment').length });
