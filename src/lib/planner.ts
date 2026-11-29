import type { LearningState, Task } from "@/lib/types";
import type { UserState } from "@/lib/store";
import { STATE_LABELS } from "@/lib/types";

const SATISFIED: LearningState[] = ["implementation_completed", "assessment_passed", "research_applied", "mastered"];

export function isSatisfied(s?: LearningState): boolean {
  return !!s && SATISFIED.includes(s);
}

export function isUnlocked(task: Task, tasks: Task[], state: UserState): boolean {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  return task.prerequisites.every((p) => {
    if (!byId.has(p)) return false; // broken prerequisite is never silently ignored
    return isSatisfied(state.taskStates[p]);
  });
}

export function blockedBy(task: Task, tasks: Task[], state: UserState): Task[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  return task.prerequisites
    .map((p) => byId.get(p))
    .filter((t): t is Task => !!t && !isSatisfied(state.taskStates[t.id]));
}

export const DIFFICULTY_RANK: Record<string, number> = {
  foundational: 0,
  intermediate: 1,
  advanced: 2,
  research: 3,
};

export interface PlannedDay {
  day: number;
  date: string;
  tasks: Task[];
  minutes: number;
}

/** Deterministic, dependency-respecting scheduler. No impossible daily loads. */
export function buildPlan(
  tasks: Task[],
  state: UserState,
  opts: { days?: number; start?: Date; includeDone?: boolean } = {},
): PlannedDay[] {
  const days = opts.days ?? 14;
  const start = opts.start ?? new Date();
  const budget = Math.max(15, state.prefs.dailyMinutes);
  const workingDays = state.prefs.daysPerWeek.length ? state.prefs.daysPerWeek : [0, 1, 2, 3, 4, 5, 6];
  const completed = new Set<string>();
  const remaining = new Map<string, number>();
  const pool = tasks.filter((t) => {
    const s = state.taskStates[t.id];
    if (opts.includeDone) return true;
    return !s || s === "not_started" || s === "ready_to_learn" || s === "currently_learning" || s === "theory_completed";
  });
  for (const t of pool) remaining.set(t.id, t.estMinutes);

  const plan: PlannedDay[] = [];
  let cursor = new Date(start);
  let dayNum = 0;
  while (dayNum < days) {
    if (workingDays.includes(cursor.getDay())) {
      dayNum++;
      let minutes = 0;
      const chosen: Task[] = [];
      // Greedy: pick the highest-priority unlocked task that fits the remaining budget.
      while (true) {
        const candidates = pool
          .filter((t) => (remaining.get(t.id) ?? 0) > 0)
          .filter((t) => t.prerequisites.every((p) => completed.has(p) || isSatisfied(state.taskStates[p])))
          .sort((a, b) => {
            const sa = state.taskStates[a.id] === "currently_learning" ? -1 : 0;
            const sb = state.taskStates[b.id] === "currently_learning" ? -1 : 0;
            const ranks: Record<string, number> = { lesson: 0, implementation: 1, derivation: 2, exercise: 2, debugging: 2, visualization: 3, experiment: 3, ablation: 4, benchmark: 5, reproduction: 5, optimization: 6, error_analysis: 6, project: 7, assessment: 8, paper: 9, reading: 10, research: 11 };
            const kindRank = (k: Task["kind"]) => ranks[k] ?? 12;
            return sa - sb || kindRank(a.kind) - kindRank(b.kind) || DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] || a.estMinutes - b.estMinutes;
          });
        const next = candidates.find((t) => budget - minutes > 0);
        if (!next) break;
        const spent = Math.min(remaining.get(next.id)!, budget - minutes);
        chosen.push(next);
        remaining.set(next.id, remaining.get(next.id)! - spent);
        if (remaining.get(next.id)! <= 0) completed.add(next.id);
        minutes += spent;
        if (minutes >= budget) break;
      }
      plan.push({ day: dayNum, date: cursor.toISOString().slice(0, 10), tasks: chosen, minutes });
    }
    cursor = new Date(cursor.getTime() + 86400000);
  }
  return plan;
}

export function domainProgress(tasks: Task[], state: UserState) {
  const groups: Record<string, { total: number; mastered: number; inProgress: number; minutes: number }> = {};
  for (const t of tasks) {
    const g = (groups[t.domainId] ??= { total: 0, mastered: 0, inProgress: 0, minutes: 0 });
    g.total++;
    const s = state.taskStates[t.id];
    if (s === "mastered") g.mastered++;
    if (s && s !== "not_started" && s !== "mastered") g.inProgress++;
    if (s === "mastered") g.minutes += t.estMinutes;
  }
  return groups;
}

export function weakAreas(tasks: Task[], state: UserState) {
  const p = domainProgress(tasks, state);
  return Object.entries(p)
    .map(([domainId, v]) => ({ domainId, ratio: v.total ? v.mastered / v.total : 0, ...v }))
    .filter((x) => x.inProgress > 0 || x.mastered > 0)
    .sort((a, b) => a.ratio - b.ratio);
}

export function retentionDue(state: UserState, conceptId?: string) {
  const now = Date.now();
  return state.reviews
    .filter((r) => !conceptId || r.conceptId === conceptId)
    .filter((r) => new Date(r.due).getTime() <= now)
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function stateLabel(s?: LearningState) {
  return s ? STATE_LABELS[s] : STATE_LABELS.not_started;
}

export function nextStates(s?: LearningState): LearningState[] {
  const order = ["not_started", "ready_to_learn", "currently_learning", "theory_completed", "implementation_completed", "assessment_passed", "research_applied", "mastered"] as LearningState[];
  const i = s ? order.indexOf(s) : 0;
  return order.slice(i + 1);
}
