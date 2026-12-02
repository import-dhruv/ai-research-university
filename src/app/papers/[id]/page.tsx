import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Github } from "lucide-react";
import { papers, paperById } from "@/content";
import { Breadcrumbs, PageHeader, StateMenu } from "@/components/ui";

export function generateStaticParams() { return papers.map((p) => ({ id: p.id })); }

export default function PaperPage({ params }: { params: { id: string } }) {
  const p = paperById[params.id];
  if (!p) notFound();
  const a = p.analysis;
  const groups: [string, string][] = [
    ["1. Research problem", a.problem], ["2. Motivation", a.motivation], ["3. Previous approaches", a.previous],
    ["4. Core contribution", a.contribution], ["5. Mathematical formulation", a.formulation], ["6. Methodology", a.methodology],
    ["7. Architecture", a.architecture], ["8. Experimental setup", a.experiments], ["9. Datasets", a.datasets],
    ["10. Results", a.results], ["11. Limitations", a.limitations], ["12. Critical analysis", a.critique],
  ];
  return (
    <div>
      <Breadcrumbs items={[{ label: "Research Papers", href: "/papers" }, { label: p.sequence }, { label: p.title }]} />
      <PageHeader eyebrow={`${p.sequence} · #${p.readingOrder} · ${p.category}`} title={p.title}
        description={`${p.authors} · ${p.year} · ${p.venue}`}
        aside={<div className="flex flex-wrap items-center justify-end gap-2">
          <Link href={`/papers/${p.id}/study`} className="btn-primary">Study this paper, one stage at a time →</Link>
          {p.url && <a className="btn" href={p.url} target="_blank" rel="noreferrer">Original paper <ExternalLink size={13} /></a>}
          {p.codeUrl && <a className="btn" href={p.codeUrl} target="_blank" rel="noreferrer">Code <Github size={13} /></a>}
          <StateMenu taskId={`paper-${p.id}`} />
        </div>} />
      <div className="mb-6 flex flex-wrap gap-2">
        <span className="chip">reproduction difficulty: {a.reproductionDifficulty}</span>
        {p.domains.map((d) => <Link key={d} href={`/domain/${d}`} className="chip hover:border-accent/50">{d}</Link>)}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {groups.map(([title, body]) => <section key={title} className="card p-5"><h2 className="mb-2 text-[13px] font-semibold text-slate-100">{title}</h2><p className="text-[12px] leading-6 text-slate-300">{body}</p></section>)}
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {([["13. Implementation tasks", a.implementationTasks], ["14. Follow-up work", a.followUps], ["15. Open research questions", a.openQuestions]] as [string, string[]][]).map(([title, items]) => (
          <section key={String(title)} className="card p-5"><h2 className="mb-3 text-[13px] font-semibold text-slate-100">{title}</h2><ul className="space-y-2 text-[12px] leading-6 text-slate-300">{items.map((x, i) => <li key={i} className="flex gap-2"><span className="font-mono text-accent">{i + 1}.</span>{x}</li>)}</ul></section>
        ))}
      </div>
      <div className="card mt-5 p-5 text-[12px] leading-6 text-muted">
        <b className="text-slate-200">16. Reproduce it.</b> Record the hypothesis, configuration, dataset, metrics and discrepancies in the{" "}
        <Link href="/workspace?tab=experiments">Experiment Tracker</Link>. A reproduction is not complete until you have run the experiments, performed at least one ablation and documented the differences from the reported numbers.
      </div>
    </div>
  );
}
