import Link from "next/link";
import { PageHeader, Stat } from "@/components/ui";
import { domains } from "@/content";
import { domainResearch, researchDossiers } from "@/content/research";

export default function ResearchLibraryPage() {
  const sectionCount = researchDossiers.reduce((n, d) => n + Object.keys(d.sections).length, 0);
  const questionCount = researchDossiers.reduce((n, d) => n + d.questions.length, 0);
  return (
    <div>
      <PageHeader
        eyebrow="research library"
        title="Research documents and domain frontiers"
        description="Eighteen topic-specific research documents, eighteen domain-level scientific framings, and a path from each field's foundations to its unresolved questions. Every citation resolves to a paper in the library; no author, year or result is invented."
        aside={<Link href="/university" className="btn">University map →</Link>}
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Research documents" value={researchDossiers.length} hint="topic-specific" />
        <Stat label="Domain frontiers" value={domainResearch.length} hint="all 18 domains" />
        <Stat label="Sections" value={sectionCount} hint="adapted to each topic" />
        <Stat label="Open questions" value={questionCount} hint="established, active, speculative" />
      </div>

      <section className="mt-8">
        <div className="label mb-3">Research documents</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {researchDossiers.map((doc) => <Link key={doc.slug} href={`/domain/${doc.domainId}/research/${doc.slug}`} className="card-hover block p-5">
            <div className="flex flex-wrap gap-1"><span className="chip">{doc.domainId.replace(/-/g, " ")}</span><span className="chip">{Object.keys(doc.sections).length} sections</span></div>
            <h2 className="mt-3 text-base font-semibold text-foreground">{doc.title}</h2>
            <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{doc.subtitle}</p>
            <div className="mt-4 font-mono text-[10px] text-muted-foreground">{doc.citations.length} papers · {doc.questions.length} research questions</div>
          </Link>)}
        </div>
      </section>

      <section className="mt-10">
        <div className="label mb-3">Domain research frontiers</div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((d) => {
            const r = domainResearch.find((x) => x.domainId === d.id);
            return <Link key={d.id} href={`/domain/${d.id}`} className="card-hover block p-4">
              <div className="font-mono text-[10px] text-muted-foreground">{d.short}</div>
              <h3 className="mt-2 text-[13px] font-semibold text-foreground">{d.title}</h3>
              <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-muted-foreground">{r?.scientificProblem}</p>
              <div className="mt-3 text-[11px] text-accent2">Open domain research hub →</div>
            </Link>;
          })}
        </div>
      </section>
    </div>
  );
}
