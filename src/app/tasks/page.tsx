"use client";

import Link from "next/link";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckSquare2, Clock3, Lock, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { tasks, domains, practicalTasks } from "@/content";
import { PageHeader, StateMenu, Bar } from "@/components/ui";
import { buildPlan, blockedBy } from "@/lib/planner";
import type { Task } from "@/lib/types";

type View = "today" | "week" | "month" | "all";
type Scope = "all" | "practical" | "core";
const PAGE_SIZE = 25;
const ALL_KINDS = ["all", ...Array.from(new Set(tasks.map((t) => t.kind)))];

function TasksInner() {
  const params = useSearchParams();
  const { state, hydrated } = useStore();
  const [view, setView] = useState<View>("today");
  const [scope, setScope] = useState<Scope>("all");
  const [domain, setDomain] = useState("all");
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [show, setShow] = useState<string | null>(null);

  useEffect(() => {
    const open = params.get("open");
    if (open) { setShow(open); setView("all"); setScope("all"); setDomain("all"); setKind("all"); }
  }, [params]);

  const plan = useMemo(() => (hydrated ? buildPlan(tasks, state, { days: 30 }) : []), [state, hydrated]);
  const viewTasks = useMemo(() => {
    if (view === "all") return tasks;
    return plan.slice(0, view === "today" ? 1 : view === "week" ? 7 : 30).flatMap((d) => d.tasks);
  }, [view, plan]);

  const filtered = useMemo(() => viewTasks.filter((t) => {
    if (domain !== "all" && t.domainId !== domain) return false;
    const isPractical = t.id.startsWith("practical-") || t.id.startsWith("capstone-");
    if (scope === "practical" && !isPractical) return false;
    if (scope === "core" && isPractical) return false;
    if (kind !== "all" && t.kind !== kind) return false;
    if (query && !`${t.title} ${t.instructions}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }), [viewTasks, domain, scope, kind, query]);

  useEffect(() => { setPage(0); }, [view, scope, domain, kind, query]);

  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const pages = Math.ceil(filtered.length / PAGE_SIZE);
  const done = hydrated ? Object.values(state.taskStates).filter((s) => s === "mastered").length : 0;
  const minutesToday = plan[0]?.minutes ?? 0;

  return (
    <div>
      <PageHeader eyebrow="Personal task engine" title={`My Tasks · ${tasks.length.toLocaleString()} actionable steps`}
        description={`${practicalTasks.length.toLocaleString()} practical research-engineering tasks form 11-step chains per concept: implement → debug → experiment → ablation → benchmark → reproduce → visualize → failure → optimize → error analysis → novel variant. Advanced steps stay locked until earlier evidence is recorded.`}
        aside={<div className="text-right"><div className="text-2xl font-semibold text-accent">{done}<span className="text-sm text-muted"> / {tasks.length.toLocaleString()}</span></div><div className="text-[11px] text-muted">mastered</div></div>} />

      <div className="card mb-4 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {(["today", "week", "month", "all"] as View[]).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`chip capitalize ${view === v ? "border-accent/50 text-accent" : ""}`}>{v === "today" ? "Daily list" : v === "week" ? "Weekly plan" : v === "month" ? "Monthly milestones" : `Full library (${tasks.length.toLocaleString()})`}</button>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-line sm:block" />
          {(["practical", "core", "all"] as Scope[]).map((s) => (
            <button key={s} onClick={() => setScope(s)} className={`chip capitalize ${scope === s ? "border-accent2/50 text-accent2" : ""}`}>{s}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search size={13} className="absolute left-3 top-2.5 text-muted" />
            <input className="input py-1.5 pl-8 text-[12px]" placeholder="Filter tasks…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="input w-auto py-1.5 text-[11px]" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
          <select className="input w-auto py-1.5 text-[11px]" value={kind} onChange={(e) => setKind(e.target.value)}>{ALL_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select>
          <span className="ml-auto font-mono text-[11px] text-muted">{filtered.length.toLocaleString()} · {minutesToday} min today</span>
        </div>
      </div>

      <div className="space-y-3">
        {paged.map((t) => <TaskRow key={t.id} task={t} expanded={show === t.id} onToggle={() => setShow(show === t.id ? null : t.id)} />)}
        {!paged.length && <div className="card p-10 text-center text-sm text-muted">No tasks match these filters. Try “Full library” or clear the search.</div>}
      </div>

      {pages > 1 && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button className="btn" disabled={page === 0} onClick={() => { setPage(0); window.scrollTo({ top: 0 }); }}>« First</button>
        <button className="btn" disabled={page === 0} onClick={() => { setPage(page - 1); window.scrollTo({ top: 0 }); }}>← Previous</button>
        <span className="font-mono text-[11px] text-muted">page {page + 1} / {pages}</span>
        <button className="btn" disabled={page >= pages - 1} onClick={() => { setPage(page + 1); window.scrollTo({ top: 0 }); }}>Next →</button>
        <button className="btn" disabled={page >= pages - 1} onClick={() => { setPage(pages - 1); window.scrollTo({ top: 0 }); }}>Last »</button>
      </div>}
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
          </div>
        </div>
      )}
    </div>
  );
}

export default function TasksPage() {
  return <Suspense fallback={<div className="card p-8 text-muted">Loading tasks…</div>}><TasksInner /></Suspense>;
}
