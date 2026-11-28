"use client";

import Link from "next/link";
import { useState } from "react";
import { papers } from "@/content";
import { PageHeader, StateMenu } from "@/components/ui";

const SEQUENCES = Array.from(new Set(papers.map((p) => p.sequence))).sort();

export default function PapersPage() {
  const [sequence, setSequence] = useState("all");
  const [q, setQ] = useState("");
  const list = papers.filter((p) =>
    (sequence === "all" || p.sequence === sequence) &&
    (!q || `${p.title} ${p.authors} ${p.analysis.contribution}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <PageHeader eyebrow="Research paper library" title="Read papers as a sequence, not a pile"
        description="Each entry has the original problem, previous approaches, mathematical formulation, experimental setup, limitations, critique and reproduction tasks. Only verified papers with real sources are included."
        aside={<Link href="/reading" className="btn">Reading plan →</Link>} />
      <div className="card mb-5 flex flex-wrap gap-2 p-4">
        <input className="input max-w-[300px]" placeholder="Search papers…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-auto max-w-[320px] py-2 text-[12px]" value={sequence} onChange={(e) => setSequence(e.target.value)}>
          <option value="all">All reading sequences</option>{SEQUENCES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="ml-auto self-center font-mono text-[11px] text-muted">{list.length} papers</span>
      </div>
      <div className="space-y-8">
        {SEQUENCES.filter((s) => sequence === "all" || s === sequence).map((seq) => {
          const items = list.filter((p) => p.sequence === seq).sort((a, b) => a.readingOrder - b.readingOrder);
          if (!items.length) return null;
          return <section key={seq}>
            <div className="mb-3 flex items-center gap-3"><h2 className="text-sm font-semibold text-slate-100">{seq}</h2><span className="font-mono text-[10px] text-muted">{items.length} papers · read in order</span></div>
            <div className="space-y-2">
              {items.map((p) => (
                <div key={p.id} className="card-hover flex items-start gap-3 p-4">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-panel2 font-mono text-[10px] text-accent">{p.readingOrder}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/papers/${p.id}`} className="text-[13px] font-medium text-slate-100 hover:text-accent">{p.title}</Link>
                    <div className="mt-1 text-[11px] text-muted">{p.authors} · {p.year} · {p.venue}</div>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-slate-400">{p.analysis.contribution}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip">{p.category}</span><span className="chip">repro: {p.analysis.reproductionDifficulty}</span></div>
                  </div>
                  <StateMenu taskId={`paper-${p.id}`} compact />
                </div>
              ))}
            </div>
          </section>;
        })}
      </div>
    </div>
  );
}
