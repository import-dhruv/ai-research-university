import { tasks, practicalTasks, taskById } from "../src/content/index";
const ids = new Set<string>();
let dup = 0, dangling = 0;
for (const t of tasks) {
  if (ids.has(t.id)) { dup++; console.log("DUP", t.id); }
  ids.add(t.id);
  for (const p of t.prerequisites) if (!taskById[p]) { dangling++; console.log("DANGLING", t.id, "->", p); }
}
console.log({ total: tasks.length, practical: practicalTasks.length, unique: ids.size, duplicates: dup, dangling });
if (dup || dangling || practicalTasks.length !== 10000) process.exit(1);
