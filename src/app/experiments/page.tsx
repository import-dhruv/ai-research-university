import Link from "next/link";
import { ArrowRight, ClipboardCheck, Eye, Gamepad2 } from "lucide-react";
import { PageHeader, Stat } from "@/components/ui";
import { EXPERIMENTS, EXPERIMENT_TRACKS, TRACK_META } from "@/content/experiments";

const ICONS: Record<string, React.ElementType> = { rl: Gamepad2, interpretability: Eye, evals: ClipboardCheck };

export default function ExperimentsHub() {
  const rl = EXPERIMENTS.filter((e) => e.track === "rl").length;
  const interp = EXPERIMENTS.filter((e) => e.track === "interpretability").length;
  const evals = EXPERIMENTS.filter((e) => e.track === "evals").length;
  const cross = EXPERIMENTS.filter((e) => e.crossField.length > 0).length;
  return (
    <div>
      <PageHeader eyebrow="Experiment studio" title={`${EXPERIMENTS.length.toLocaleString()} designed experiments`}
        description="Three separate laboratories: reinforcement learning, interpretability and evaluation science. Every experiment has a hypothesis, controlled variables, a baseline, verification checks and a required deliverable. Cross-field variants are included." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="RL experiments" value={rl.toLocaleString()} hint="algorithms × environments × conditions" />
        <Stat label="Interpretability" value={interp.toLocaleString()} hint="methods × targets × interventions" />
        <Stat label="Evaluation" value={evals.toLocaleString()} hint="audits × models × controls" />
        <Stat label="Cross-field variants" value={cross.toLocaleString()} hint="combined tracks" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {EXPERIMENT_TRACKS.map((track) => {
          const Icon = ICONS[track];
          const n = EXPERIMENTS.filter((e) => e.track === track).length;
          const meta = TRACK_META[track];
          return <Link key={track} href={`/experiments/${track}`} className="card-hover p-6">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-secondary text-foreground"><Icon size={18} /></div>
              <span className="font-mono text-[11px] text-muted">{n.toLocaleString()}</span>
            </div>
            <h2 className="mt-5 text-base font-semibold text-foreground">{meta.title}</h2>
            <p className="mt-2 text-[12px] leading-6 text-muted">{meta.description}</p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-accent2">Open section <ArrowRight size={13} /></div>
          </Link>;
        })}
      </div>
      <div className="card mt-6 p-5 text-[12px] leading-6 text-muted">
        Progress is local-first. Mark an experiment running or completed, then use the Research Workspace → Experiment Tracker to record hyperparameters, metrics and reproducibility information. A completed experiment requires a logged baseline, at least one control or ablation, and a written conclusion.
      </div>
    </div>
  );
}
