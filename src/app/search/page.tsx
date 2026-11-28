"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { search, searchIndex } from "@/content";
import { PageHeader } from "@/components/ui";

function SearchInner() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const results = q.trim() ? search(q) : [];
  return (
    <div>
      <PageHeader eyebrow="Global search" title="Search the entire university"
        description={`${searchIndex.length} indexed items across concepts, projects, papers, labs and domains.`} />
      <div className="card mb-5 p-4">
        <input autoFocus className="input text-base" placeholder="e.g. attention, KL divergence, PPO, FlashAttention…" value={q}
          onChange={(e) => { setQ(e.target.value); window.history.replaceState(null, "", `/search?q=${encodeURIComponent(e.target.value)}`); }} />
      </div>
      {q.trim() ? <>
        <div className="mb-3 font-mono text-[11px] text-muted">{results.length} results</div>
        <div className="space-y-2">{results.map((r) => <Link key={`${r.kind}-${r.id}`} href={r.href} className="card-hover block p-4">
          <div className="flex items-center gap-2"><span className="chip">{r.kind}</span><span className="text-[13px] font-medium text-slate-100">{r.title}</span></div>
          <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted">{r.description}</p>
        </Link>)}</div>
        {!results.length && <div className="card p-10 text-center text-sm text-muted">No matches. Try a broader term.</div>}
      </> : <div className="card p-6 text-[12px] leading-6 text-muted">
        Suggested starting points: <Link href="/concept/gradient-descent">gradient descent</Link>, <Link href="/concept/self-attention">self-attention</Link>, <Link href="/concept/backpropagation">backpropagation</Link>, <Link href="/concept/bellman-equations">Bellman equations</Link>, <Link href="/concept/kl-divergence">KL divergence</Link>.
      </div>}
    </div>
  );
}

export default function SearchPage() {
  return <Suspense fallback={<div className="card p-8 text-muted">Loading search…</div>}><SearchInner /></Suspense>;
}
