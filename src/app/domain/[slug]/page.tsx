import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { domains, domainById, concepts, projects, tasks, papers, labs } from "@/content";
import { slug } from "@/content/domains";
import { DERIVATIONS } from "@/content/derivations";
import { domainResearchById, dossiersByDomain } from "@/content/research";
import { HAND_AUTHORED_IDS } from "@/lib/quality";
import { DomainIcon } from "@/components/Shell";
import { Breadcrumbs, PageHeader, Stat } from "@/components/ui";
import { Markdown } from "@/components/Markdown";

const MATH_GROUP = ["mathematics", "linear-algebra", "calculus", "probability-statistics", "optimization", "information-theory", "discrete-math"];

export function generateStaticParams() {
  return domains.map((d) => ({ slug: d.id }));
}

export default function DomainPage({ params }: { params: { slug: string } }) {
  const d = domainById[params.slug];
  if (!d) notFound();
  const r = domainResearchById.get(d.id);
  if (!r) notFound();
  const group = MATH_GROUP.includes(d.id) ? MATH_GROUP : [d.id];
  const cn = concepts.filter((c) => c.domainId === d.id);
  const authored = cn.filter((c) => HAND_AUTHORED_IDS.has(c.id));
  const dossiers = dossiersByDomain.get(d.id) ?? [];
  const projectsIn = projects.filter((p) => p.domainId === d.id).length;
  const tasksIn = tasks.filter((t) => t.domainId === d.id).length;
  const papersIn = papers.filter((p) => p.domains.includes(d.id));
  const labsIn = labs.filter((l) => l.domainId === d.id).length;
  const derivationsIn = DERIVATIONS.filter((x) => x.domainId === d.id).length;
  const keyPapers = r.keyPaperIds.map((id) => papersIn.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);

  const researchCards = [
    ["Historical development", r.historicalDevelopment],
    ["Mathematical foundations", r.foundations],
    ["Core theoretical framework", r.coreFramework],
    ["Mechanistic understanding", r.mechanisms],
    ["Critical research analysis", r.criticalAnalysis],
    ["Open research frontier", r.frontier],
    ["How to investigate this field", r.investigationMethod],
  ] as const;

  return (
    <div>
      <Breadcrumbs items={[{ label: "University", href: "/university" }, { label: d.title }]} />
      <PageHeader
        eyebrow={`research platform · ${d.fields.length} field${d.fields.length === 1 ? "" : "s"} · ${cn.length} concept nodes`}
        title={d.title}
        description={`Research platform for ${d.short}: scientific foundations, mechanisms, literature, critical analysis, open problems and the route to independent investigation.`}
        aside={<div className="flex flex-wrap items-center justify-end gap-2">
          {group.length > 1 && <span className="chip">math group</span>}
          <span className="chip"><DomainIcon name={d.icon} className="h-3 w-3" style={{ color: d.color }} /> {d.short}</span>
        </div>}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Concept nodes" value={cn.length} hint={`${authored.length} hand-authored`} />
        <Stat label="Research documents" value={dossiers.length} hint="topic-specific" />
        <Stat label="Papers indexed" value={papersIn.length} hint={`${keyPapers.length} selected foundations`} />
        <Stat label="Derivations" value={derivationsIn} hint="theory and experiment" />
        <Stat label="Labs / projects" value={`${labsIn} / ${projectsIn}`} hint={`${tasksIn} tasks`} />
      </div>

      {group.length > 1 && <div className="card mt-5 flex flex-wrap gap-2 p-4">
        {group.map((id) => <Link key={id} href={`/domain/${id}`} className={`chip ${id === d.id ? "border-accent/50 text-accent" : ""}`}>{domainById[id]?.short ?? id}</Link>)}
      </div>}

      <section className="card mt-6 p-6">
        <div className="label mb-3">The scientific problem</div>
        <div className="max-w-4xl text-[14px] leading-7 text-foreground"><Markdown>{r.scientificProblem}</Markdown></div>
        <div className="mt-4 border-t border-line pt-3 text-[12px] leading-6 text-muted-foreground">Taxonomy description: {d.description}</div>
      </section>

      {dossiers.length > 0 && <section className="mt-8">
        <div className="label mb-3">Research documents · written for this topic</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {dossiers.map((doc) => <Link key={doc.slug} href={`/domain/${d.id}/research/${doc.slug}`} className="card-hover block p-5">
            <div className="flex flex-wrap gap-1"><span className="chip">research document</span><span className="chip">{doc.tags[0]}</span></div>
            <h2 className="mt-3 text-base font-semibold text-foreground">{doc.title}</h2>
            <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{doc.subtitle}</p>
            <div className="mt-4 flex gap-4 font-mono text-[10px] text-muted-foreground"><span>{Object.keys(doc.sections).length} sections</span><span>{doc.citations.length} papers</span><span>{doc.questions.length} questions</span></div>
            <div className="mt-3 text-[11px] text-accent2">Open document →</div>
          </Link>)}
        </div>
      </section>}

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          {researchCards.map(([title, body]) => <section key={title} className="card p-5 md:p-6">
            <h2 className="mb-3 text-sm font-semibold text-foreground">{title}</h2>
            <div className="text-[13px] leading-7"><Markdown>{body}</Markdown></div>
          </section>)}

          <section className="card p-5 md:p-6">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Fundamental assumptions</h2>
            <ul className="list-disc space-y-2 pl-5 text-[13px] leading-6 text-slate-300">{r.assumptions.map((a, i) => <li key={i}><Markdown>{a}</Markdown></li>)}</ul>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
          <section className="card p-5">
            <div className="label mb-3">Foundational literature</div>
            <div className="space-y-3">
              {keyPapers.map((p) => <div key={p.id} className="rounded-md border border-border p-3">
                <Link href={`/papers/${p.id}`} className="block text-[12px] font-medium leading-5 text-foreground hover:text-accent2">{p.title}</Link>
                <div className="mt-1 font-mono text-[10px] leading-4 text-muted-foreground">{p.authors} · {p.year} · {p.venue}</div>
                <Link href={`/papers/${p.id}/study`} className="mt-2 inline-block text-[11px] text-accent2">14-stage study →</Link>
              </div>)}
              <Link href="/reading" className="block text-[11px] text-accent2">All {papersIn.length} papers in this domain →</Link>
            </div>
          </section>

          <section className="card p-5">
            <div className="label mb-3">Research tools</div>
            <div className="space-y-2 text-[12px]">
              <Link href="/derivations" className="block text-accent2">Derivation laboratory →</Link>
              <Link href="/experiments" className="block text-accent2">Experiment studio →</Link>
              <Link href="/graph" className="block text-accent2">Prerequisite graph →</Link>
              <Link href="/workspace?tab=ideas" className="block text-accent2">Record a falsifiable idea →</Link>
              <Link href="/quality" className="block text-accent2">Authorship and quality →</Link>
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <div className="label">Topic taxonomy · preserved navigation</div>
          <span className="font-mono text-[10px] text-muted-foreground">{cn.length} nodes · {d.fields.length} fields</span>
        </div>
        <div className="space-y-4">
          {d.fields.map((f) => {
            const fieldConcepts = cn.filter((c) => c.field === f.title);
            return <details key={f.id} className="card p-5" open={cn.length <= 30}>
              <summary className="mb-4 flex cursor-pointer items-center justify-between gap-3 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-foreground">{f.title}</h2>
                <span className="font-mono text-[10px] text-muted-foreground">FIELD · {fieldConcepts.length} nodes</span>
              </summary>
              <div className="space-y-4">
                {(f.children ?? []).map((s) => <div key={s.id}>
                  <div className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-accent2"><ChevronRight size={13} />{s.title}</div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {(s.children ?? []).map((m) => <div key={m.id} className="rounded-lg border border-line bg-panel2/50 p-3">
                      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{m.title}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(m.topics ?? []).map((t) => {
                          const c = cn.find((x) => x.title === t || x.id === `${d.id}--${slug(t)}`);
                          const label = c ? c.title : t;
                          return <Link key={t} href={c ? `/concept/${c.id}` : `/search?q=${encodeURIComponent(t)}`} className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[12px] text-slate-300 hover:text-accent">
                            <span className="truncate">{label}</span>
                            {c && (HAND_AUTHORED_IDS.has(c.id) ? <span className="font-mono text-[9px] text-accent">authored</span> : c.status === "deep" ? <span className="font-mono text-[9px] text-warn">template</span> : null)}
                          </Link>;
                        })}
                      </div>
                    </div>)}
                  </div>
                </div>)}
              </div>
            </details>;
          })}
        </div>
      </section>
    </div>
  );
}
