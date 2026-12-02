"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { papers, paperById } from "@/content";
import { buildStudyGuide, STUDY_STAGE_COUNT } from "@/lib/studyGuide";
import { useStore } from "@/lib/store";
import { Breadcrumbs, PageHeader, Bar } from "@/components/ui";
import { Markdown } from "@/components/Markdown";

export default function PaperStudyPage() {
  const { id } = useParams<{ id: string }>();
  const p = paperById[id];
  const { state, hydrated, updatePaperProgress, setTaskState, scheduleReview } = useStore();
  const [justSaved, setJustSaved] = useState(false);
  const guide = useMemo(() => (p ? buildStudyGuide(p) : []), [p]);
  const progress = hydrated ? state.paperProgress[id] : undefined;
  const stageIndex = Math.min(progress?.stage ?? 0, STUDY_STAGE_COUNT - 1);
  const stage = guide[stageIndex];
  const completed = progress?.completed ?? [];

  if (!p) return <div className="card p-8">Paper not found. <Link href="/papers">Back to papers</Link></div>;

  function go(next: number) {
    if (!hydrated) return;
    updatePaperProgress(id, { stage: Math.max(0, Math.min(STUDY_STAGE_COUNT - 1, next)) });
    setJustSaved(false);
    window.scrollTo({ top: 0 });
  }
  function complete() {
    if (!stage || !hydrated) return;
    const done = Array.from(new Set([...completed, stage.id]));
    const allDone = done.length >= STUDY_STAGE_COUNT;
    updatePaperProgress(id, { completed: done, stage: allDone ? STUDY_STAGE_COUNT - 1 : Math.min(stageIndex + 1, STUDY_STAGE_COUNT - 1), reproduced: done.includes("reproduce") });
    if (allDone) {
      setTaskState(`paper-${id}`, "mastered");
      scheduleReview(p!.id, 3);
    }
    setJustSaved(true);
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: "Research Papers", href: "/papers" }, { label: p.sequence }, { label: p.title.slice(0, 44) }, { label: "Guided study" }]} />
      <PageHeader eyebrow={`Guided mastery · ${p.sequence} · paper ${p.readingOrder}`} title={p.title}
        description={`${p.authors} · ${p.year} · ${p.venue} — one stage at a time. ${completed.length}/${STUDY_STAGE_COUNT} stages complete.`}
        aside={<div className="flex flex-wrap justify-end gap-2">
          <Link href={`/papers/${id}`} className="btn"><ArrowLeft size={14} /> Paper analysis</Link>
          {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="btn">Original <ExternalLink size={13} /></a>}
        </div>} />

      <div className="card mb-5 p-4">
        <div className="mb-2 flex items-center justify-between text-[11px]"><span className="text-slate-300">Stage {stageIndex + 1} of {STUDY_STAGE_COUNT}</span><span className="font-mono text-muted">{Math.round(completed.length / STUDY_STAGE_COUNT * 100)}% mastered</span></div>
        <Bar value={completed.length / STUDY_STAGE_COUNT * 100} />
        <div className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-7">
          {guide.map((s, i) => (
            <button key={s.id} onClick={() => go(i)} title={s.title}
              className={`flex h-8 items-center justify-center rounded border text-[10px] ${i === stageIndex ? "border-accent/60 bg-accent/10 text-accent" : completed.includes(s.id) ? "border-accent/30 text-accent" : "border-line text-muted hover:border-slate-500"}`}>
              {completed.includes(s.id) ? <CheckCircle2 size={13} /> : <span>{i + 1}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_260px]">
        <div className="space-y-5">
          <section className="card p-5 md:p-6">
            <div className="flex items-center gap-2"><span className="chip">{stage?.minutes ?? 0} min</span><span className="chip">{completed.includes(stage?.id ?? "") ? "complete" : "in progress"}</span></div>
            <h2 className="mt-4 text-xl font-semibold text-slate-100">{stage?.title}</h2>
            <p className="mt-2 text-[13px] leading-6 text-accent2">{stage?.goal}</p>
            <div className="mt-5">
              <div className="label mb-2">Do this now</div>
              <ol className="space-y-3">{stage?.instructions.map((x, i) => <li key={i} className="flex gap-3 text-[13px] leading-6 text-slate-300"><span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span><span>{x}</span></li>)}</ol>
            </div>
            <div className="mt-6">
              <div className="label mb-2">Questions you must answer before continuing</div>
              <ul className="space-y-1.5">{stage?.questions.map((q, i) => <li key={i} className="flex gap-2 text-[12px] leading-6 text-slate-300"><span className="text-warn">?</span>{q}</li>)}</ul>
            </div>
            <div className="mt-6 rounded-lg border border-line bg-panel2/50 p-4">
              <div className="label">Expected deliverable</div>
              <div className="mt-1 text-[12px] leading-6 text-slate-200">{stage?.deliverable}</div>
              <div className="label mt-4">Completion check</div>
              <div className="mt-1 text-[12px] leading-6 text-muted">{stage?.check}</div>
            </div>
          </section>

          <section className="card p-5">
            <div className="label mb-2">Stage notes (saved locally)</div>
            <textarea className="input min-h-[220px] font-mono text-[12px] leading-6"
              value={progress?.notes?.[stage?.id ?? ""] ?? ""}
              disabled={!hydrated}
              placeholder="Write your derivation, answers, numbers and observations here…"
              onChange={(e) => updatePaperProgress(id, { notes: { ...(progress?.notes ?? {}), [stage?.id ?? ""]: e.target.value } })} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button className="btn" disabled={stageIndex === 0} onClick={() => go(stageIndex - 1)}><ArrowLeft size={14} /> Previous</button>
              <button className="btn-primary" disabled={!hydrated || completed.includes(stage?.id ?? "")} onClick={complete}>
                <CheckCircle2 size={14} /> {completed.includes(stage?.id ?? "") ? "Stage complete" : stageIndex === STUDY_STAGE_COUNT - 1 ? "Finish paper mastery" : "Mark complete & continue"}
              </button>
              {justSaved && <span className="text-[11px] text-accent">Saved. {completed.length >= STUDY_STAGE_COUNT ? "Paper mastered." : "Next stage unlocked."}</span>}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card h-fit p-4">
            <div className="label mb-3">All 14 stages</div>
            <div className="space-y-1">{guide.map((s, i) => (
              <button key={s.id} onClick={() => go(i)} className={`flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-[11px] ${i === stageIndex ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-panel2"}`}>
                {completed.includes(s.id) ? <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-accent" /> : <Circle size={12} className="mt-0.5 shrink-0" />}
                <span>{s.title}</span>
              </button>
            ))}</div>
          </div>
          <div className="card h-fit p-4">
            <div className="label mb-2">Related learning assets</div>
            <Link href="/workspace?tab=experiments" className="block text-[11px] text-accent2">Log a reproduction experiment →</Link>
            <Link href="/workspace?tab=papers" className="mt-2 block text-[11px] text-accent2">Add paper notes →</Link>
            <Link href="/reading" className="mt-2 block text-[11px] text-accent2">Return to reading sequence →</Link>
          </div>
          <div className="card h-fit p-4 text-[11px] leading-5 text-muted">
            Mastery is recorded only when all 14 stages are complete. Open this page, read one stage, write the deliverable, then mark it. A stage you cannot produce evidence for is a weakness to schedule, not a box to tick.
          </div>
        </aside>
      </div>
    </div>
  );
}
