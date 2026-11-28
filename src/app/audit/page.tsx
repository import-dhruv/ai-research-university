import Link from "next/link";
import { concepts, projects, papers, tasks, labs, assessments } from "@/content";
import { runAudit } from "@/lib/audit";
import { PageHeader, Bar, Stat } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function AuditPage() {
  const report = runAudit({ concepts, projects, papers, assessments, tasks, labs });
  const byCat = report.issues.reduce<Record<string, number>>((m, i) => { m[i.category] = (m[i.category] ?? 0) + 1; return m; }, {});
  return (
    <div>
      <PageHeader eyebrow="Curriculum coverage audit" title={`Coverage score: ${report.score}/100`}
        description="Generated from content data at request time. This page never claims completeness without evidence: outlined nodes are counted, missing implementations and assessments are listed, and broken references are reported." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Concepts" value={report.totals.concepts} hint={`${report.totals.deepConcepts} deep / ${report.totals.outlinedConcepts} outlined`} />
        <Stat label="Projects / papers" value={`${report.totals.projects} / ${report.totals.papers}`} />
        <Stat label="Tasks" value={report.totals.tasks} hint={`${report.totals.labs} labs · ${report.totals.assessments} assessments`} />
        <Stat label="Issues" value={report.issues.length} hint={`${report.issues.filter((i) => i.severity === "critical").length} critical`} />
      </div>

      <section className="card mt-6 p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-100">Measured coverage</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["Concepts with from-scratch implementation", report.coverage.conceptsWithImplementation / report.totals.concepts],
            ["Concepts with mastery assessment", report.coverage.conceptsWithAssessment / report.totals.concepts],
            ["Concepts with declared prerequisites", report.coverage.conceptsWithPrerequisites / report.totals.concepts],
            ["Concepts with research references", report.coverage.conceptsWithPapers / report.totals.concepts],
            ["Concepts with interactive visual", report.coverage.conceptsWithVisual / report.totals.concepts],
            ["Deep-page section fill rate", report.coverage.deepSectionFill],
          ].map(([label, v]) => <div key={String(label)}><div className="mb-1 flex justify-between text-[11px]"><span className="text-slate-300">{label}</span><span className="font-mono text-muted">{(Number(v) * 100).toFixed(1)}%</span></div><Bar value={Number(v) * 100} color={Number(v) > 0.6 ? "#58e1c4" : Number(v) > 0.2 ? "#f0b46b" : "#f2748b"} /></div>)}
        </div>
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
          {report.issues.length > 120 && <div className="px-5 py-3 text-[11px] text-muted">Showing first 120 of {report.issues.length}. Full report: <code>npm run audit</code></div>}
        </div>
      </section>
      <p className="mt-5 text-[11px] leading-6 text-muted">Generated {new Date(report.generated).toLocaleString()}. The same rules run in <code>scripts/audit_content.py</code> for CI; a module can only be published when its critical issues are resolved.</p>
    </div>
  );
}
