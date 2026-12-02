"use client";

import Link from "next/link";
import { useState } from "react";
import { biographies } from "@/content";
import { PageHeader, StateMenu } from "@/components/ui";

const ERAS = ["all", "pioneer", "founder", "modern", "contemporary"] as const;

export default function BiographiesPage() {
  const [era, setEra] = useState<(typeof ERAS)[number]>("all");
  const [q, setQ] = useState("");
  const list = biographies.filter((b) =>
    (era === "all" || b.era === era) &&
    (!q || `${b.name} ${b.focus} ${b.headline} ${b.lesson}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader eyebrow="Research heroes" title="Read the people behind the ideas"
        description="Thirty real researchers, their breakthroughs, the obstacles they hit, and the habit you can steal from them. Read one when the work feels impossible — motivation based on evidence, not slogans." />
      <div className="card mb-5 flex flex-wrap items-center gap-2 p-4">
        <input className="input max-w-xs" placeholder="Search researchers…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-1">{ERAS.map((e) => <button key={e} onClick={() => setEra(e)} className={`chip capitalize ${era === e ? "border-accent/50 text-accent" : ""}`}>{e}</button>)}</div>
        <span className="ml-auto font-mono text-[11px] text-muted">{list.length} biographies</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((b) => (
          <div key={b.id} className="card-hover flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div><div className="text-[15px] font-semibold text-slate-100">{b.name}</div><div className="mt-1 font-mono text-[10px] text-muted">{b.years} · {b.affiliation}</div></div>
              <StateMenu taskId={`bio-${b.id}`} compact />
            </div>
            <p className="mt-3 text-[12px] leading-6 text-accent2">{b.headline}</p>
            <p className="mt-3 line-clamp-3 text-[11px] leading-5 text-muted">{b.story[0]}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{b.domains.slice(0, 3).map((d) => <span key={d} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">{d.replace("-", " ")}</span>)}</div>
            <Link href={`/biographies/${b.id}`} className="mt-4 text-[11px] text-accent2 hover:text-accent">Read the story →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
