"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { concepts, conceptById, domains, papers, projects } from "@/content";
import { PageHeader } from "@/components/ui";

interface GNode { id: string; title: string; domain: string; x: number; y: number; deep: boolean }
interface GEdge { a: string; b: string; type: string }

export default function GraphPage() {
  const [domain, setDomain] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [edgeType, setEdgeType] = useState("both");

  const { nodes, edges } = useMemo(() => {
    const deep = concepts.filter((c) => c.status === "deep");
    const neighbors = new Set(deep.flatMap((c) => [...c.prerequisites, ...c.related]));
    const pool = concepts.filter((c) => deep.includes(c) || neighbors.has(c.id));
    const shown = domain === "all" ? pool : pool.filter((c) => c.domainId === domain || neighbors.has(c.id));
    const groups: Record<string, typeof shown> = {};
    for (const c of shown) (groups[c.domainId] ??= []).push(c);
    const keys = Object.keys(groups).sort();
    const ns: GNode[] = [];
    keys.forEach((k, gi) => {
      const arr = groups[k];
      const base = (gi / keys.length) * Math.PI * 2;
      arr.forEach((c, i) => {
        const ring = 130 + (i % 3) * 34;
        const ang = base + ((i - arr.length / 2) / Math.max(arr.length, 1)) * 0.9;
        ns.push({ id: c.id, title: c.title, domain: c.domainId, x: 400 + ring * Math.cos(ang), y: 300 + ring * Math.sin(ang), deep: c.status === "deep" });
      });
    });
    const ids = new Set(ns.map((n) => n.id));
    const es: GEdge[] = [];
    for (const c of shown) {
      if (edgeType !== "related") for (const p of c.prerequisites) if (ids.has(p)) es.push({ a: p, b: c.id, type: "prerequisite" });
      if (edgeType !== "prerequisite") for (const r of c.related) if (ids.has(r)) es.push({ a: c.id, b: r, type: "related" });
    }
    return { nodes: ns, edges: es };
  }, [domain, edgeType]);

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const sel = selected ? conceptById[selected] : null;
  return (
    <div>
      <PageHeader eyebrow="Interconnected knowledge graph" title="Concept dependency graph"
        description="Solid edges are declared prerequisites; dashed edges are related concepts. Click a node to see its position, prerequisites and linked research." />
      <div className="card mb-5 flex flex-wrap gap-2 p-4">
        <select className="input w-auto py-1.5 text-[11px]" value={domain} onChange={(e) => setDomain(e.target.value)}><option value="all">All domains</option>{domains.map((d) => <option key={d.id} value={d.id}>{d.short}</option>)}</select>
        <div className="flex gap-1">{["both", "prerequisite", "related"].map((t) => <button key={t} onClick={() => setEdgeType(t)} className={`chip ${edgeType === t ? "border-accent/50 text-accent" : ""}`}>{t}</button>)}</div>
        <span className="ml-auto font-mono text-[11px] text-muted">{nodes.length} nodes · {edges.length} edges</span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
        <div className="card overflow-hidden">
          <svg viewBox="0 0 800 600" className="w-full bg-[#080b11]">
            <defs><radialGradient id="glow"><stop offset="0%" stopColor="#58e1c4" stopOpacity=".12" /><stop offset="100%" stopColor="#58e1c4" stopOpacity="0" /></radialGradient></defs>
            <circle cx="400" cy="300" r="260" fill="url(#glow)" />
            {edges.map((e, i) => {
              const a = byId[e.a], b = byId[e.b];
              if (!a || !b) return null;
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.type === "prerequisite" ? "#3c5a6b" : "#3a3f63"} strokeWidth="0.8" strokeDasharray={e.type === "related" ? "3 3" : undefined} opacity=".65" />;
            })}
            {nodes.map((n) => {
              const d = domains.find((x) => x.id === n.domain);
              return <g key={n.id} onClick={() => setSelected(n.id)} className="cursor-pointer">
                <circle cx={n.x} cy={n.y} r={n.deep ? 7 : 4} fill={n.deep ? "#58e1c4" : (d?.color ?? "#7aa2ff")} opacity={n.deep ? 0.95 : 0.55} stroke={selected === n.id ? "#fff" : undefined} strokeWidth="2" />
                {n.deep && <text x={n.x + 10} y={n.y + 3} fill="#b8c6d8" fontSize="9" fontFamily="monospace">{n.title.length > 24 ? n.title.slice(0, 22) + "…" : n.title}</text>}
              </g>;
            })}
          </svg>
        </div>
        <aside className="card h-fit p-5">
          {sel ? <>
            <div className="label">Selected node</div>
            <h2 className="mt-2 text-sm font-semibold text-slate-100">{sel.title}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip">{sel.status}</span><span className="chip">{domains.find((d) => d.id === sel.domainId)?.short}</span></div>
            <p className="mt-3 text-[11px] leading-5 text-muted">{sel.summary}</p>
            <div className="mt-4 label">Prerequisites</div>
            <div className="mt-1 space-y-1">{sel.prerequisites.length ? sel.prerequisites.map((p) => <Link key={p} href={`/concept/${p}`} className="block text-[11px] text-accent2">{conceptById[p]?.title ?? p}</Link>) : <span className="text-[11px] text-slate-600">none declared</span>}</div>
            <div className="mt-4 label">Edges in graph</div>
            <div className="mt-1 font-mono text-[11px] text-slate-300">{edges.filter((e) => e.a === sel.id || e.b === sel.id).length}</div>
            <Link href={`/concept/${sel.id}`} className="btn mt-4 w-full justify-center">Open concept →</Link>
          </> : <div className="text-[12px] leading-6 text-muted">Click a node to inspect it. Larger teal nodes are concepts with full 39-section pages; smaller coloured nodes are taxonomy stubs.</div>}
          <div className="mt-6 border-t border-line pt-4 text-[10px] leading-5 text-slate-600">Graph is generated from concept metadata — {papers.length} papers and {projects.length} projects are linked through concept pages, not drawn as separate nodes.</div>
        </aside>
      </div>
    </div>
  );
}
