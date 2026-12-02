"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import { useStore, uid, type Note, type Experiment, type PaperNote, type Idea, type PortfolioItem } from "@/lib/store";
import { papers } from "@/content";
import { PageHeader } from "@/components/ui";
import { Markdown } from "@/components/Markdown";

const TABS = ["notebook", "experiments", "papers", "ideas", "portfolio"] as const;
type Tab = (typeof TABS)[number];

function WorkspaceInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "notebook");
  const { state, hydrated, setState } = useStore();

  function upsert<K extends "notes" | "experiments" | "paperNotes" | "ideas" | "portfolio">(key: K, item: Note | Experiment | PaperNote | Idea | PortfolioItem) {
    setState((p) => {
      const arr = p[key] as { id: string }[];
      const exists = arr.some((x) => x.id === item.id);
      return { ...p, [key]: exists ? arr.map((x) => x.id === item.id ? item : x) : [...arr, item] } as typeof p;
    });
  }
  function remove(key: "notes" | "experiments" | "paperNotes" | "ideas" | "portfolio", id: string) {
    setState((p) => ({ ...p, [key]: (p[key] as { id: string }[]).filter((x) => x.id !== id) }) as typeof p);
  }

  return (
    <div>
      <PageHeader eyebrow="Research workspace" title="Where research actually happens"
        description="Notes with LaTeX and code, structured experiment records, paper annotations, a hypothesis database and a project portfolio. All data is saved locally and exportable." />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`chip capitalize ${tab === t ? "border-accent/50 text-accent" : ""}`}>{t}</button>)}
      </div>
      {!hydrated ? <div className="card p-8 text-muted">Loading workspace…</div> : (
        <>
          {tab === "notebook" && <Notebook state={state} upsert={upsert} remove={remove} />}
          {tab === "experiments" && <Experiments state={state} upsert={upsert} remove={remove} />}
          {tab === "papers" && <PaperWorkspace state={state} upsert={upsert} remove={remove} />}
          {tab === "ideas" && <Ideas state={state} upsert={upsert} remove={remove} />}
          {tab === "portfolio" && <Portfolio state={state} upsert={upsert} remove={remove} />}
        </>
      )}
    </div>
  );
}

type Upsert = <K extends "notes" | "experiments" | "paperNotes" | "ideas" | "portfolio">(key: K, item: Note | Experiment | PaperNote | Idea | PortfolioItem) => void;
type Remove = (key: "notes" | "experiments" | "paperNotes" | "ideas" | "portfolio", id: string) => void;
import type { UserState } from "@/lib/store";
type Props = { state: UserState; upsert: Upsert; remove: Remove };

function Notebook({ state, upsert, remove }: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const list = state.notes;
  const current = list.find((n) => n.id === sel) ?? list[0];
  const blank: Note = { id: uid("note"), title: "Untitled note", body: "## Hypothesis\n\n\n## Derivation\n\n$$ ... $$\n\n## Observation\n\n", tags: [], created: new Date().toISOString(), updated: new Date().toISOString() };
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_1fr]">
    <div className="card h-fit p-3">
      <button className="btn mb-3 w-full justify-center" onClick={() => { upsert("notes", blank); setSel(blank.id); }}><Plus size={14} /> New note</button>
      {list.map((n) => <button key={n.id} onClick={() => setSel(n.id)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${current?.id === n.id ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}><div className="truncate text-[12px]">{n.title}</div><div className="font-mono text-[9px] text-muted">{new Date(n.updated).toLocaleDateString()}</div></button>)}
      {!list.length && <p className="p-2 text-[11px] text-muted">No notes yet.</p>}
    </div>
    <div className="card p-5">
      {current ? <>
        <div className="flex flex-wrap gap-2"><input className="input flex-1" value={current.title} onChange={(e) => upsert("notes", { ...current, title: e.target.value, updated: new Date().toISOString() })} />
          <input className="input max-w-[200px]" placeholder="tags, comma sep" value={current.tags.join(", ")} onChange={(e) => upsert("notes", { ...current, tags: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
          <button className="btn-danger" onClick={() => { remove("notes", current.id); setSel(null); }}><Trash2 size={14} /></button>
        </div>
        <textarea className="input mt-3 min-h-[460px] font-mono text-[12px] leading-6" value={current.body} onChange={(e) => upsert("notes", { ...current, body: e.target.value, updated: new Date().toISOString() })} />
        <div className="mt-3"><div className="label mb-2">Rendered preview</div><div className="max-h-72 overflow-y-auto rounded-lg border border-line p-4"><Markdown>{current.body}</Markdown></div></div>
        <div className="mt-3 text-[10px] text-muted"><Save size={11} className="mr-1 inline" /> Saved automatically. LaTeX: $inline$ and $$display$$.</div>
      </> : <div className="py-16 text-center text-sm text-muted">Create a note to begin your research notebook.</div>}
    </div>
  </div>;
}

const EXP_FIELDS: [keyof Experiment, string, boolean][] = [
  ["name", "Experiment name", false], ["hypothesis", "Hypothesis", true], ["config", "Model configuration", true],
  ["dataset", "Dataset", false], ["hyperparameters", "Hyperparameters", true], ["metrics", "Metrics", true],
  ["hardware", "Hardware", false], ["duration", "Training duration", false], ["results", "Results", true],
  ["checkpoint", "Checkpoint path", false], ["reproducibility", "Reproducibility info (seed, commit, env)", true],
];

function Experiments({ state, upsert, remove }: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const current = state.experiments.find((e) => e.id === sel) ?? state.experiments[0];
  const blank: Experiment = { id: uid("exp"), name: "Untitled experiment", hypothesis: "", config: "", dataset: "", hyperparameters: "", metrics: "", hardware: "", duration: "", results: "", checkpoint: "", reproducibility: "", status: "planned", created: new Date().toISOString() };
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_1fr]">
    <div className="card h-fit p-3"><button className="btn mb-3 w-full justify-center" onClick={() => { upsert("experiments", blank); setSel(blank.id); }}><Plus size={14} /> New experiment</button>
      {state.experiments.map((e) => <button key={e.id} onClick={() => setSel(e.id)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${current?.id === e.id ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}><div className="truncate text-[12px]">{e.name}</div><div className="font-mono text-[9px] text-muted">{e.status}</div></button>)}
      {!state.experiments.length && <p className="p-2 text-[11px] text-muted">No experiments yet.</p>}
    </div>
    <div className="card p-5">{current ? <>
      <div className="flex flex-wrap gap-2"><input className="input flex-1" value={current.name} onChange={(e) => upsert("experiments", { ...current, name: e.target.value })} />
        <select className="input w-auto py-2 text-[12px]" value={current.status} onChange={(e) => upsert("experiments", { ...current, status: e.target.value as Experiment["status"] })}>{["planned", "running", "complete", "failed"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn-danger" onClick={() => remove("experiments", current.id)}><Trash2 size={14} /></button></div>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">{EXP_FIELDS.map(([k, label, area]) => <label key={k} className="block text-[10px] font-semibold uppercase tracking-wider text-muted">{label}
        {area ? <textarea className="input mt-1 min-h-[72px] font-mono text-[11px] normal-case tracking-normal" value={String(current[k])} onChange={(e) => upsert("experiments", { ...current, [k]: e.target.value })} />
          : <input className="input mt-1 text-[12px] normal-case tracking-normal" value={String(current[k])} onChange={(e) => upsert("experiments", { ...current, [k]: e.target.value })} />}
      </label>)}</div>
    </> : <div className="py-16 text-center text-sm text-muted">Track an experiment to make results reproducible.</div>}</div>
  </div>;
}

function PaperWorkspace({ state, upsert, remove }: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const current = state.paperNotes.find((p) => p.id === sel);
  const queuePaper = (pid: string) => { const item: PaperNote = { id: uid("pn"), paperId: pid, status: "queued", summary: "", critique: "", related: "", citations: "", notes: "", updated: new Date().toISOString() }; upsert("paperNotes", item); setSel(item.id); };
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_1fr]">
    <div className="card h-fit p-3">
      <select className="input mb-3 text-[11px]" defaultValue="" onChange={(e) => { if (e.target.value) queuePaper(e.target.value); e.target.value = ""; }}><option value="">+ Queue a paper…</option>{papers.map((p) => <option key={p.id} value={p.id}>{p.title.slice(0, 52)}</option>)}</select>
      {state.paperNotes.map((p) => <button key={p.id} onClick={() => setSel(p.id)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${current?.id === p.id ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}><div className="line-clamp-2 text-[11px]">{papers.find((x) => x.id === p.paperId)?.title ?? p.paperId}</div><div className="font-mono text-[9px] text-muted">{p.status}</div></button>)}
      {!state.paperNotes.length && <p className="p-2 text-[11px] text-muted">Queue papers from the library.</p>}
    </div>
    <div className="card p-5">{current ? <>
      <div className="mb-3 flex flex-wrap items-center gap-2"><div className="text-[13px] font-semibold text-slate-100">{papers.find((p) => p.id === current.paperId)?.title}</div>
        <select className="input w-auto py-1 text-[11px]" value={current.status} onChange={(e) => upsert("paperNotes", { ...current, status: e.target.value as PaperNote["status"], updated: new Date().toISOString() })}>{["queued", "reading", "read"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn-danger" onClick={() => remove("paperNotes", current.id)}><Trash2 size={14} /></button></div>
      {(["summary", "critique", "related", "citations", "notes"] as const).map((k) => <label key={k} className="mb-3 block text-[10px] font-semibold uppercase tracking-wider text-muted">{k}
        <textarea className="input mt-1 min-h-[90px] font-mono text-[11px] normal-case tracking-normal" value={current[k]} onChange={(e) => upsert("paperNotes", { ...current, [k]: e.target.value, updated: new Date().toISOString() })} /></label>)}
      <Link href={`/papers/${current.paperId}`} className="btn">Open paper analysis →</Link>
    </> : <div className="py-16 text-center text-sm text-muted">Queue a paper to begin structured reading.</div>}</div>
  </div>;
}

function Ideas({ state, upsert, remove }: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const current = state.ideas.find((i) => i.id === sel) ?? state.ideas[0];
  const blank: Idea = { id: uid("idea"), title: "Untitled research idea", problem: "", existing: "", gap: "", hypothesis: "", experiments: "", contribution: "", difficulty: "medium", status: "idea", created: new Date().toISOString() };
  const fields: [keyof Idea, string][] = [["problem", "Research problem"], ["existing", "Existing approaches"], ["gap", "Identified gap"], ["hypothesis", "Proposed hypothesis (falsifiable)"], ["experiments", "Potential experiments"], ["contribution", "Expected contribution"]];
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_1fr]">
    <div className="card h-fit p-3"><button className="btn mb-3 w-full justify-center" onClick={() => { upsert("ideas", blank); setSel(blank.id); }}><Plus size={14} /> New idea</button>
      {state.ideas.map((i) => <button key={i.id} onClick={() => setSel(i.id)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${current?.id === i.id ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}><div className="truncate text-[12px]">{i.title}</div><div className="font-mono text-[9px] text-muted">{i.status}</div></button>)}
    </div>
    <div className="card p-5">{current ? <>
      <div className="flex flex-wrap gap-2"><input className="input flex-1" value={current.title} onChange={(e) => upsert("ideas", { ...current, title: e.target.value })} />
        <select className="input w-auto py-2 text-[12px]" value={current.status} onChange={(e) => upsert("ideas", { ...current, status: e.target.value as Idea["status"] })}>{["idea", "exploring", "validated", "rejected", "published"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn-danger" onClick={() => remove("ideas", current.id)}><Trash2 size={14} /></button></div>
      <div className="mt-4 space-y-3">{fields.map(([k, label]) => <label key={k} className="block text-[10px] font-semibold uppercase tracking-wider text-muted">{label}<textarea className="input mt-1 min-h-[64px] text-[12px] normal-case tracking-normal" value={String(current[k])} onChange={(e) => upsert("ideas", { ...current, [k]: e.target.value })} /></label>)}</div>
    </> : <div className="py-16 text-center text-sm text-muted">No research ideas recorded yet.</div>}</div>
  </div>;
}

function Portfolio({ state, upsert, remove }: Props) {
  const [sel, setSel] = useState<string | null>(null);
  const current = state.portfolio.find((p) => p.id === sel) ?? state.portfolio[0];
  const blank: PortfolioItem = { id: uid("port"), title: "Untitled project", repo: "", docs: "", architecture: "", experiments: "", benchmarks: "", results: "", demo: "", report: "", updated: new Date().toISOString() };
  const fields: [keyof PortfolioItem, string][] = [["repo", "GitHub repository URL"], ["docs", "Documentation URL"], ["architecture", "Architecture description"], ["experiments", "Experiments summary"], ["benchmarks", "Benchmarks"], ["results", "Results"], ["demo", "Demo URL"], ["report", "Research report URL"]];
  return <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_1fr]">
    <div className="card h-fit p-3"><button className="btn mb-3 w-full justify-center" onClick={() => { upsert("portfolio", blank); setSel(blank.id); }}><Plus size={14} /> Add project</button>
      {state.portfolio.map((p) => <button key={p.id} onClick={() => setSel(p.id)} className={`mb-1 block w-full rounded-lg px-2.5 py-2 text-left ${current?.id === p.id ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}><div className="truncate text-[12px]">{p.title}</div></button>)}
    </div>
    <div className="card p-5">{current ? <>
      <div className="flex gap-2"><input className="input flex-1" value={current.title} onChange={(e) => upsert("portfolio", { ...current, title: e.target.value, updated: new Date().toISOString() })} /><button className="btn-danger" onClick={() => remove("portfolio", current.id)}><Trash2 size={14} /></button></div>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">{fields.map(([k, label]) => <label key={k} className="block text-[10px] font-semibold uppercase tracking-wider text-muted">{label}<input className="input mt-1 text-[12px] normal-case tracking-normal" value={String(current[k])} onChange={(e) => upsert("portfolio", { ...current, [k]: e.target.value, updated: new Date().toISOString() })} /></label>)}</div>
    </> : <div className="py-16 text-center text-sm text-muted">Add a project when you have runnable code and evidence.</div>}</div>
  </div>;
}

export default function WorkspacePage() {
  return <Suspense fallback={<div className="card p-8 text-muted">Loading workspace…</div>}><WorkspaceInner /></Suspense>;
}
