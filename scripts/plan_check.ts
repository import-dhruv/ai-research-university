import { tasks } from "../src/content/index";
import { buildPlan } from "../src/lib/planner";
const state: any = { version: 1, displayName: "", taskStates: {}, taskNotes: {}, evidence: {}, assessmentScores: {}, reviews: [], notes: [], experiments: [], paperNotes: [], ideas: [], portfolio: [], prefs: { dailyMinutes: 90, daysPerWeek: [1, 2, 3, 4, 5], sessionMinutes: 45 }, onboarded: false };
const plan = buildPlan(tasks, state, { days: 7 });
console.log("days", plan.length, "first", plan[0]?.date, plan[0]?.minutes, plan[0]?.tasks.length, plan[0]?.tasks.map((t) => t.title).slice(0, 3));
