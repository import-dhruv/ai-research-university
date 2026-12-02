"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Target } from "lucide-react";
import { useStore } from "@/lib/store";
import { concepts, domains, projects, papers, tasks, practicalTasks, labs, deepConcepts, biographies } from "@/content";
import { Bar, PageHeader, Stat } from "@/components/ui";
import { HAND_AUTHORED_IDS } from "@/lib/quality";
import { buildPlan, domainProgress, retentionDue, isUnlocked, stateLabel } from "@/lib/planner";
import { DomainIcon } from "@/components/Shell";

const PROMPTS = [
  "What assumption would have to be false for your current model of this concept to break?",
  "Can you reconstruct the result from simpler principles without looking at the derivation?",
  "What experiment would falsify the claim you just accepted?",
  "Where does the computational cost actually go — in memory traffic or in arithmetic?",
  "What is the simplest baseline that could plausibly work, and why might it fail?",
  "Which part of this result is theorem, which is heuristic, and which is empirical observation?",
  "What changes if you remove the smoothness / independence / stationarity assumption?",
  "What would you measure to distinguish two competing explanations?",
];

export default function Dashboard() {
  const { state, hydrated } = useStore();
  const plan = useMemo(() => (hydrated ? buildPlan(tasks, state, { days: 7 }) : []), [state, hydrated]);
  const progress = useMemo(() => (hydrated ? domainProgress(tasks, state) : {}), [state, hydrated]);
  const due = useMemo(() => (hydrated ? retentionDue(state) : []), [state, hydrated]);
  const done = hydrated ? Object.values(state.taskStates).filter((s) => s === "mastered").length : 0;
  const dailyMinutes = hydrated ? state.prefs.dailyMinutes : 90;
  const statusOf = (id: string) => hydrated ? stateLabel(state.taskStates[id]) : "Not started";
  const prompt = PROMPTS[new Date().getDate() % PROMPTS.length];
  const today = plan[0];

  return (
    <div>
      <PageHeader eyebrow="Research operating system" title="Good day. What will you derive today?"
        description="A sequenced path from first principles to independent research. Progress is stored locally in this browser; no account is required to begin."
        aside={<div className="flex gap-2"><Link href="/start" className="btn">Start the core path <ArrowRight size={15} /></Link><Link href="/tasks" className="btn-primary">Open my tasks <ArrowRight size={15} /></Link></div>} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Concept nodes" value={concepts.length} hint={`${concepts.filter((c) => HAND_AUTHORED_IDS.has(c.id)).length} hand-authored · ${deepConcepts.length - concepts.filter((c) => HAND_AUTHORED_IDS.has(c.id)).length} templates`} />
        <Stat label="Projects" value={projects.length} hint="levels 1–5, real deliverables" />
        <Stat label="Papers analyzed" value={papers.length} hint="structured reading sequences" />
        <Stat label="Tasks mastered" value={done} hint={`of ${tasks.length.toLocaleString()} · ${practicalTasks.length.toLocaleString()} practical`} />
      </div>

      <section className="card mt-6 p-5">
        <div className="label mb-2">The research learning loop</div>
        <h2 className="text-base font-semibold text-foreground">What you will actually be able to do</h2>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {["Understand", "Derive", "Visualize", "Implement", "Experiment", "Break", "Reproduce", "Extend", "Demonstrate"].map((s, i) => (
            <div key={s} className="rounded-md border border-border bg-secondary/40 p-3">
              <div className="font-mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</div>
              <div className="mt-1 text-[12px] font-medium text-foreground">{s}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-[12px] leading-6 text-muted-foreground">Start with a hand-authored reference lesson — a topic actually taught, derived and implemented — before exploring the broader generated curriculum, which is labelled with quality scores and review status.</p>
        <Link href="/reference" className="btn mt-4">Open 10 reference lessons →</Link>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <div><div className="label">Today&apos;s session</div><h2 className="mt-1 text-lg font-semibold text-slate-100">{today?.minutes ?? 0} min · {today?.tasks.length ?? 0} tasks</h2></div>
            <Clock3 size={18} className="text-muted" />
          </div>
          <p className="mt-2 text-xs text-muted">Generated from your prerequisites and available time ({dailyMinutes} min/day). Change this in Progress & Analytics.</p>
          <div className="mt-4 space-y-2">
            {today?.tasks.length ? today.tasks.slice(0, 5).map((t) => (
              <Link key={t.id} href={t.href ?? "/tasks"} className="flex items-start gap-3 rounded-lg border border-line bg-panel2/60 p-3 hover:border-slate-600">
                <span className="mt-0.5 rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] text-accent">{t.kind}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-slate-200">{t.title}</span><span className="text-[11px] text-muted">{t.estMinutes} min · {t.difficulty}</span></span>
                <ArrowRight size={14} className="mt-1 text-muted" />
              </Link>
            )) : <div className="rounded-lg border border-dashed border-line p-6 text-center text-xs text-muted">Set your study time in Progress & Analytics to generate a plan.</div>}
          </div>
          <Link href="/tasks" className="mt-4 inline-flex items-center gap-1.5 text-xs text-accent2 hover:text-accent">View full sequenced plan <ArrowRight size={13} /></Link>
        </section>

        <section className="card p-5">
          <div className="label">First-principles prompt</div>
          <div className="mt-3 rounded-lg border border-accent/20 bg-accent/5 p-4 text-sm leading-6 text-slate-200">{prompt}</div>
          <p className="mt-3 text-xs text-muted">Write your answer in the Research Workspace → Research Notebook. A prompt you cannot answer is a weakness to schedule, not a page to re-read.</p>
          <Link href="/workspace?tab=notebook" className="mt-3 inline-flex items-center gap-1.5 text-xs text-accent2">Open notebook <ArrowRight size={13} /></Link>
        </section>

        <section className="card p-5">
          <div className="label">When motivation drops</div>
          {(() => { const b = biographies[new Date().getDate() % biographies.length]; return <>
            <h2 className="mt-2 text-base font-semibold text-slate-100">{b.name}</h2>
            <p className="mt-1 font-mono text-[10px] text-muted">{b.years} · {b.focus}</p>
            <p className="mt-3 text-[12px] leading-6 text-slate-300">{b.motivation}</p>
            <Link href={`/biographies/${b.id}`} className="mt-4 inline-flex items-center gap-1.5 text-xs text-accent2">Read the full story →</Link>
          </>; })()}
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2"><Target size={16} className="text-accent" /><h2 className="text-sm font-semibold text-slate-100">Domain progress</h2></div>
          <div className="space-y-3">
            {domains.slice(0, 8).map((d) => {
              const p = progress[d.id];
              const pct = p?.total ? Math.round((p.mastered / p.total) * 100) : 0;
              return (
                <Link key={d.id} href={`/domain/${d.id}`} className="block">
                  <div className="mb-1 flex items-center justify-between text-[11px]"><span className="text-slate-300">{d.short}</span><span className="font-mono text-muted">{p?.mastered ?? 0}/{p?.total ?? 0}</span></div>
                  <Bar value={pct} color={d.color} />
                </Link>
              );
            })}
          </div>
        </section>
        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2"><BookOpen size={16} className="text-accent2" /><h2 className="text-sm font-semibold text-slate-100">Continue from where you stopped</h2></div>
          <div className="space-y-2">
            {deepConcepts.slice(0, 5).map((c) => (
              <Link key={c.id} href={`/concept/${c.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 hover:border-slate-600">
                <div className="min-w-0"><div className="truncate text-[13px] text-slate-200">{c.title}</div><div className="font-mono text-[10px] text-muted">{c.field} · {c.estMinutes} min</div></div>
                <span className="chip">{statusOf(`lesson-${c.id}`)}</span>
              </Link>
            ))}
          </div>
          <div className="mt-4 border-t border-line pt-3 text-[11px] text-muted">
            <CheckCircle2 size={12} className="mr-1 inline" /> Spaced repetition due: <span className="font-mono text-slate-300">{due.length}</span> · Labs available: <span className="font-mono text-slate-300">{labs.length}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
