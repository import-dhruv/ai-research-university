"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DERIVATIONS, domains } from "@/content";
import { useStore } from "@/lib/store";
import { PageHeader, Stat, Bar } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";

export default function DerivationsPage() {
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("all");
  const [type, setType] = useState("all");
  const [limit, setLimit] = useState(24);
  const { state, hydrated } = useStore();
  const list = useMemo(() => DERIVATIONS.filter((d) =>
    (domain === "all" || d.domainId === domain) &&
    (type === "all" || d.type === type) &&
    (!q || `${d.title} ${d.statement} ${d.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))), [q, domain, type]);
  const done = hydrated ? DERIVATIONS.filter((d) => state.taskStates[`derivation-${d.id}`] === "mastered").length : 0;
  const experiments = DERIVATIONS.filter((d) => d.type === "experiment").length;

  return (
    <div>
      <PageHeader eyebrow="Derivation laboratory" title={`${DERIVATIONS.length} derivations to work through`}
        description="Every derivation is a task: derive the result, justify every step, verify it numerically, and name the assumption that would break it. Experimental derivations are mathematical experiments with baselines, seeds and uncertainty." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Derivations" value={DERIVATIONS.length} hint="theory + experiment" />
        <Stat label="Experimental" value={experiments} hint="mathematical experiments" />
        <Stat label="Domains" value={new Set(DERIVATIONS.map((d) => d.domainId)).size} hint="full curriculum coverage" />
        <Stat label="Mastered" value={done} hint={`of ${DERIVATIONS.length}`} />
      </div>
      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[220px] flex-1"><Search size={13} className="absolute left-3 top-2.5 text-muted-foreground" />
          <input className="input pl-9" placeholder="Search derivations…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(24); }} /></div>
        <select className="input w-auto" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
        <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option><option value="theory">Theory</option><option value="experiment">Experiment</option></select>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length} found</span>
      </div>
      <div className="mb-5"><Bar value={done / DERIVATIONS.length * 100} /></div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map((d) => {
          const s = hydrated ? state.taskStates[`derivation-${d.id}`] : undefined;
          return <Link key={d.id} href={`/derivations/${d.id}`} className="card-hover p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1"><Badge variant={d.type === "experiment" ? "accent" : "secondary"}>{d.type}</Badge><Badge variant="outline">{d.difficulty}</Badge></div>
              <span className="font-mono text-[10px] text-muted-foreground">{s ?? "not_started"}</span>
            </div>
            <h2 className="mt-3 text-[13px] font-semibold text-foreground">{d.title}</h2>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted-foreground">{d.statement}</p>
            <div className="mt-3 flex justify-between font-mono text-[10px] text-muted-foreground"><span>{d.domainId.replace(/-/g, " ")}</span><span>~{d.estMinutes} min</span></div>
          </Link>;
        })}
      </div>
      {list.length > limit && <div className="mt-6 text-center"><Button onClick={() => setLimit(limit + 24)}>Show more ({list.length - limit} remaining)</Button></div>}
    </div>
  );
}
