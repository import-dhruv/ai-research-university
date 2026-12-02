import Link from "next/link";
import { PageHeader, Stat } from "@/components/ui";
import { referenceLessons, REFERENCE_CONCEPT_SLUGS } from "@/content/referenceLessons";
import { conceptById } from "@/content";

export default function ReferencePage() {
  return (
    <div>
      <PageHeader eyebrow="Reference lessons" title="Ten lessons that teach the subject itself"
        description="These are the standard examples of the platform: topic-specific explanations, real derivations, executable code, controlled experiments and honest failure analysis. Study these before trusting any generated lesson." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Reference lessons" value={10} hint="6 concepts + 4 full studies" />
        <Stat label="With derivation" value={10} hint="step-by-step, not formula lists" />
        <Stat label="With code" value={10} hint="verified, topic-specific" />
        <Stat label="With experiment" value={10} hint="hypothesis + metric + control" />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {REFERENCE_CONCEPT_SLUGS.map((slug) => {
          const c = conceptById[slug];
          return c ? <Link key={slug} href={`/concept/${slug}`} className="card-hover p-5">
            <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-muted-foreground">concept · {c.domainId}</span><span className="chip">reviewed</span></div>
            <h2 className="mt-3 text-base font-semibold text-foreground">{c.title}</h2>
            <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{c.summary}</p>
            <div className="mt-4 text-[11px] text-accent2">Open 39-section lesson →</div>
          </Link> : null;
        })}
        {referenceLessons.map((l) => <Link key={l.slug} href={`/reference/${l.slug}`} className="card-hover p-5">
          <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-muted-foreground">{l.domainId} · {l.level}</span><span className="chip">reference study</span></div>
          <h2 className="mt-3 text-base font-semibold text-foreground">{l.title}</h2>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{l.summary}</p>
          <div className="mt-4 text-[11px] text-accent2">Open topic-specific study →</div>
        </Link>)}
      </div>
    </div>
  );
}
