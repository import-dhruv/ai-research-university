import Link from "next/link";
import { domains, canonicalConcepts as concepts, papers, projects, labs } from "@/content";
import { HAND_AUTHORED_IDS } from "@/lib/quality";
import { DomainIcon } from "@/components/Shell";
import { PageHeader } from "@/components/ui";

const PRINCIPLES = [
  ["First-principles", "Start from the fundamental problem, prior limitations, assumptions and failure modes — never a bare definition."],
  ["Mathematics before abstraction", "Formulation, notation, derivation, proof intuition, geometric reading and a worked numerical example."],
  ["Implementation before consumption", "Every major concept has a from-scratch implementation, a library version and a verified lab."],
  ["Research before memorization", "Read papers critically, reproduce experiments, run ablations, and propose falsifiable hypotheses."],
  ["No false completion", "Mastery requires demonstrated derivation, working code and a passed assessment — not opening a page."],
];

export default function UniversityPage() {
    return (
    <div>
      <PageHeader eyebrow="The university" title="A curriculum for independent AI research engineers"
        description="Twelve connected disciplines, a granular concept graph, a task sequencer, a research workspace and an honest coverage audit. Nothing here is marked complete without evidence." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {domains.map((d) => {
          const domainConcepts = concepts.filter((c) => c.domainId === d.id);
          return (
          <Link key={d.id} href={`/domain/${d.id}`} className="card-hover group p-5">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: `${d.color}18`, color: d.color }}>
                <DomainIcon name={d.icon} className="h-[18px] w-[18px]" />
              </div>
              <span className="font-mono text-[11px] text-muted">{domainConcepts.length} concept nodes</span>
            </div>
            <h2 className="mt-4 text-[15px] font-semibold text-slate-100 group-hover:text-black">{d.title}</h2>
            <p className="mt-2 text-xs leading-5 text-muted">{d.description}</p>
            <div className="mt-4 flex items-center gap-3 font-mono text-[10px] text-slate-500">
              <span>{d.fields.length} field{d.fields.length === 1 ? "" : "s"}</span><span>·</span><span>{domainConcepts.filter((c) => HAND_AUTHORED_IDS.has(c.id)).length} hand-authored</span><span>→</span>
            </div>
          </Link>
          );
        })}
      </div>

      <section className="mt-10">
        <div className="label mb-3">Operating principles</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          {PRINCIPLES.map(([t, d], i) => (
            <div key={t} className="card p-4">
              <div className="font-mono text-[10px] text-accent">0{i + 1}</div>
              <div className="mt-2 text-[13px] font-semibold text-slate-100">{t}</div>
              <p className="mt-2 text-[11px] leading-5 text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card mt-10 p-6">
        <div className="label mb-3">Current content state — measured, not claimed</div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[["Concept nodes", concepts.length], ["Hand-authored lessons", concepts.filter((c) => HAND_AUTHORED_IDS.has(c.id)).length], ["Projects", projects.length], ["Paper analyses", papers.length], ["Hands-on labs", labs.length]].map(([k, v]) => (
            <div key={String(k)}><div className="text-xl font-semibold text-slate-100">{v}</div><div className="text-[11px] text-muted">{k}</div></div>
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-xs leading-6 text-muted">
          Nodes without authored content are explicitly labelled <span className="chip">outlined</span> and counted in the{" "}
          <Link href="/audit">coverage audit</Link>. The <Link href="/labs">content pipeline</Link> promotes them only after
          derivation, code and assessment validation. See <code>scripts/validate_content.py</code> and{" "}
          <code>scripts/audit_content.py</code> for the automated checks.
        </p>
      </section>
    </div>
  );
}
