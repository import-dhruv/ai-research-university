import Link from "next/link";
import { notFound } from "next/navigation";
import { CONCEPT_SECTIONS, SECTION_LABELS, type SectionKey } from "@/lib/types";
import { concepts, conceptById, paperById, assessmentByConcept, domains, resolveConceptId } from "@/content";
import { scoreConcept } from "@/lib/quality";
import { Breadcrumbs, PageHeader, Bar } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { ConceptControls } from "@/components/ConceptControls";
import { Visualizer } from "@/components/Visualizers";
import { DomainIcon } from "@/components/Shell";

export function generateStaticParams() {
  return concepts.map((c) => ({ id: c.id }));
}

export default function ConceptPage({ params }: { params: { id: string } }) {
  const c = conceptById[params.id];
  if (!c) notFound();
  const d = domains.find((x) => x.id === c.domainId);
  const filled = CONCEPT_SECTIONS.filter((k) => c.sections[k]?.trim()).length;
  const hasAssessment = !!assessmentByConcept[c.id];
  const quality = scoreConcept(c);

  return (
    <div>
      <Breadcrumbs items={[
        { label: "University", href: "/university" },
        { label: d?.short ?? c.domainId, href: `/domain/${c.domainId}` },
        { label: c.subfield }, { label: c.title },
      ]} />
      <PageHeader eyebrow={`${c.field} · ${c.subfield} · ${c.module}`} title={c.title} description={<Markdown>{c.summary}</Markdown>}
        aside={<div className="flex flex-wrap items-center justify-end gap-2">
          <span className={`chip ${quality.verdict === "hand_authored" ? "border-accent/40 text-accent" : "border-warn/40 text-warn"}`}>{quality.verdict === "hand_authored" ? `${filled} sections` : quality.verdict === "generated_template" ? `${filled} template sections` : "outlined · content pipeline pending"}</span>
          <span className="chip">{c.difficulty}</span><span className="chip">{c.estMinutes} min</span>
          <span className={`chip ${quality.verdict === "hand_authored" ? "border-accent/40 text-accent" : quality.verdict === "outlined" ? "border-danger/40 text-danger" : "border-warn/40 text-warn"}`}>
            {quality.verdict === "hand_authored" ? `hand-authored · structural ${quality.score}/100` : quality.verdict === "generated_template" ? "generated template · not reviewed" : "outlined"}
          </span>
        </div>} />

      <div className="mb-6"><Bar value={(filled / 39) * 100} color={c.status === "deep" ? "#ffffff" : "#b8b8b8"} /></div>

      {c.canonicalId && <div className="card mb-5 border-accent/40 p-4 text-[12px] leading-6">
        <b className="text-foreground">Duplicate entry.</b> This page covers the same concept as <Link href={`/concept/${c.canonicalId}`} className="text-accent2 underline">{conceptById[c.canonicalId]?.title ?? c.canonicalId}</Link>. Use the canonical page; this alias remains for old links.
      </div>}

      {quality.verdict === "generated_template" && <div className="card mb-5 border-warn/40 p-4 text-[12px] leading-6">
        <b className="text-foreground">Generated template — not a reviewed lesson.</b> This page shares boilerplate with other generated pages, so its prose may not be specific to {c.title}. The structural heuristic reports {quality.score}/100, but that number is not an accuracy score and should not be read as one.
        {quality.flags.length > 0 && <span className="block text-muted-foreground">{quality.flags.join(" · ")}</span>}
        <Link href="/reference" className="mt-2 inline-block text-accent2">Study a hand-authored reference lesson instead →</Link>
      </div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_270px]">
        <div className="min-w-0 space-y-8">
          <ConceptControls conceptId={c.id} hasAssessment={hasAssessment} />

          {c.status === "deep" ? (
            <>
              {c.visual && <Visualizer kind={c.visual} />}
              {CONCEPT_SECTIONS.map((key) => {
                const body = c.sections[key];
                if (!body) return null;
                // A generated page's mastery rubric is boilerplate, often asking
                // for a repository or GPU experiment that does not fit the topic.
                // Do not present it as an assessment the learner must satisfy.
                if (quality.verdict === "generated_template" && (key === "mastery_assessment" || key === "implementation_submission")) {
                  return <section key={key} className="card border-warn/30 p-5">
                    <h2 className="mb-3 text-base font-semibold text-slate-100">{SECTION_LABELS[key]}</h2>
                    <p className="text-[12px] leading-6 text-muted-foreground">No mastery rubric is shown for this page. It is a generated template, and its rubric was boilerplate that did not match the topic. Use the <Link href="/start" className="text-accent2 underline">core path</Link> or a <Link href="/reference" className="text-accent2 underline">hand-authored lesson</Link> for assessed material.</p>
                  </section>;
                }
                return (
                  <section key={key} id={key} className="card p-5 md:p-6">
                    <h2 className="mb-3 text-base font-semibold text-slate-100">{SECTION_LABELS[key]}</h2>
                    <Markdown>{body}</Markdown>
                  </section>
                );
              })}
            </>
          ) : (
            <section className="card p-6">
              <h2 className="text-base font-semibold text-warn">This concept node is outlined, not yet authored</h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                The taxonomy, dependencies and task are real and usable. The learning page has not been written and reviewed, so it is not presented as if it were.
                You can still work through its position in the curriculum, the linked papers and the exercises below. To help promote it, use the Research Workspace to record a fundamental problem, assumptions, a derivation, code, and failure cases — then submit them through the content pipeline.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                {[
                  ["Fundamental problem", "What problem does this concept solve, and why did earlier approaches fail?"],
                  ["Mathematical core", "Write the formulation, assumptions and a derivation."],
                  ["Implementation", "Write a from-scratch implementation and verify it numerically."],
                  ["Failure analysis", "Identify when it breaks and what assumptions are violated."],
                ].map(([t, x]) => <div key={t} className="rounded-lg border border-line bg-panel2/50 p-4"><div className="text-[13px] font-semibold text-slate-200">{t}</div><div className="mt-1 text-xs text-muted">{x}</div></div>)}
              </div>
              <Link href="/workspace?tab=notebook" className="btn mt-5">Record research notes →</Link>
            </section>
          )}

          {!!c.papers?.length && (
            <section className="card p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-100">Research papers linked to this concept</h2>
              <div className="space-y-2">
                {c.papers.map((pid) => {
                  const p = paperById[pid];
                  return p ? <Link key={pid} href={`/papers/${p.id}`} className="block rounded-lg border border-line px-3 py-2 text-[12px] text-slate-300 hover:border-accent/50">{p.title} <span className="ml-2 font-mono text-[10px] text-muted">{p.year}</span></Link>
                    : <div key={pid} className="font-mono text-[11px] text-slate-600">{pid} · citation recorded, library entry pending</div>;
                })}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-4">
            <div className="label mb-3">39-section map</div>
            <div className="space-y-0.5">
              {CONCEPT_SECTIONS.map((k: SectionKey) => (
                <a key={k} href={`#${k}`} className={`block rounded px-2 py-[3px] text-[11px] ${c.sections[k] ? "text-slate-400 hover:text-accent hover:bg-panel2" : "text-slate-700"}`}>
                  {SECTION_LABELS[k]}
                </a>
              ))}
            </div>
          </div>
          <div className="card mt-4 p-4">
            <div className="label mb-3">Connections</div>
            <div className="space-y-2 text-[11px]">
              <div className="text-muted">Prerequisites</div>
              {c.prerequisites.length ? c.prerequisites.map((p) => { const id = resolveConceptId(p); return <Link key={p} href={`/concept/${id}`} className="block text-accent2 hover:text-accent">{conceptById[id]?.title ?? p}</Link>; }) : <div className="text-slate-600">none declared — see audit</div>}
              <div className="mt-3 text-muted">Related</div>
              {c.related.length ? c.related.map((p) => { const id = resolveConceptId(p); return <Link key={p} href={`/concept/${id}`} className="block text-accent2 hover:text-accent">{conceptById[id]?.title ?? p}</Link>; }) : <div className="text-slate-600">none declared</div>}
            </div>
          </div>
          {d && <Link href={`/domain/${d.id}`} className="card-hover mt-4 flex items-center gap-3 p-4">
            <DomainIcon name={d.icon} className="h-4 w-4" style={{ color: d.color }} />
            <span className="text-[12px] text-slate-300">{d.title}</span>
          </Link>}
        </aside>
      </div>
    </div>
  );
}
