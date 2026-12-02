"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Github, Search } from "lucide-react";
import { ossRepos } from "@/content/ossRepos";
import { useStore } from "@/lib/store";
import { PageHeader, Stat, Bar } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";

const STATUSES = ["interested", "contributing", "contributed"] as const;

export default function OpenSourcePage() {
  const [q, setQ] = useState("");
  const [area, setArea] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [limit, setLimit] = useState(18);
  const [open, setOpen] = useState<string | null>(null);
  const { state, hydrated, setOssStatus } = useStore();

  const areas = useMemo(() => Array.from(new Set(ossRepos.map((r) => r.area))).sort(), []);
  const list = ossRepos.filter((r) =>
    (area === "all" || r.area === area) &&
    (difficulty === "all" || r.difficulty === difficulty) &&
    (!q || `${r.name} ${r.owner} ${r.why} ${r.language} ${r.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  const contributed = hydrated ? Object.values(state.ossStatus).filter((s) => s === "contributed").length : 0;
  const contributing = hydrated ? Object.values(state.ossStatus).filter((s) => s === "contributing").length : 0;

  return (
    <div>
      <PageHeader eyebrow="Open source contribution" title={`${ossRepos.length} repositories worth contributing to`}
        description="Real, actively maintained projects where a research engineer can make a difference: kernels, training systems, interpretability tools, evaluation harnesses, RL environments and scientific ML libraries. Every repo has concrete contribution paths and a first-week plan." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Repositories" value={ossRepos.length} hint="hand-picked, real projects" />
        <Stat label="Areas" value={areas.length} hint="RL, interpretability, evals, systems" />
        <Stat label="Contributing" value={contributing} hint="marked in this browser" />
        <Stat label="Contributed" value={contributed} hint="PRs merged or submitted" />
      </div>

      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[220px] flex-1"><Search size={13} className="absolute left-3 top-2.5 text-muted-foreground" />
          <input className="input pl-9" placeholder="Search repositories, languages or skills…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(18); }} /></div>
        <select className="input w-auto" value={area} onChange={(e) => setArea(e.target.value)}><option value="all">All areas</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
        <select className="input w-auto" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="all">All difficulties</option>{["foundational", "intermediate", "advanced", "research"].map((d) => <option key={d}>{d}</option>)}</select>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length} repos found</span>
      </div>

      <div className="space-y-3">
        {list.slice(0, limit).map((r) => {
          const status = hydrated ? state.ossStatus[r.id] : undefined;
          const expanded = open === r.id;
          return <div key={r.id} className="card overflow-hidden">
            <button className="flex w-full items-start gap-3 p-4 text-left" onClick={() => setOpen(expanded ? null : r.id)}>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="text-[13px] font-semibold text-foreground">{r.owner}/{r.name}</span><Badge variant="outline">{r.difficulty}</Badge>{status && <Badge variant="accent">{status}</Badge>}</div>
                <p className="mt-2 text-[12px] leading-5 text-muted-foreground">{r.why}</p>
                <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="secondary">{r.area}</Badge><Badge variant="secondary">{r.language}</Badge></div>
              </div>
              <div className="flex shrink-0 gap-2">
                <a href={r.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="btn px-2 py-1"><Github size={13} /> Repo <ExternalLink size={11} /></a>
                <Badge variant="outline">{expanded ? "−" : "+"}</Badge>
              </div>
            </button>
            {expanded && <div className="border-t border-border p-4 text-[12px] leading-6 text-slate-300">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div><div className="label">Contribution paths</div><ul className="list-disc space-y-1 pl-5">{r.contributions.map((c, i) => <li key={i}>{c}</li>)}</ul>
                  <div className="label mt-4">Skills trained</div><p className="text-muted-foreground">{r.skills.join(" · ")}</p></div>
                <div><div className="label">First week</div><ol className="list-decimal space-y-1 pl-5">{r.firstSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  <div className="label mt-4">Deliverable</div><p>{r.deliverable}</p></div>
              </div>
              <div className="mt-4 rounded-md border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">{r.license}</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {STATUSES.map((s) => <Button key={s} size="sm" variant={status === s ? "accent" : "outline"} disabled={!hydrated} onClick={() => setOssStatus(r.id, s)}>{s}</Button>)}
              </div>
            </div>}
          </div>;
        })}
      </div>
      {list.length > limit && <div className="mt-6 text-center"><Button onClick={() => setLimit(limit + 18)}>Show more ({list.length - limit} remaining)</Button></div>}
    </div>
  );
}
