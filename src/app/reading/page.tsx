"use client";

import Link from "next/link";
import { useState } from "react";
import { papers, domains } from "@/content";
import { useStore } from "@/lib/store";
import { PageHeader, Bar } from "@/components/ui";

export default function ReadingPage() {
  const { state, hydrated } = useStore();
  const [active, setActive] = useState(0);
  const sequences = Array.from(new Set(papers.map((p) => p.sequence))).sort();
  const seq = sequences[active] ?? sequences[0];
  const list = papers.filter((p) => p.sequence === seq).sort((a, b) => a.readingOrder - b.readingOrder);
  const totalRead = hydrated ? list.filter((p) => state.taskStates[`paper-${p.id}`] === "mastered").length : 0;
  const allQueued = hydrated ? state.paperNotes.length : 0;

  return (
    <div>
      <PageHeader eyebrow="Reading library" title="Structured reading sequences"
        description="Work through one sequence at a time. Each paper produces a structured analysis in the Research Workspace, a reproduction task in Experiments, and a paper-reading milestone in My Tasks." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
        <div className="card h-fit p-3">
          <div className="label px-2 py-2">Sequences</div>
          {sequences.map((s, i) => {
            const ps = papers.filter((p) => p.sequence === s);
            const read = hydrated ? ps.filter((p) => state.taskStates[`paper-${p.id}`] === "mastered").length : 0;
            return <button key={s} onClick={() => setActive(i)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${i === active ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}>
              <div className="text-[12px] leading-4">{s}</div>
              <div className="mt-1 font-mono text-[9px] text-muted">{read}/{ps.length} read</div>
            </button>;
          })}
        </div>
        <div>
          <div className="card mb-4 p-5">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold text-slate-100">{seq}</h2><span className="font-mono text-[11px] text-muted">{totalRead}/{list.length} milestones</span></div>
            <div className="mt-3"><Bar value={list.length ? totalRead / list.length * 100 : 0} /></div>
            <p className="mt-3 text-[11px] leading-5 text-muted">Recommended cadence: one paper per 2–3 study sessions. After each paper, write its 16-field analysis and one falsifiable follow-up experiment before moving on.</p>
          </div>
          <div className="space-y-2">
            {list.map((p) => (
              <div key={p.id} className="card-hover flex items-start gap-3 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-panel2 font-mono text-[11px] text-accent">{p.readingOrder}</span>
                <div className="min-w-0 flex-1">
                  <Link href={`/papers/${p.id}`} className="text-[13px] text-slate-100 hover:text-accent">{p.title}</Link>
                  <div className="mt-1 text-[11px] text-muted">{p.authors} · {p.year} · {p.venue}</div>
                  <div className="mt-1 font-mono text-[10px] text-slate-500">{hydrated ? `${state.paperProgress[p.id]?.completed?.length ?? 0}/14 stages` : "14 stages"}</div>
                </div>
                <Link href={`/papers/${p.id}/study`} className="btn shrink-0 px-2 py-1 text-[10px]">Study →</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card mt-6 p-5 text-xs text-muted">Papers queued in workspace: <span className="font-mono text-slate-200">{allQueued}</span> · <Link href="/workspace?tab=papers">Open paper workspace →</Link> · Domains represented: {new Set(papers.flatMap((p) => p.domains)).size}</div>
    </div>
  );
}
