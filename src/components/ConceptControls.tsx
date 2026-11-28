"use client";

import Link from "next/link";
import { AdvanceButton, StateMenu } from "@/components/ui";
import { useStore } from "@/lib/store";

export function ConceptControls({ conceptId, hasAssessment }: { conceptId: string; hasAssessment: boolean }) {
  const { state, hydrated, setState } = useStore();
  const s = hydrated ? state.taskStates[`lesson-${conceptId}`] : undefined;
  const evidence = hydrated ? (state.evidence[conceptId] ?? "") : "";
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <StateMenu taskId={`lesson-${conceptId}`} />
        <AdvanceButton taskId={`lesson-${conceptId}`} />
        {hasAssessment && <Link href={`/assessments?concept=${conceptId}`} className="btn">Take assessment →</Link>}
      </div>
      <div className="mt-3 text-[11px] leading-5 text-muted">
        Mastery requires: derivation reproduced, from-scratch implementation committed, failure case explained, and assessment score ≥ 80%. Current state: <span className="font-mono text-slate-300">{s ?? "not_started"}</span>.
      </div>
      <label className="mt-3 block text-[10px] font-semibold uppercase tracking-wider text-muted">Evidence URL (repository, notebook, derivation scan)</label>
      <input className="input mt-1" placeholder="https://github.com/…" value={evidence} disabled={!hydrated}
        onChange={(e) => { const v = e.target.value; setState((p) => ({ ...p, evidence: { ...p.evidence, [conceptId]: v } })); }} />
    </div>
  );
}
