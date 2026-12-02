"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { concepts } from "@/content";
import { scoreConcept, QUALITY_DIMENSIONS, NOT_MEASURED, type QualityVerdict } from "@/lib/quality";
import { PageHeader, Stat, Bar } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";

const FILTERS: { id: "all" | QualityVerdict; label: string }[] = [
  { id: "all", label: "all" },
  { id: "generated_template", label: "generated template" },
  { id: "hand_authored", label: "hand-authored" },
  { id: "outlined", label: "outlined" },
];

export default function QualityPage() {
  const [filter, setFilter] = useState<"all" | QualityVerdict>("all");
  const [q, setQ] = useState("");
  const reports = useMemo(() => concepts.map((c) => ({ c, r: scoreConcept(c) })), []);
  const counts = useMemo(() => reports.reduce((m, x) => { m[x.r.verdict] = (m[x.r.verdict] ?? 0) + 1; return m; }, {} as Record<string, number>), [reports]);
  const authored = reports.filter((x) => x.r.verdict === "hand_authored");
  const avgAuthored = authored.length ? Math.round(authored.reduce((n, x) => n + x.r.score, 0) / authored.length) : 0;
  const flagCounts = useMemo(() => reports.reduce((m, x) => { for (const f of x.r.flags) m[f] = (m[f] ?? 0) + 1; return m; }, {} as Record<string, number>), [reports]);
  const list = reports
    .filter((x) => (filter === "all" || x.r.verdict === filter) && (!q || x.c.title.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.r.score - b.r.score || a.c.title.localeCompare(b.c.title));

  return (
    <div>
      <PageHeader eyebrow="Content audit" title="What is hand-authored, what is still a template"
        description="This page separates authorship from a structural heuristic. It cannot judge scientific accuracy. Generated pages are detected by shared boilerplate and marked as templates instead of being given a misleading precision score." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Hand-authored" value={counts.hand_authored ?? 0} hint="written for the concept" />
        <Stat label="Generated templates" value={counts.generated_template ?? 0} hint="same boilerplate" />
        <Stat label="Outlined only" value={counts.outlined ?? 0} hint="no authored sections" />
        <Stat label="Structural avg" value={`${avgAuthored}/100`} hint="hand-authored only" />
      </div>

      <div className="card mt-6 border-warn/40 p-4 text-[12px] leading-6">
        <b className="text-foreground">What the number means.</b> The score measures lexical topic specificity, derivation structure, implementation relevance, source coverage and prerequisite coverage. It does <i>not</i> measure correctness. A page can be well-structured and still contain a wrong proof or a broken number. Generated template pages are deliberately not scored for accuracy; they are flagged.
      </div>

      <div className="card mt-5 p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Most common flags</h2>
        <div className="space-y-2">{Object.entries(flagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([flag, n]) => <div key={flag}>
          <div className="mb-1 flex justify-between gap-3 text-[11px]"><span className="text-muted-foreground">{flag}</span><span className="font-mono text-muted-foreground">{n}</span></div>
          <Bar value={(n / concepts.length) * 100} />
        </div>)}</div>
      </div>

      <div className="card mt-5 p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">What is measured — and what is not</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <div className="label mb-2">Measured by the heuristic</div>
            <div className="flex flex-wrap gap-1.5">{QUALITY_DIMENSIONS.map((d, i) => <Badge key={d} variant="secondary" className="normal-case">{i + 1}. {d}</Badge>)}</div>
          </div>
          <div>
            <div className="label mb-2">Requires human review — not measured</div>
            <div className="flex flex-wrap gap-1.5">{NOT_MEASURED.map((d) => <Badge key={d} variant="outline" className="normal-case">{d}</Badge>)}</div>
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">A hand-authored page is not automatically correct. The reference lessons state that explicitly and invite error reports.</p>
      </div>

      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="flex flex-wrap gap-1">{FILTERS.map((f) => <Button key={f.id} size="sm" variant={filter === f.id ? "accent" : "outline"} onClick={() => setFilter(f.id)}>{f.label}</Button>)}</div>
        <input className="input max-w-sm" placeholder="Search concept…" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length} shown</span>
      </div>

      <div className="space-y-2">{list.slice(0, 120).map(({ c, r }) => <div key={c.id} className="card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={`/concept/${c.id}`} className="text-[12px] font-medium text-foreground">{c.title}</Link>
          <div className="flex items-center gap-2">
            <Badge variant={r.verdict === "hand_authored" ? "accent" : r.verdict === "outlined" ? "outline" : "secondary"}>{r.verdict.replace(/_/g, " ")}</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">{r.verdict === "generated_template" ? `template · ${r.score}/100 structural` : `${r.score}/100`}</span>
          </div>
        </div>
        {r.verdict !== "outlined" && <div className="mt-2"><Bar value={r.score} /></div>}
        {r.flags.length > 0 && <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{r.flags.join(" · ")}</p>}
      </div>)}</div>
      {list.length > 120 && <p className="mt-4 text-center text-[11px] text-muted-foreground">Showing 120 matches. Use the filters or search to narrow the list.</p>}
    </div>
  );
}
