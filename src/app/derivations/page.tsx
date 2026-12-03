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
  const [depth, setDepth] = useState("all");
  const [limit, setLimit] = useState(24);
  const { state, hydrated } = useStore();
  const list = useMemo(() => DERIVATIONS.filter((d) =>
    (domain === "all" || d.domainId === domain) &&
    (type === "all" || d.type === type) &&
    (depth === "all" || (depth === "authored" ? !!d.authored : !d.authored)) &&
    (!q || `${d.title} ${d.statement} ${d.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))), [q, domain, type, depth]);
  const done = hydrated ? DERIVATIONS.filter((d) => state.taskStates[`derivation-${d.id}`] === "mastered").length : 0;
  const experiments = DERIVATIONS.filter((d) => d.type === "experiment").length;
  const authored = DERIVATIONS.filter((d) => d.authored).length;

  return (
    <div>
      <PageHeader eyebrow="Derivation laboratory" title={`${DERIVATIONS.length} derivations to work through`}
        description="Work from definitions, not from memory: define the objects, apply the smallest true primitive, derive the local identity, verify it numerically and name the assumption that breaks it. A handful are fully worked; the rest are guided outlines with domain-specific starting points." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Derivations" value={DERIVATIONS.length} hint="theory + experiment" />
        <Stat label="Hand-authored" value={authored} hint="worked from first principles" />
        <Stat label="Experimental" value={experiments} hint="mathematical experiments" />
        <Stat label="Domains" value={new Set(DERIVATIONS.map((d) => d.domainId)).size} hint="full curriculum coverage" />
        <Stat label="Mastered" value={done} hint={`of ${DERIVATIONS.length}`} />
      </div>
      <div className="card mb-5 mt-6 flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[220px] flex-1"><Search size={13} className="absolute left-3 top-2.5 text-muted-foreground" />
          <input className="input pl-9" placeholder="Search derivations…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(24); }} /></div>
        <select className="input max-w-full sm:w-auto" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
        <select className="input max-w-full sm:w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option><option value="theory">Theory</option><option value="experiment">Experiment</option></select>
        <select className="input max-w-full sm:w-auto" value={depth} onChange={(e) => { setDepth(e.target.value); setLimit(24); }}><option value="all">All depths</option><option value="authored">Hand-authored</option><option value="outline">Guided outlines</option></select>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length} found</span>
      </div>
      <div className="card mb-5 p-5">
        <div className="label mb-2">First-principles method</div>
        <p className="text-[12px] leading-6 text-muted-foreground">Define every object before using it. Choose the smallest primitive that contains the claim and prove it. Derive the local identity line by line. Check dimensions and boundary cases. Verify with numbers. Then remove one assumption and show exactly where the argument breaks. A title is never a proof.</p>
      </div>
      <div className="mb-5"><Bar value={done / DERIVATIONS.length * 100} /></div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map((d) => {
          const s = hydrated ? state.taskStates[`derivation-${d.id}`] : undefined;
          return <Link key={d.id} href={`/derivations/${d.id}`} className="card-hover p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1"><Badge variant={d.authored ? "accent" : "outline"}>{d.authored ? "hand-authored" : "guided outline"}</Badge><Badge variant={d.type === "experiment" ? "secondary" : "outline"}>{d.type}</Badge><Badge variant="outline">{d.difficulty}</Badge></div>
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
