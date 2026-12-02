"use client";

import Link from "next/link";
import { useState } from "react";
import { labs } from "@/content";
import { PageHeader, StateMenu } from "@/components/ui";
import { VisualizerGallery } from "@/components/Visualizers";

const PAGE_SIZE = 24;

export default function LabsPage() {
  const [level, setLevel] = useState(0);
  const [q, setQ] = useState("");
  const [showViz, setShowViz] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const list = labs.filter((l) =>
    (level === 0 || l.level === level) &&
    (!q || `${l.title} ${l.objective} ${l.domainId}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader eyebrow="Practical engineering laboratory" title={`${labs.length} hands-on labs`}
        description="Micro-experiments → algorithm implementations → engineering systems → paper reproductions → original research. Every lab has verification checks, not just instructions."
        aside={<button className="btn" onClick={() => setShowViz(!showViz)}>{showViz ? "Hide" : "Show"} interactive visualizers</button>} />
      {showViz && <div className="mb-8"><VisualizerGallery /></div>}
      <div className="card mb-5 flex flex-wrap items-center gap-2 p-4">
        <input className="input max-w-sm" placeholder="Search labs by topic, skill or domain…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE_SIZE); }} />
        <div className="flex flex-wrap gap-1">{[0, 1, 2, 3, 4, 5].map((l) => (
          <button key={l} onClick={() => { setLevel(l); setLimit(PAGE_SIZE); }} className={`chip ${level === l ? "border-accent/50 text-accent" : ""}`}>{l === 0 ? "All levels" : `Level ${l}`}</button>
        ))}</div>
        <span className="ml-auto font-mono text-[11px] text-muted">{list.length} labs found</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map((l) => (
          <div key={l.id} className="card-hover flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="chip">L{l.level} · {l.domainId.replace(/-/g, " ")}</span>
              <StateMenu taskId={`lab-${l.id}`} compact />
            </div>
            <Link href={`/labs/${l.id}`} className="mt-3 text-[13px] font-semibold text-foreground hover:text-accent">{l.title}</Link>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted">{l.objective}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{l.checks.slice(0, 2).map((c, i) => <span key={i} className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">✓ {c.slice(0, 44)}</span>)}</div>
          </div>
        ))}
      </div>
      {list.length > limit && <div className="mt-6 text-center">
        <button className="btn" onClick={() => setLimit(limit + PAGE_SIZE)}>Show more ({list.length - limit} remaining)</button>
      </div>}
    </div>
  );
}
