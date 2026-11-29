"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, CircleDashed } from "lucide-react";
import { useStore } from "@/lib/store";
import { assessments, concepts, conceptById } from "@/content";
import { Markdown } from "@/components/Markdown";
import { PageHeader, Bar } from "@/components/ui";
import type { Question } from "@/lib/types";

type Grade = "full" | "partial" | "miss" | undefined;

function AssessmentInner() {
  const params = useSearchParams();
  const initial = params.get("concept") ?? assessments[0]?.conceptId ?? "";
  const [conceptId, setConceptId] = useState(initial);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const [submitted, setSubmitted] = useState(false);
  const { state, hydrated, setAssessmentScore, scheduleReview, setTaskState } = useStore();
  const assessment = assessments.find((a) => a.conceptId === conceptId);
  const concept = conceptById[conceptId];

  const score = useMemo(() => {
    if (!assessment) return { got: 0, total: 0 };
    const total = assessment.questions.reduce((s, q) => s + q.points, 0);
    const got = assessment.questions.reduce((s, q) => s + q.points * (grades[q.id] === "full" ? 1 : grades[q.id] === "partial" ? 0.5 : 0), 0);
    return { got, total };
  }, [assessment, grades]);

  const pct = score.total ? (score.got / score.total) * 100 : 0;
  const history = hydrated ? state.assessmentScores[conceptId] ?? [] : [];

  function submit() {
    if (!assessment || !hydrated) return;
    setAssessmentScore(conceptId, score.got, score.total);
    const passed = pct >= (assessment.passingScore ?? 75);
    setTaskState(`lesson-${conceptId}`, passed ? "assessment_passed" : "theory_completed");
    setTaskState(`assess-${conceptId}`, passed ? "assessment_passed" : "currently_learning");
    scheduleReview(conceptId, passed ? 3 : 1);
    setSubmitted(true);
  }

  return (
    <div>
      <PageHeader eyebrow="Mastery engine" title="Assessments"
        description="Derivation, proof, numerical, code, debugging, architecture and research-proposal questions. Solutions are revealed only after an attempt. Scores are separate from task completion." />

      <div className="card mb-5 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-2">Concept</span>
          <select className="input max-w-full py-1.5 text-[12px] sm:max-w-[420px]" value={conceptId} onChange={(e) => { setConceptId(e.target.value); setRevealed({}); setGrades({}); setSubmitted(false); }}>
            {assessments.map((a) => <option key={a.conceptId} value={a.conceptId}>{conceptById[a.conceptId]?.title ?? a.conceptId} · {a.questions.length} questions</option>)}
          </select>
          {concept && <Link href={`/concept/${concept.id}`} className="btn">Open learning page →</Link>}
          <span className="ml-auto font-mono text-[11px] text-muted">pass ≥ {assessment?.passingScore ?? 75}%</span>
        </div>
      </div>

      {assessment && <>
        {history.length > 0 && <div className="mb-5 card p-4">
          <div className="label mb-2">Attempt history</div>
          <div className="flex flex-wrap gap-2">{history.map((h, i) => <span key={i} className="chip">{new Date(h.date).toLocaleDateString()} · {h.score.toFixed(1)}/{h.total} · {Math.round(h.score / h.total * 100)}%</span>)}</div>
        </div>}

        <div className="space-y-4">
          {assessment.questions.map((q: Question, i) => (
            <div key={q.id} className="card p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] text-accent">Q{i + 1}</span>
                <span className="chip">{q.type}</span><span className="chip">{q.difficulty}</span><span className="chip">{q.points} pts</span>
              </div>
              <Markdown>{q.prompt}</Markdown>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button className="btn" onClick={() => setRevealed({ ...revealed, [q.id]: !revealed[q.id] })}>{revealed[q.id] ? "Hide solution" : "Attempted — reveal rubric & solution"}</button>
                <span className="text-[11px] text-muted">Grade yourself honestly against the rubric:</span>
                {(["full", "partial", "miss"] as const).map((g) => (
                  <button key={g} onClick={() => setGrades({ ...grades, [q.id]: g })} className={`chip ${grades[q.id] === g ? (g === "full" ? "border-accent/60 text-accent" : g === "partial" ? "border-warn/60 text-warn" : "border-danger/60 text-danger") : "hover:border-slate-500"}`}>
                    {g === "full" ? <CheckCircle2 size={11} /> : g === "partial" ? <CircleDashed size={11} /> : <Circle size={11} />}{g}
                  </button>
                ))}
              </div>
              {revealed[q.id] && <div className="mt-4 rounded-lg border border-line bg-panel2/50 p-4">
                <div className="label mb-2">Solution</div><Markdown>{q.solution}</Markdown>
                <div className="label mb-1 mt-4">Rubric</div><ul className="list-disc pl-5 text-[12px] text-muted">{q.rubric.map((r, k) => <li key={k}>{r}</li>)}</ul>
              </div>}
            </div>
          ))}
        </div>

        <div className="card sticky bottom-4 mt-5 flex flex-wrap items-center gap-4 border-accent/30 p-4">
          <div className="min-w-[160px] flex-1"><div className="mb-1 flex justify-between text-[11px] text-muted"><span>Self-graded score</span><span className="font-mono text-slate-200">{score.got.toFixed(1)} / {score.total} ({pct.toFixed(0)}%)</span></div><Bar value={pct} color={pct >= (assessment.passingScore ?? 75) ? "#22d3ee" : "#34d399"} /></div>
          <button className="btn-primary" disabled={!hydrated || Object.values(grades).filter(Boolean).length !== assessment.questions.length} onClick={submit}>Submit attempt & schedule review</button>
          {submitted && <span className="text-[11px] text-accent">Recorded. Next review scheduled by spaced repetition.</span>}
        </div>
      </>}
    </div>
  );
}

export default function AssessmentsPage() {
  return <Suspense fallback={<div className="card p-8 text-muted">Loading assessments…</div>}><AssessmentInner /></Suspense>;
}
