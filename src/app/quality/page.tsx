"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { concepts } from "@/content";
import { scoreConcept, QUALITY_DIMENSIONS } from "@/lib/quality";
import { PageHeader, Stat, Bar } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";

export default function QualityPage() {
  const [filter, setFilter] = useState<"all" | "needs_review" | "draft" | "reference">("all");
  const [q, setQ] = useState("");
  const reports = useMemo(() => concepts.map((c) => ({ c, r: scoreConcept(c) })), []);
  const counts = useMemo(() => reports.reduce((m, x) => { m[x.r.verdict] = (m[x.r.verdict] ?? 0) + 1; return m; }, {} as Record<string, number>), [reports]);
  const avg = Math.round(reports.reduce((n, x) => n + x.r.score, 0) / reports.length);
  const flagCounts = useMemo(() => reports.reduce((m, x) => { for (const f of x.r.flags) m[f] = (m[f] ?? 0) + 1; return m; }, {} as Record<string, number>), [reports]);
  const list = reports.filter((x) => (filter === "all" || x.r.verdict === filter) && (!q || x.c.title.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.r.score - b.r.score);

  return (
    <div>
      <PageHeader eyebrow="Content quality audit" title="Measured quality, not page counts"
        description="A heuristic audit scores every concept for topic specificity, derivation depth, implementation relevance, sources and prerequisites. This is a screening tool, not human review: low scores mark content that must not be presented as verified." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Concepts screened" value={concepts.length} hint="every page" />
        <Stat label="Average score" value={`${avg}/100`} hint="heuristic, not peer review" />
        <Stat label="Needs review" value={counts.needs_review ?? 0} hint="blocking defects likely" />
        <Stat label="Reference quality" value={counts.reference ?? 0} hint="passes all heuristic gates" />
      </div>

      <div className="card mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Most common blocking flags</h2>
        <div className="space-y-2">{Object.entries(flagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([flag, n]) => <div key={flag}>
          <div className="mb-1 flex justify-between text-[11px]"><span className="text-muted-foreground">{flag}</span><span className="font-mono text-muted-foreground">{n}</span></div>
          <Bar value={n / concepts.length * 100} />
        </div>)}</div>
      </div>

      <div className="card mt-5 p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Scoring dimensions</h2>
        <div className="flex flex-wrap gap-1.5">{QUALITY_DIMENSIONS.map((d, i) => <Badge key={d} variant="secondary" className="normal-case">{i + 1}. {d}</Badge>)}</div>
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Publication threshold is 85/100 with no blocking defect. A full template never receives a high score automatically.</p>
      </div>

      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="flex gap-1">{(["all", "needs_review", "draft", "reference"] as const).map((f) => <Button key={f} size="sm" variant={filter === f ? "accent" : "outline"} onClick={() => setFilter(f)}>{f}</Button>)}</div>
        <input className="input max-w-sm" placeholder="Search concept…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length} shown</span>
      </div>

      <div className="space-y-2">{list.slice(0, 80).map(({ c, r }) => <div key={c.id} className="card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={`/concept/${c.id}`} className="text-[12px] font-medium text-foreground">{c.title}</Link>
          <div className="flex items-center gap-2"><Badge variant={r.verdict === "reference" ? "accent" : r.verdict === "draft" ? "secondary" : "outline"}>{r.verdict}</Badge><span className="font-mono text-[11px] text-muted-foreground">{r.score}/100</span></div>
        </div>
        <div className="mt-2"><Bar value={r.score} /></div>
        {r.flags.length > 0 && <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{r.flags.join(" · ")}</p>}
      </div>)}</div>
      {list.length > 80 && <p className="mt-4 text-center text-[11px] text-muted-foreground">Showing the 80 lowest-scoring matches. Use filters to explore further.</p>}
    </div>
  );
}
