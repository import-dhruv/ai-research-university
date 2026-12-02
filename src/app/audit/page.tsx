import Link from "next/link";
import { concepts, projects, papers, tasks, labs, assessments } from "@/content";
import { runAudit } from "@/lib/audit";
import { auditPrerequisites } from "@/lib/prerequisites";
import { HAND_AUTHORED_IDS } from "@/lib/quality";
import { PageHeader, Bar, Stat } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function AuditPage() {
  const report = runAudit({ concepts, projects, papers, assessments, tasks, labs });
  const prereq = auditPrerequisites(concepts);
  const authored = concepts.filter((c) => HAND_AUTHORED_IDS.has(c.id)).length;
  const byCat = report.issues.reduce<Record<string, number>>((m, i) => { m[i.category] = (m[i.category] ?? 0) + 1; return m; }, {});
  return (
    <div>
      <PageHeader eyebrow="Curriculum coverage audit" title={`Coverage completeness: ${report.score}/100`}
        description="Generated from content data at request time. These numbers measure presence, not correctness: a section can exist and still be wrong. For authorship and template warnings, use the Content Audit page." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Concept nodes" value={report.totals.concepts} hint={`${authored} hand-authored · ${report.totals.concepts - authored} templates/outlined`} />
        <Stat label="Projects / papers" value={`${report.totals.projects} / ${report.totals.papers}`} />
        <Stat label="Tasks" value={report.totals.tasks} hint={`${report.totals.labs} labs · ${report.totals.assessments} assessments`} />
        <Stat label="Issues" value={report.issues.length} hint={`${report.issues.filter((i) => i.severity === "critical").length} critical`} />
      </div>

      <section className="card mt-6 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-100">Measured coverage</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            ["From-scratch section present (not verified)", report.coverage.conceptsWithImplementation / report.totals.concepts],
            ["Concepts with mastery assessment", report.coverage.conceptsWithAssessment / report.totals.concepts],
            ["Concepts with declared prerequisites", report.coverage.conceptsWithPrerequisites / report.totals.concepts],
            ["Concepts with research references", report.coverage.conceptsWithPapers / report.totals.concepts],
            ["Concepts with interactive visual", report.coverage.conceptsWithVisual / report.totals.concepts],
            ["Section presence in deep pages (not correctness)", report.coverage.deepSectionFill],
          ].map(([label, v]) => <div key={String(label)}><div className="mb-1 flex justify-between text-[11px]"><span className="text-slate-300">{label}</span><span className="font-mono text-muted">{(Number(v) * 100).toFixed(1)}%</span></div><Bar value={Number(v) * 100} color={Number(v) > 0.6 ? "#ffffff" : Number(v) > 0.2 ? "#b8b8b8" : "#8a8a8a"} /></div>)}
        </div>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-100">Prerequisite graph</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Declared prerequisites" value={prereq.declared} hint={`of ${prereq.total} concepts`} />
          <Stat label="Missing targets" value={prereq.missing.length} hint="links to unknown ids" />
          <Stat label="Cycles" value={prereq.cycles.length} hint="must be zero" />
          <Stat label="Root concepts" value={prereq.roots.length} hint="no prerequisite declared" />
        </div>
        {prereq.cycles.length > 0 && <div className="mt-4 rounded-md border border-danger/40 p-3 text-[11px] leading-5 text-danger">
          {prereq.cycles.slice(0, 5).map((c) => <div key={c.join(">")}>{c.join(" → ")}</div>)}
        </div>}
        {prereq.missing.length > 0 && <p className="mt-3 text-[11px] leading-5 text-muted">First missing targets: {prereq.missing.slice(0, 6).map((m) => `${m.concept} → ${m.prerequisite}`).join(" · ")}</p>}
        <p className="mt-3 text-[11px] leading-5 text-muted">A root is not automatically wrong — foundational concepts legitimately have no prerequisite. It is listed so that an accidentally empty chain is visible.</p>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-100">Issue categories</h2>
        <div className="flex flex-wrap gap-2">{Object.entries(byCat).map(([k, v]) => <span key={k} className="chip">{k}: {v}</span>)}</div>
      </section>

      <section className="card mt-6 overflow-hidden">
        <div className="border-b border-line px-5 py-3 text-sm font-semibold text-slate-100">Open issues ({report.issues.length})</div>
        <div className="max-h-[640px] overflow-y-auto">
          {report.issues.slice(0, 120).map((i) => <div key={i.id} className="flex flex-wrap items-center gap-3 border-b border-line/60 px-5 py-2.5 text-[11px]">
            <span className={`chip ${i.severity === "critical" ? "border-danger/40 text-danger" : i.severity === "warning" ? "border-warn/40 text-warn" : ""}`}>{i.severity}</span>
            <span className="w-44 shrink-0 text-slate-500">{i.category}</span>
            <span className="min-w-[200px] flex-1 text-slate-300">{i.message}</span>
            {i.href && <Link href={i.href} className="font-mono text-accent2">open →</Link>}
          </div>)}
          {report.issues.length > 120 && <div className="px-5 py-3 text-[11px] text-muted">Showing first 120 of {report.issues.length}. The full list is generated from the same content data.</div>}
        </div>
      </section>
      <p className="mt-5 text-[11px] leading-6 text-muted">Generated {new Date(report.generated).toLocaleString()}. The same rules run in CI. The site is a live preview: unresolved issues are listed here rather than hidden. “Hand-authored” means the prose was written for the concept; it does not mean every coverage gate is satisfied.</p>
    </div>
  );
}
