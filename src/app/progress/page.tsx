"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Upload, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { tasks, domains } from "@/content";
import { PageHeader, Stat, Bar } from "@/components/ui";
import { domainProgress, weakAreas, retentionDue, buildPlan } from "@/lib/planner";
import { STATE_LABELS } from "@/lib/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ProgressPage() {
  const { state, hydrated, setState, reset } = useStore();
  const [msg, setMsg] = useState("");
  const progress = useMemo(() => (hydrated ? domainProgress(tasks, state) : {}), [state, hydrated]);
  const weak = useMemo(() => (hydrated ? weakAreas(tasks, state) : []), [state, hydrated]);
  const due = useMemo(() => (hydrated ? retentionDue(state) : []), [state, hydrated]);
  const plan = useMemo(() => (hydrated ? buildPlan(tasks, state, { days: 7 }) : []), [state, hydrated]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    if (hydrated) for (const s of Object.values(state.taskStates)) c[s] = (c[s] ?? 0) + 1;
    return c;
  }, [state, hydrated]);
  const review = (id: string) => {
    setState((p) => ({ ...p, reviews: p.reviews.map((r) => r.conceptId === id ? { ...r, due: new Date(Date.now() + r.intervalDays * 86400000 * 2).toISOString(), reps: r.reps + 1 } : r) }));
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "airu-progress.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => { try { setState({ ...state, ...JSON.parse(String(reader.result)) }); setMsg("Imported."); } catch { setMsg("Invalid JSON."); } };
    reader.readAsText(file);
  };

  return (
    <div>
      <PageHeader eyebrow="Progress & analytics" title="Measure evidence, not activity"
        description="Mastery is tracked separately from task completion. weak areas are inferred from where you have started but not passed. Spaced-repetition due dates come from assessment attempts." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Mastered" value={counts.mastered ?? 0} hint="full evidence + assessment" />
        <Stat label="In progress" value={(counts.currently_learning ?? 0) + (counts.theory_completed ?? 0) + (counts.implementation_completed ?? 0)} />
        <Stat label="Reviews due" value={due.length} hint="spaced repetition" />
        <Stat label="Planned this week" value={plan.reduce((n, d) => n + d.tasks.length, 0)} hint={`${plan.reduce((n, d) => n + d.minutes, 0)} min`} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-100">Schedule preferences</h2>
          <label className="mb-4 block text-[11px] text-muted">Available minutes per study day
            <input type="range" min="30" max="240" step="15" value={state.prefs.dailyMinutes} onChange={(e) => setState((p) => ({ ...p, prefs: { ...p.prefs, dailyMinutes: +e.target.value } }))} className="mt-2 block w-full" />
            <span className="font-mono text-slate-200">{state.prefs.dailyMinutes} min</span>
          </label>
          <label className="mb-4 block text-[11px] text-muted">Session length
            <select className="input mt-1" value={state.prefs.sessionMinutes} onChange={(e) => setState((p) => ({ ...p, prefs: { ...p.prefs, sessionMinutes: +e.target.value } }))}>
              {[25, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </select>
          </label>
          <div className="text-[11px] text-muted">Study days</div>
          <div className="mt-2 flex gap-1.5">{DAYS.map((d, i) => <button key={d} onClick={() => setState((p) => ({ ...p, prefs: { ...p.prefs, daysPerWeek: p.prefs.daysPerWeek.includes(i) ? p.prefs.daysPerWeek.filter((x) => x !== i) : [...p.prefs.daysPerWeek, i] } }))}
            className={`flex h-8 w-9 items-center justify-center rounded border text-[10px] ${state.prefs.daysPerWeek.includes(i) ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted"}`}>{d}</button>)}</div>
          <p className="mt-3 text-[11px] leading-5 text-muted">The planner never schedules more than your daily budget. Long tasks are split across days.</p>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-100">Weakness identification</h2>
          {weak.length ? weak.slice(0, 8).map((w) => <div key={w.domainId} className="mb-3">
            <div className="mb-1 flex justify-between text-[11px]"><span className="text-slate-300">{domains.find((d) => d.id === w.domainId)?.short ?? w.domainId}</span><span className="font-mono text-muted">{Math.round(w.ratio * 100)}% mastered · {w.inProgress} active</span></div>
            <Bar value={w.ratio * 100} color="#b8b8b8" />
          </div>) : <p className="text-[12px] text-muted">Start a few tasks to generate weakness analytics.</p>}
          <Link href="/tasks" className="mt-2 inline-block text-xs text-accent2">Schedule from weaknesses →</Link>
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">Domain coverage</h2>
          {domains.map((d) => { const p = progress[d.id]; const pct = p?.total ? p.mastered / p.total * 100 : 0;
            return <div key={d.id} className="mb-2.5"><div className="mb-1 flex justify-between text-[10px]"><span className="text-slate-400">{d.short}</span><span className="font-mono text-muted">{Math.round(pct)}%</span></div><Bar value={pct} color={d.color} /></div>; })}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-100">Retention queue</h2>
          {due.length ? due.map((r) => <div key={r.conceptId} className="mb-2 flex items-center justify-between rounded-lg border border-line px-3 py-2">
            <div className="min-w-0"><Link href={`/concept/${r.conceptId}`} className="truncate text-[12px] text-slate-200">{r.conceptId}</Link><div className="font-mono text-[9px] text-muted">{r.reps} reps · interval {r.intervalDays}d</div></div>
            <button className="btn px-2 py-1 text-[10px]" onClick={() => review(r.conceptId)}>Reviewed ✓</button>
          </div>) : <p className="text-[12px] text-muted">No reviews due. Complete an assessment to populate spaced repetition.</p>}
          <div className="mt-5 border-t border-line pt-4">
            <h3 className="mb-2 text-xs font-semibold text-slate-200">Task states</h3>
            <div className="flex flex-wrap gap-1.5">{Object.entries(counts).map(([k, v]) => <span key={k} className="chip">{STATE_LABELS[k as keyof typeof STATE_LABELS] ?? k}: {v}</span>)}</div>
          </div>
        </section>
      </div>

      <section className="card mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-100">Data control</h2>
        <p className="mb-4 max-w-2xl text-[11px] leading-5 text-muted">All progress and research data lives in this browser&apos;s localStorage. Export it to back it up or move machines. Import overwrites current state.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={exportData}><Download size={14} /> Export JSON</button>
          <label className="btn cursor-pointer"><Upload size={14} /> Import JSON<input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); }} /></label>
          <button className="btn-danger" onClick={() => { if (confirm("Delete all local progress and research notes?")) { reset(); setMsg("Reset complete."); } }}><RotateCcw size={14} /> Reset</button>
          {msg && <span className="self-center text-[11px] text-accent">{msg}</span>}
        </div>
      </section>
    </div>
  );
}
