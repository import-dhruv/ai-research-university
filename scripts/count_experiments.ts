import { EXPERIMENTS } from "../src/content/experiments";
const by: Record<string, number> = {};
for (const e of EXPERIMENTS) by[e.track] = (by[e.track] ?? 0) + 1;
console.log({ total: EXPERIMENTS.length, by, uniqueIds: new Set(EXPERIMENTS.map(e=>e.id)).size, uniqueTitles: new Set(EXPERIMENTS.map(e=>e.title)).size, crossField: EXPERIMENTS.filter(e=>e.crossField.length).length });
