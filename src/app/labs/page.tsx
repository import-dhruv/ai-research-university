"use client";

import Link from "next/link";
import { useState } from "react";
import { labs, domains } from "@/content";
import { PageHeader, StateMenu } from "@/components/ui";
import { VisualizerGallery } from "@/components/Visualizers";

export default function LabsPage() {
  const [level, setLevel] = useState(0);
  const [showViz, setShowViz] = useState(false);
  const list = labs.filter((l) => !level || l.level === level);
  return (
    <div>
      <PageHeader eyebrow="Practical engineering laboratory" title={`${labs.length} hands-on labs`}
        description="Micro-experiments → algorithm implementations → engineering systems → paper reproductions → original research. Every lab has verification checks, not just instructions."
        aside={<button className="btn" onClick={() => setShowViz(!showViz)}>{showViz ? "Hide" : "Show"} interactive visualizers</button>} />
      {showViz && <div className="mb-8"><VisualizerGallery /></div>}
      <div className="mb-5 flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4, 5].map((l) => <button key={l} onClick={() => setLevel(l)} className={`chip ${level === l ? "border-accent/50 text-accent" : ""}`}>{l === 0 ? "All levels" : `Level ${l}`}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((l) => (
          <div key={l.id} className="card-hover flex flex-col p-4">
            <div className="flex items-start justify-between gap-2"><span className="chip">L{l.level} · {domains.find((d) => d.id === l.domainId)?.short ?? l.domainId}</span><StateMenu taskId={`lab-${l.id}`} compact /></div>
            <Link href={`/labs/${l.id}`} className="mt-3 text-[13px] font-semibold text-slate-100 hover:text-accent">{l.title}</Link>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted">{l.objective}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{l.checks.slice(0, 2).map((c, i) => <span key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">✓ {c.slice(0, 46)}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
