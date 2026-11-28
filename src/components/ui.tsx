"use client";

import React from "react";
import Link from "next/link";
import type { LearningState } from "@/lib/types";
import { LEARNING_STATES, STATE_LABELS } from "@/lib/types";
import { useStore } from "@/lib/store";
import { nextStates, stateLabel } from "@/lib/planner";

export function PageHeader({ eyebrow, title, description, aside }: { eyebrow?: string; title: string; description?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <div className="label mb-2">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100 md:text-3xl">{title}</h1>
        {description && <div className="mt-3 text-sm leading-6 text-muted [&_p]:my-0">{description}</div>}
      </div>
      {aside}
    </div>
  );
}

export function Bar({ value, color = "#58e1c4" }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-panel2">
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}

export function StateMenu({ taskId, compact = false }: { taskId: string; compact?: boolean }) {
  const { state, hydrated, setTaskState } = useStore();
  const current = hydrated ? state.taskStates[taskId] : undefined;
  const [open, setOpen] = React.useState(false);
  const color = current === "mastered" ? "text-accent border-accent/40 bg-accent/10" : current && current !== "not_started" ? "text-accent2 border-accent2/40 bg-accent2/10" : "";
  return (
    <div className="relative inline-block">
      <button className={`chip ${color} ${compact ? "px-1.5 py-0.5 text-[10px]" : ""}`} onClick={() => setOpen(!open)} disabled={!hydrated}>
        {stateLabel(current)} <span className="opacity-50">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-56 rounded-lg border border-line bg-panel2 p-1 shadow-2xl">
          {LEARNING_STATES.map((s: LearningState) => (
            <button key={s} onClick={() => { setTaskState(taskId, s); setOpen(false); }}
              className={`block w-full rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-line/60 ${current === s ? "text-accent" : "text-slate-300"}`}>
              {STATE_LABELS[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdvanceButton({ taskId }: { taskId: string }) {
  const { state, hydrated, setTaskState } = useStore();
  const current = hydrated ? state.taskStates[taskId] : undefined;
  const next = nextStates(current)[0];
  if (!next) return <span className="chip text-accent">✓ Mastered</span>;
  return <button className="btn-primary" disabled={!hydrated} onClick={() => setTaskState(taskId, next)}>Mark {STATE_LABELS[next]} →</button>;
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card p-4">
      <div className="label">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-100">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-slate-500">{hint}</div>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mr-1.5 text-slate-700">/</span>}
          {it.href ? <Link href={it.href}>{it.label}</Link> : <span className="text-slate-300">{it.label}</span>}
        </span>
      ))}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return <div className="card p-10 text-center"><div className="text-sm text-slate-300">{title}</div>{hint && <div className="mt-2 text-xs text-muted">{hint}</div>}</div>;
}
