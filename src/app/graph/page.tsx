"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { ArrowLeft, Search, ZoomIn, ZoomOut } from "lucide-react";
import { concepts, conceptById, domains, domainById, papers, projects, resolveConceptId } from "@/content";
import { PageHeader, Bar } from "@/components/ui";

type EdgeType = "both" | "prerequisite" | "related";

interface GraphEdge { a: string; b: string; type: "prerequisite" | "related" }

export default function GraphPage() {
  const [domain, setDomain] = useState<string | null>(null);
  const [edgeType, setEdgeType] = useState<EdgeType>("both");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(1);

  const edges = useMemo<GraphEdge[]>(() => {
    const out: GraphEdge[] = [];
    const seen = new Set<string>();
    for (const c of concepts) {
      for (const [refs, type] of [[c.prerequisites, "prerequisite"], [c.related, "related"]] as const) {
        for (const ref of refs) {
          const id = resolveConceptId(ref);
          if (!conceptById[id] || id === c.id) continue;
          const key = `${id}|${c.id}|${type}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({ a: id, b: c.id, type });
        }
      }
    }
    return out;
  }, []);

  const domainEdges = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of edges) {
      if (e.type !== "prerequisite") continue;
      const d1 = conceptById[e.a]?.domainId, d2 = conceptById[e.b]?.domainId;
      if (!d1 || !d2 || d1 === d2) continue;
      const key = [d1, d2].sort().join("|");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([key, count]) => { const [a, b] = key.split("|"); return { a, b, count }; })
      .sort((x, y) => y.count - x.count)
      .slice(0, 45);
  }, [edges]);

  const domainConcepts = useMemo(() => {
    if (!domain) return [];
    const list = concepts.filter((c) => c.domainId === domain);
    const byField = new Map<string, typeof list>();
    for (const c of list) { const k = c.field || "Other"; byField.set(k, [...(byField.get(k) ?? []), c]); }
    const fields = Array.from(byField.entries());
    const nodes = new Map<string, { id: string; x: number; y: number; field: string }>();
    fields.forEach(([field, cs], fi) => {
      const base = (fi / fields.length) * Math.PI * 2 - Math.PI / 2;
      cs.forEach((c, i) => {
        const ring = 110 + (i % 3) * 55;
        const spread = ((i - cs.length / 2) / Math.max(cs.length, 1)) * 1.1;
        nodes.set(c.id, { id: c.id, x: 400 + ring * Math.cos(base + spread), y: 300 + ring * Math.sin(base + spread), field });
      });
    });
    return Array.from(nodes.values());
  }, [domain]);

  const visibleEdges = useMemo(() => {
    if (!domain) return [];
    const ids = new Set(domainConcepts.map((n) => n.id));
    return edges.filter((e) => {
      if (edgeType !== "both" && e.type !== edgeType) return false;
      return ids.has(e.a) && ids.has(e.b);
    });
  }, [domain, domainConcepts, edges, edgeType]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return concepts.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  const sel = selected ? conceptById[selected] : null;
  const selEdges = selected ? edges.filter((e) => e.a === selected || e.b === selected) : [];
  const labelLimit = domainConcepts.length <= 28 ? domainConcepts.length : 0;
  const labelIds = new Set(domainConcepts.slice(0, labelLimit).map((n) => n.id));

  return (
    <div>
      <PageHeader eyebrow="Interconnected knowledge graph" title="Concept dependency graph"
        description="Drill down from domains into concepts. Solid edges are declared prerequisites; dashed edges are related concepts. Hover a node for its title, click to inspect it."
        aside={<div className="flex items-center gap-2">
          <button className="btn px-2 py-1.5" onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.2).toFixed(1)))} aria-label="Zoom out"><ZoomOut size={15} /></button>
          <span className="font-mono text-[11px] text-muted">{zoom.toFixed(1)}×</span>
          <button className="btn px-2 py-1.5" onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))} aria-label="Zoom in"><ZoomIn size={15} /></button>
        </div>} />

      <div className="card mb-5 flex flex-wrap items-center gap-2 p-4">
        {domain ? <>
          <button className="btn" onClick={() => { setDomain(null); setSelected(null); }}><ArrowLeft size={14} /> All domains</button>
          <span className="text-[13px] font-semibold text-slate-100">{domainById[domain]?.title}</span>
          <span className="font-mono text-[10px] text-muted">{domainConcepts.length} concepts · {visibleEdges.length} edges</span>
        </> : <>
          <span className="label">18 domains · {concepts.length} concepts</span>
          <span className="font-mono text-[10px] text-muted">click a domain to drill down · {domainEdges.length} cross-domain prerequisite links</span>
        </>}
        <div className="ml-auto flex gap-1">{(["both", "prerequisite", "related"] as EdgeType[]).map((t) => (
          <button key={t} onClick={() => setEdgeType(t)} className={`chip ${edgeType === t ? "border-accent/50 text-accent" : ""}`}>{t}</button>
        ))}</div>
      </div>

      <div className="relative mb-4">
        <div className="relative max-w-md">
          <Search size={13} className="absolute left-3 top-2.5 text-muted" />
          <input className="input py-1.5 pl-8 text-[12px]" placeholder="Find a concept and jump to it…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {results.length > 0 && <div className="absolute left-0 top-full z-20 mt-1 w-full max-w-md rounded-lg border border-line bg-panel2 p-1 shadow-2xl">
          {results.map((c) => <button key={c.id} className="block w-full rounded px-3 py-2 text-left text-[12px] text-slate-200 hover:bg-line/60"
            onClick={() => { setDomain(c.domainId); setSelected(c.id); setQuery(""); }}>
            {c.title} <span className="ml-2 font-mono text-[9px] text-muted">{domainById[c.domainId]?.short}</span>
          </button>)}
        </div>}
      </div>

      <div className="card mb-5 p-5">
        <div className="label mb-2">Curated learning pathways</div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div><div className="text-[13px] font-semibold text-foreground">Linear algebra → efficient adaptation</div>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Matrix operations → eigenvalues → SVD → PCA → low-rank approximation → LoRA → model compression.</p></div>
          <div><div className="text-[13px] font-semibold text-foreground">Probability → trustworthy evaluation</div>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Random variables → conditional probability → estimation → hypothesis testing → experimental design → LLM evaluation → calibration and robustness.</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_290px]">
        <div className="card overflow-hidden">
          <svg viewBox="0 0 800 600" className="w-full bg-white">
            <g transform={`translate(400 300) scale(${zoom}) translate(-400 -300)`}>
              {!domain ? <>
                {domainEdges.map((e, i) => {
                  const a = domains.find((d) => d.id === e.a), b = domains.find((d) => d.id === e.b);
                  if (!a || !b) return null;
                  const ai = domains.indexOf(a), bi = domains.indexOf(b);
                  const p1 = polar(ai, domains.length, 250), p2 = polar(bi, domains.length, 250);
                  return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#3a3a3a" strokeWidth={Math.min(3, 0.4 + e.count / 8)} opacity=".55" />;
                })}
                {domains.map((d, i) => {
                  const p = polar(i, domains.length, 250);
                  const right = p.x > 400;
                  const n = concepts.filter((c) => c.domainId === d.id).length;
                  return <g key={d.id} className="cursor-pointer" onClick={() => { setDomain(d.id); setSelected(null); }}
                    onMouseEnter={() => setHovered(d.id)} onMouseLeave={() => setHovered(null)}>
                    <circle cx={p.x} cy={p.y} r={hovered === d.id ? 13 : 9} fill={d.color} opacity=".9" stroke={hovered === d.id ? "#fff" : undefined} strokeWidth="2" />
                    <text x={p.x + (right ? 15 : -15)} y={p.y + 4} textAnchor={right ? "start" : "end"} fill="#222222" fontSize="11" fontFamily="monospace">{d.short}</text>
                    <text x={p.x + (right ? 15 : -15)} y={p.y + 17} textAnchor={right ? "start" : "end"} fill="#666666" fontSize="9" fontFamily="monospace">{n}</text>
                  </g>;
                })}
              </> : <>
                {visibleEdges.map((e, i) => {
                  const a = domainConcepts.find((n) => n.id === e.a), b = domainConcepts.find((n) => n.id === e.b);
                  if (!a || !b) return null;
                  const active = selected === e.a || selected === e.b;
                  return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke={active ? "#ffffff" : e.type === "prerequisite" ? "#3a3a3a" : "#2a2a2a"}
                    strokeWidth={active ? 1.4 : 0.6} strokeDasharray={e.type === "related" ? "3 3" : undefined}
                    opacity={active ? 0.9 : selected ? 0.12 : 0.5} />;
                })}
                {domainConcepts.map((n) => {
                  const c = conceptById[n.id];
                  const isSel = selected === n.id;
                  const isHover = hovered === n.id;
                  const showLabel = isSel || isHover || labelIds.has(n.id);
                  const r = isSel ? 8 : c.status === "deep" ? 5 : 3.5;
                  return <g key={n.id} className="cursor-pointer" onClick={() => setSelected(n.id)}
                    onMouseEnter={() => setHovered(n.id)} onMouseLeave={() => setHovered(null)}>
                    <circle cx={n.x} cy={n.y} r={r} fill={isSel ? "#fff" : (domainById[domain!]?.color ?? "#ffffff")} opacity={isSel ? 1 : 0.75} />
                    <title>{c.title}</title>
                    {showLabel && <text x={n.x + 8} y={n.y + 3} fill={isSel ? "#fff" : "#a1a1aa"} fontSize="9" fontFamily="monospace">{c.title.length > 26 ? c.title.slice(0, 24) + "…" : c.title}</text>}
                  </g>;
                })}
              </>}
            </g>
          </svg>
        </div>

        <aside className="space-y-4">
          {sel ? <div className="card p-4">
            <div className="label">{domain ? "Selected concept" : "Selected domain node"}</div>
            <h2 className="mt-2 text-sm font-semibold text-slate-100">{sel.title}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip">{sel.status === "deep" ? "39 sections" : sel.status}</span><span className="chip">{domainById[sel.domainId]?.short}</span></div>
            <p className="mt-3 text-[11px] leading-5 text-muted">{sel.summary}</p>
            <div className="mt-4 label">Prerequisites</div>
            <div className="mt-1 space-y-1">{sel.prerequisites.length ? sel.prerequisites.slice(0, 8).map((p) => { const id = resolveConceptId(p); return <Link key={p} href={`/concept/${id}`} className="block text-[11px] text-accent2">{conceptById[id]?.title ?? p}</Link>; }) : <span className="text-[11px] text-slate-600">none declared</span>}</div>
            <div className="mt-4 label">Graph edges: {selEdges.length}</div>
            <div className="mt-4 flex gap-2"><Link href={`/concept/${sel.id}`} className="btn flex-1 justify-center">Open page →</Link>
              {!domain && <button className="btn" onClick={() => setDomain(sel.domainId)}>Drill down</button>}</div>
          </div> : <div className="card p-4 text-[12px] leading-6 text-muted">
            {domain ? "Click a concept to inspect its prerequisites, related concepts and learning page. Use search to jump to any of the 900 concepts." : "Click a domain to see its concept dependency graph. Each domain page shows its fields and modules."}
          </div>}

          <div className="card p-4">
            <div className="label mb-2">Coverage by domain</div>
            <div className="space-y-2">{domains.map((d) => {
              const n = concepts.filter((c) => c.domainId === d.id).length;
              return <button key={d.id} onClick={() => setDomain(d.id)} className="block w-full text-left">
                <div className="mb-0.5 flex justify-between text-[10px]"><span className="text-slate-400">{d.short}</span><span className="font-mono text-muted">{n}</span></div>
                <Bar value={n / concepts.length * 100 * 6} color={d.color} />
              </button>;
            })}</div>
          </div>

          <div className="card p-4 text-[10px] leading-5 text-slate-600">
            Graph built from concept metadata — {papers.length} papers, {projects.length} projects and 14-stage study paths are linked through concept pages. All {concepts.length} concepts have authored 39-section pages.
          </div>
        </aside>
      </div>
    </div>
  );
}

function polar(index: number, total: number, radius: number) {
  const a = (index / total) * Math.PI * 2 - Math.PI / 2;
  return { x: 400 + radius * Math.cos(a), y: 300 + radius * Math.sin(a) };
}
