"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, CheckSquare2, Clock3, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { tasks, domains } from "@/content";
import { PageHeader, StateMenu, Bar } from "@/components/ui";
import { buildPlan, blockedBy, isSatisfied } from "@/lib/planner";
import type { LearningState, Task } from "@/lib/types";

type View = "today" | "week" | "month" | "all";

export default function TasksPage() {
  const { state, hydrated } = useStore();
  const [view, setView] = useState<View>("today");
  const [domain, setDomain] = useState("all");
  const [kind, setKind] = useState("all");
  const [show, setShow] = useState<string | null>(null);
  const [onlyReady, setOnlyReady] = useState(false);
  const plan = useMemo(() => (hydrated ? buildPlan(tasks, state, { days: 30 }) : []), [state, hydrated]);
  const visible = useMemo(() => {
    if (view === "all") return tasks;
    return plan.slice(0, view === "today" ? 1 : view === "week" ? 7 : 30).flatMap((d) => d.tasks);
  }, [view, plan]);

  const filtered = visible.filter((t) =>
    (domain === "all" || t.domainId === domain) && (kind === "all" || t.kind === kind) &&
    (!onlyReady || (hydrated ? isSatisfied(state.taskStates[t.id]) === false && blockedBy(t, tasks, state).length === 0 : true)));

  const done = hydrated ? Object.values(state.taskStates).filter((s) => s === "mastered").length : 0;
  const minutesToday = plan[0]?.minutes ?? 0;

  return (
    <div>
      <PageHeader eyebrow="Personal task engine" title="My Tasks"
        description="Every lesson, reading, lab, project, paper and assessment is an actionable task with explicit prerequisites and completion criteria. Advanced work stays locked until prerequisites are demonstrated."
        aside={<div className="text-right"><div className="text-2xl font-semibold text-accent">{done}<span className="text-sm text-muted"> / {tasks.length}</span></div><div className="text-[11px] text-muted">mastered</div></div>} />

      <div className="card mb-5 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["today", "week", "month", "all"] as View[]).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`chip capitalize ${view === v ? "border-accent/50 text-accent" : ""}`}>{v === "today" ? "Daily list" : v === "week" ? "Weekly plan" : v === "month" ? "Monthly milestones" : "All tasks"}</button>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-line sm:block" />
          <select className="input w-auto py-1 text-[11px]" value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}
          </select>
          <select className="input w-auto py-1 text-[11px]" value={kind} onChange={(e) => setKind(e.target.value)}>
            {["all", "lesson", "reading", "exercise", "implementation", "experiment", "project", "assessment", "paper", "research"].map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <button onClick={() => setOnlyReady(!onlyReady)} className={`chip ${onlyReady ? "border-accent/50 text-accent" : ""}`}>Ready only</button>
          <span className="ml-auto font-mono text-[11px] text-muted">{minutesToday} min today · {filtered.length} shown</span>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((t) => <TaskRow key={t.id} task={t} expanded={show === t.id} onToggle={() => setShow(show === t.id ? null : t.id)} />)}
        {!filtered.length && <div className="card p-10 text-center text-sm text-muted">No tasks match these filters.</div>}
      </div>
    </div>
  );
}

function TaskRow({ task, expanded, onToggle }: { task: Task; expanded: boolean; onToggle: () => void }) {
  const { state, hydrated } = useStore();
  const blockers = hydrated ? blockedBy(task, tasks, state) : [];
  const locked = blockers.length > 0;
  const s = hydrated ? state.taskStates[task.id] : undefined;
  const d = domains.find((x) => x.id === task.domainId);
  return (
    <div className={`card overflow-hidden ${locked ? "opacity-70" : ""}`}>
      <button onClick={onToggle} className="flex w-full items-start gap-3 p-4 text-left">
        <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${s === "mastered" ? "border-accent/50 bg-accent/15 text-accent" : "border-line bg-panel2 text-muted"}`}>
          {locked ? <Lock size={12} /> : s === "mastered" ? <CheckSquare2 size={13} /> : <Clock3 size={12} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-[13px] font-medium text-slate-100">{task.title}</span>
            <span className="chip">{task.kind}</span><span className="chip">{task.difficulty}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[10px] text-muted">
            <span>{d?.short ?? task.domainId}</span><span>{task.estMinutes} min</span><span>{task.prerequisites.length} prerequisites</span>
          </div>
          {locked && <div className="mt-2 text-[11px] text-warn">Locked by: {blockers.slice(0, 3).map((b) => b.title).join(" · ")}</div>}
        </div>
        <StateMenu taskId={task.id} />
      </button>
      {expanded && (
        <div className="border-t border-line px-4 py-4 text-[12px] leading-6 text-slate-300">
          <div className="grid gap-4 md:grid-cols-2">
            <div><div className="label mb-1">Instructions</div><p>{task.instructions}</p>
              <div className="label mb-1 mt-4">Learning outcomes</div><ul className="list-disc pl-5 text-muted">{task.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul></div>
            <div><div className="label mb-1">Deliverable</div><p>{task.deliverable}</p>
              <div className="label mb-1 mt-4">Completion criteria</div><ul className="list-disc pl-5 text-muted">{task.completionCriteria.map((o, i) => <li key={i}>{o}</li>)}</ul>
              <div className="label mb-1 mt-4">Validation</div><p className="text-muted">{task.validation}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="label mr-2 mt-2">Resources</div>
            {task.resources.map((r, i) => r.startsWith("http") ? <a key={i} href={r} target="_blank" rel="noreferrer" className="chip hover:border-accent/50">{r}</a>
              : <Link key={i} href={r} className="chip hover:border-accent/50">{r}</Link>)}
            {task.relatedConcepts.slice(0, 5).map((c) => <Link key={c} href={`/concept/${c}`} className="chip hover:border-accent/50">{c}</Link>)}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Bar value={s === "mastered" ? 100 : s ? 40 : 0} />
            {task.href && <Link href={task.href} className="btn shrink-0">Open →</Link>}
          </div>
        </div>
      )}
    </div>
  );
}
