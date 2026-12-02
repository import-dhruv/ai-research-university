"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { EXPERIMENTS, EXPERIMENT_TRACKS, TRACK_META, type ExperimentTrack } from "@/content/experiments";
import { useStore } from "@/lib/store";
import { PageHeader, Bar } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 18;
const STATES = ["not_started", "running", "completed"] as const;

export default function ExperimentTrackPage() {
  const { track } = useParams<{ track: string }>();
  const valid = EXPERIMENT_TRACKS.includes(track as ExperimentTrack);
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [status, setStatus] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [open, setOpen] = useState<string | null>(null);
  const { state, hydrated, setExperimentState } = useStore();

  if (!valid) return <div className="card p-8">Unknown experiment section. <Link href="/experiments">Back to Experiment Studio</Link></div>;

  const activeTrack = track as ExperimentTrack;
  const list = EXPERIMENTS.filter((e) => e.track === activeTrack)
    .filter((e) => (difficulty === "all" || e.difficulty === difficulty))
    .filter((e) => !q || `${e.title} ${e.hypothesis} ${e.tools.join(" ")}`.toLowerCase().includes(q.toLowerCase()))
    .filter((e) => status === "all" || (state.experimentStates[e.id] ?? "not_started") === status);

  const inTrack = EXPERIMENTS.filter((e) => e.track === activeTrack);
  const completed = hydrated ? inTrack.filter((e) => state.experimentStates[e.id] === "completed").length : 0;
  const running = hydrated ? inTrack.filter((e) => state.experimentStates[e.id] === "running").length : 0;
  const meta = TRACK_META[activeTrack];

  return (
    <div>
      <PageHeader eyebrow={`Experiment studio · ${meta.title}`} title={meta.title}
        description={`${meta.description} ${inTrack.length.toLocaleString()} experiments in this section; ${completed} completed, ${running} running.`}
        aside={<Button asChild variant="outline" size="sm"><Link href="/experiments"><ArrowLeft size={14} /> All sections</Link></Button>} />

      <div className="card mb-5 flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search size={13} className="absolute left-3 top-2.5 text-muted-foreground" />
          <input className="input pl-9" placeholder="Search title, hypothesis or tool…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE_SIZE); }} />
        </div>
        <select className="input w-auto" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="all">All difficulties</option>{["foundational", "intermediate", "advanced", "research"].map((d) => <option key={d}>{d}</option>)}</select>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{list.length.toLocaleString()} found · {Math.round(completed / inTrack.length * 100)}% mastered</span>
      </div>
      <div className="mb-5"><Bar value={completed / inTrack.length * 100} /></div>

      <div className="space-y-3">
        {list.slice(0, limit).map((e) => {
          const current = hydrated ? (state.experimentStates[e.id] ?? "not_started") : "not_started";
          const isOpen = open === e.id;
          return <div key={e.id} className="card overflow-hidden">
            <button className="flex w-full items-start gap-3 p-4 text-left" onClick={() => setOpen(isOpen ? null : e.id)}>
              <Badge variant={current === "completed" ? "accent" : current === "running" ? "outline" : "secondary"} className="mt-0.5 shrink-0 font-mono">{current}</Badge>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-foreground">{e.title}</div>
                <div className="mt-1 flex flex-wrap gap-3 font-mono text-[10px] text-muted-foreground"><span>{e.difficulty}</span><span>~{e.estMinutes} min</span><span>{e.metrics.length} metrics</span>{e.crossField.length > 0 && <span>cross-field</span>}</div>
              </div>
              <Badge variant="outline" className="shrink-0">{isOpen ? "−" : "+"}</Badge>
            </button>
            {isOpen && <div className="border-t border-border p-4 text-[12px] leading-6 text-slate-300">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="label">Hypothesis</div><p>{e.hypothesis}</p>
                  <div className="label mt-4">Setup</div><p>{e.setup}</p>
                  <div className="label mt-4">Variables</div><p>{e.variables.join(" · ")}</p>
                  <div className="label mt-4">Baseline</div><p>{e.baseline}</p>
                </div>
                <div>
                  <div className="label">Steps</div><ol className="list-decimal space-y-1 pl-5">{e.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                  <div className="label mt-4">Metrics</div><p>{e.metrics.join(" · ")}</p>
                  <div className="label mt-4">Tools</div><p>{e.tools.join(" · ")}</p>
                  {e.crossField.length > 0 && <><div className="label mt-4">Cross-field links</div><p>{e.crossField.join(" · ")}</p></>}
                </div>
              </div>
              <div className="mt-4 rounded-md border border-border bg-secondary/50 p-3">
                <div className="label">Deliverable</div><p>{e.deliverable}</p>
                <div className="label mt-3">Completion checks</div><ul className="list-disc space-y-1 pl-5">{e.checks.map((c, i) => <li key={i}>{c}</li>)}</ul>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {STATES.map((s) => <Button key={s} size="sm" variant={current === s ? "accent" : "outline"} disabled={!hydrated} onClick={() => setExperimentState(e.id, s)}>{s}</Button>)}
                <Button asChild size="sm" variant="secondary"><Link href="/workspace?tab=experiments">Log in Experiment Tracker →</Link></Button>
              </div>
            </div>}
          </div>;
        })}
      </div>
      {list.length > limit && <div className="mt-6 text-center"><Button onClick={() => setLimit(limit + PAGE_SIZE)}>Show more ({list.length - limit} remaining)</Button></div>}
    </div>
  );
}
