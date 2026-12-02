"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { labs, labById } from "@/content";
import { Breadcrumbs, PageHeader, StateMenu } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { Visualizer } from "@/components/Visualizers";
import { useStore, uid } from "@/lib/store";

const VIZ_FOR: Record<string, string> = {
  "gradient-descent-viz": "descent", "attention-visualizer": "attention", "backprop-from-scratch": "backprop",
  "replay-buffer": "ql", "gpu-memory": "gpu",
};

export default function LabPage() {
  const { id } = useParams<{ id: string }>();
  const l = labById[id];
  const { state, hydrated, setState } = useStore();
  if (!l) return <div className="card p-8">Lab not found. <Link href="/labs">Back to labs</Link></div>;
  const noteKey = `lab:${l.id}`;
  const note = hydrated ? (state.taskNotes[noteKey] ?? "") : "";
  const viz = VIZ_FOR[l.id];
  return (
    <div>
      <Breadcrumbs items={[{ label: "Practical Labs", href: "/labs" }, { label: l.title }]} />
      <PageHeader eyebrow={`Level ${l.level} · ${l.domainId}`} title={l.title} description={l.objective}
        aside={<StateMenu taskId={`lab-${l.id}`} />} />
      {viz && <div className="mb-6"><Visualizer kind={viz} /></div>}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="card p-5"><h2 className="mb-3 text-sm font-semibold text-slate-100">Mathematical basis</h2><Markdown>{l.math}</Markdown></section>
          <section className="card p-5"><h2 className="mb-3 text-sm font-semibold text-slate-100">Instructions</h2>
            <ol className="space-y-3">{l.instructions.map((s, i) => <li key={i} className="flex gap-3 text-[13px] leading-6 text-slate-300"><span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span>{s}</li>)}</ol>
          </section>
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 className="text-sm font-semibold text-slate-100">Starter code</h2><button className="chip" onClick={() => navigator.clipboard?.writeText(l.starterCode)}>Copy</button></div>
            <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-6 text-slate-300"><code>{l.starterCode}</code></pre>
          </section>
        </div>
        <aside className="space-y-5">
          <section className="card p-5"><h2 className="mb-3 text-sm font-semibold text-slate-100">Verification checks</h2>
            <ul className="space-y-2">{l.checks.map((c, i) => <li key={i} className="flex gap-2 text-[12px] leading-5 text-slate-300"><span className="text-accent">✓</span>{c}</li>)}</ul>
          </section>
          <section className="card p-5"><h2 className="mb-3 text-sm font-semibold text-slate-100">Stretch goals</h2>
            <ul className="space-y-2">{l.stretch.map((c, i) => <li key={i} className="flex gap-2 text-[12px] leading-5 text-muted"><span className="text-accent2">→</span>{c}</li>)}</ul>
          </section>
          <section className="card p-5"><h2 className="mb-2 text-sm font-semibold text-slate-100">Lab notes & output</h2>
            <p className="mb-3 text-[11px] text-muted">Saved in this browser with your progress.</p>
            <textarea className="input min-h-[160px] font-mono text-[11px]" value={note} disabled={!hydrated} placeholder="Paste verification output, observations, discrepancies…"
              onChange={(e) => setState((p) => ({ ...p, taskNotes: { ...p.taskNotes, [noteKey]: e.target.value } }))} />
          </section>
          {l.conceptId && <Link href={`/concept/${l.conceptId}`} className="card-hover block p-4 text-[12px] text-accent2">Related concept: {l.conceptId} →</Link>}
        </aside>
      </div>
    </div>
  );
}
