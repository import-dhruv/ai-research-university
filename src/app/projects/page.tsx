"use client";

import Link from "next/link";
import { useState } from "react";
import { projects, domains } from "@/content";
import { PageHeader } from "@/components/ui";
import { StateMenu } from "@/components/ui";

const LEVELS = ["All levels", "1 · Micro-experiment", "2 · Algorithm implementation", "3 · Engineering system", "4 · Paper reproduction", "5 · Original research"];

export default function ProjectsPage() {
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("all");
  const [level, setLevel] = useState(0);
  const [researchOnly, setResearchOnly] = useState(false);
  const [limit, setLimit] = useState(36);
  const list = projects.filter((p) =>
    (domain === "all" || p.domainId === domain) &&
    (level === 0 || p.level === level) &&
    (!researchOnly || p.id.startsWith("res-") || p.id.startsWith("repo-")) &&
    (!q || `${p.title} ${p.problem} ${p.objectives.join(" ")}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader eyebrow="Master project library" title={`${projects.length} engineering & research projects`}
        description="Each project has a problem statement, mathematical foundations, concrete dataset, step-by-step tasks, deliverables, failure modes, metrics and a completion rubric. No CRUD wrappers around an API call." />

      <div className="card mb-5 flex flex-wrap gap-2 p-4">
        <input className="input max-w-[280px]" placeholder="Filter by title, dataset, objective…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-auto py-2 text-[12px]" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
        <select className="input w-auto py-2 text-[12px]" value={level} onChange={(e) => setLevel(+e.target.value)}>{LEVELS.map((l, i) => <option key={l} value={i}>{l}</option>)}</select>
        <button className={`chip ${researchOnly ? "border-accent/50 text-accent" : ""}`} onClick={() => setResearchOnly(!researchOnly)}>Research-grade only</button>
        <span className="ml-auto self-center font-mono text-[11px] text-muted">{list.length} found</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map((p) => (
          <div key={p.id} className="card-hover flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="chip">L{p.level} · {p.difficulty}</span>
              <StateMenu taskId={`project-${p.id}`} compact />
            </div>
            <Link href={`/projects/${p.id}`} className="mt-3 text-[13px] font-semibold leading-5 text-slate-100 hover:text-accent">{p.title}</Link>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted">{p.problem}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">{p.metrics.slice(0, 3).map((m, i) => <span key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">{m}</span>)}</div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3 font-mono text-[10px] text-muted"><span>{p.domainId}</span><span>~{p.estHours}h</span></div>
          </div>
        ))}
      </div>
      {list.length > limit && <div className="mt-6 text-center"><button className="btn" onClick={() => setLimit(limit + 36)}>Show more ({list.length - limit} remaining)</button></div>}
    </div>
  );
}
