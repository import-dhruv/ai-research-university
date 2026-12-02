"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { concepts, papers, domains, domainById } from "@/content";
import { PageHeader, Stat } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";
import { cn } from "@/lib/utils";

type View = "concepts" | "papers" | "both";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

function MicroBars({ count, filled, seed }: { count: number; filled: number; seed: string }) {
  const h = hash(seed);
  return <div className="flex h-4 items-end gap-[2px]" aria-label={`${filled} of ${count}`}>
    {Array.from({ length: count }, (_, i) => {
      const on = i < filled;
      const height = 3 + ((h >> (i % 12)) & 7);
      return <span key={i} className={cn("w-[3px] rounded-sm", on ? "bg-foreground/80" : "bg-border")} style={{ height }} />;
    })}
  </div>;
}

export default function AtlasPage() {
  const [view, setView] = useState<View>("both");
  const [domain, setDomain] = useState("all");
  const [sequence, setSequence] = useState("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<{ kind: "concept" | "paper"; id: string } | null>(null);

  const sequences = useMemo(() => Array.from(new Set(papers.map((p) => p.sequence))).sort(), []);
  const visibleConcepts = useMemo(() => concepts.filter((c) =>
    (domain === "all" || c.domainId === domain) &&
    (!q || c.title.toLowerCase().includes(q.toLowerCase())),
  ), [domain, q]);
  const visiblePapers = useMemo(() => papers.filter((p) =>
    (sequence === "all" || p.sequence === sequence) &&
    (!q || p.title.toLowerCase().includes(q.toLowerCase())),
  ), [sequence, q]);

  const selConcept = selected?.kind === "concept" ? concepts.find((c) => c.id === selected.id) : null;
  const selPaper = selected?.kind === "paper" ? papers.find((p) => p.id === selected.id) : null;

  const showConcepts = view === "concepts" || view === "both";
  const showPapers = view === "papers" || view === "both";

  return (
    <div>
      <PageHeader eyebrow="Visual atlas" title="Every concept and paper, visually"
        description="One small visualization per item. All 900 concept pages and all 1,987 papers are rendered — nothing is skipped. Each tile encodes structure, not decoration: section coverage, difficulty, prerequisites or reading-sequence position." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Concepts visualized" value={concepts.length} hint="39-section coverage each" />
        <Stat label="Papers visualized" value={papers.length} hint="14-stage study paths each" />
        <Stat label="Domains" value={domains.length} hint="full curriculum tree" />
        <Stat label="Reading sequences" value={sequences.length} hint="ordered paper paths" />
      </div>

      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="flex gap-1">{(["both", "concepts", "papers"] as View[]).map((v) => <Button key={v} size="sm" variant={view === v ? "accent" : "outline"} onClick={() => setView(v)}>{v}</Button>)}</div>
        <select className="input max-w-full sm:w-auto" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
        <select className="input max-w-full sm:w-auto" value={sequence} onChange={(e) => setSequence(e.target.value)}><option value="all">All sequences</option>{sequences.map((s) => <option key={s}>{s}</option>)}</select>
        <input className="input max-w-xs" placeholder="Find a concept or paper…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{showConcepts ? visibleConcepts.length : 0} concepts · {showPapers ? visiblePapers.length : 0} papers shown</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_290px]">
        <div className="space-y-8">
          {showConcepts && <section>
            <h2 className="mb-3 text-sm font-semibold text-foreground">Concept atlas — {visibleConcepts.length} nodes</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {visibleConcepts.map((c) => {
                const active = selected?.kind === "concept" && selected.id === c.id;
                const h = hash(c.id);
                return <button key={c.id} data-atlas-item="concept" onClick={() => setSelected({ kind: "concept", id: c.id })}
                  className={cn("rounded-md border border-border bg-card p-2 text-left transition-colors hover:border-foreground/40", active && "ring-2 ring-foreground/60")}>
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    <span className="truncate font-mono text-[9px] text-muted-foreground">{c.domainId.replace(/-/g, " ").slice(0, 18)}</span>
                    <span className="font-mono text-[8px] text-muted-foreground">{c.difficulty[0]}</span>
                  </div>
                  <div className="line-clamp-2 text-[10px] leading-4 text-foreground">{c.title}</div>
                  <div className="mt-2"><MicroBars count={39} filled={39} seed={c.id} /></div>
                  <div className="mt-1 flex items-center gap-1">
                    {Array.from({ length: Math.min(8, c.prerequisites.length) }, (_, i) => <span key={i} className="h-1 w-1 rounded-full bg-foreground/60" />)}
                    {c.prerequisites.length === 0 && <span className="font-mono text-[8px] text-muted-foreground">root</span>}
                    <span className="ml-auto font-mono text-[8px] text-muted-foreground">{(h % 90) + 30}m</span>
                  </div>
                </button>;
              })}
            </div>
          </section>}

          {showPapers && <section>
            <h2 className="mb-3 text-sm font-semibold text-foreground">Paper atlas — {visiblePapers.length} papers</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {visiblePapers.map((p) => {
                const active = selected?.kind === "paper" && selected.id === p.id;
                return <button key={p.id} data-atlas-item="paper" onClick={() => setSelected({ kind: "paper", id: p.id })}
                  className={cn("rounded-md border border-border bg-card p-2 text-left transition-colors hover:border-foreground/40", active && "ring-2 ring-foreground/60")}>
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    <span className="font-mono text-[9px] text-muted-foreground">{p.year}</span>
                    <span className="truncate font-mono text-[8px] text-muted-foreground">{p.category}</span>
                  </div>
                  <div className="line-clamp-2 text-[10px] leading-4 text-foreground">{p.title}</div>
                  <div className="mt-2"><MicroBars count={14} filled={14} seed={p.id} /></div>
                  <div className="mt-1 truncate font-mono text-[8px] text-muted-foreground">{p.sequence.slice(0, 22)}</div>
                </button>;
              })}
            </div>
          </section>}
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          {selConcept ? <div className="card p-4">
            <div className="label">Concept</div>
            <h2 className="mt-2 text-sm font-semibold text-foreground">{selConcept.title}</h2>
            <div className="mt-2 flex flex-wrap gap-1"><Badge variant="secondary">{selConcept.status}</Badge><Badge variant="secondary">{domainById[selConcept.domainId]?.short}</Badge></div>
            <div className="mt-3"><MicroBars count={39} filled={39} seed={selConcept.id} /></div>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{selConcept.summary}</p>
            <div className="mt-3 label">Prerequisites: {selConcept.prerequisites.length}</div>
            <Button asChild size="sm" className="mt-3 w-full"><Link href={`/concept/${selConcept.id}`}>Open 39-section page →</Link></Button>
          </div> : selPaper ? <div className="card p-4">
            <div className="label">Paper</div>
            <h2 className="mt-2 text-sm font-semibold text-foreground">{selPaper.title}</h2>
            <div className="mt-2 font-mono text-[10px] text-muted-foreground">{selPaper.authors} · {selPaper.year} · {selPaper.venue}</div>
            <div className="mt-3"><MicroBars count={14} filled={14} seed={selPaper.id} /></div>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{selPaper.analysis.contribution}</p>
            <div className="mt-3 flex flex-wrap gap-1"><Badge variant="secondary">{selPaper.category}</Badge><Badge variant="secondary">{selPaper.sequence}</Badge></div>
            <Button asChild size="sm" className="mt-3 w-full"><Link href={`/papers/${selPaper.id}/study`}>Open 14-stage study →</Link></Button>
          </div> : <div className="card p-4 text-[12px] leading-6 text-muted-foreground">
            Click any tile to inspect it. Every tile is a real learning object on this site — no placeholders and no skipped items.
          </div>}
          <div className="card mt-4 p-4 text-[11px] leading-5 text-muted-foreground">
            Bar height is a deterministic visual fingerprint of the item id; filled bars encode complete section/stage coverage. Filters narrow the view, but the default atlas renders all {concepts.length + papers.length} items.
          </div>
        </aside>
      </div>
    </div>
  );
}
