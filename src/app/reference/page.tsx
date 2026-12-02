import Link from "next/link";
import { PageHeader, Stat } from "@/components/ui";
import { referenceLessons, REFERENCE_CONCEPT_SLUGS } from "@/content/referenceLessons";
import { conceptById } from "@/content";

export default function ReferencePage() {
  return (
    <div>
      <PageHeader eyebrow="Reference lessons" title="Thirteen lessons that teach their own subject"
        description="These pages are written for the concept they claim to teach: topic-specific notation, real derivations, executable code, controlled experiments and honest failure analysis. They are hand-authored, not independently peer-reviewed. Generated pages elsewhere carry a template warning and are not presented as equivalent." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Hand-authored lessons" value={13} hint="9 concepts + 4 full studies" />
        <Stat label="With a real derivation" value={13} hint="steps, not formula lists" />
        <Stat label="With executable code" value={13} hint="small and asserted" />
        <Stat label="With failure analysis" value={13} hint="specific to the topic" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {REFERENCE_CONCEPT_SLUGS.map((slug) => {
          const c = conceptById[slug];
          return c ? <Link key={slug} href={`/concept/${slug}`} className="card-hover p-5">
            <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-muted-foreground">concept · {c.domainId}</span><span className="chip">hand-authored</span></div>
            <h2 className="mt-3 text-base font-semibold text-foreground">{c.title}</h2>
            <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{c.summary}</p>
            <div className="mt-4 text-[11px] text-accent2">Open concept lesson →</div>
          </Link> : null;
        })}
        {referenceLessons.map((l) => <Link key={l.slug} href={`/reference/${l.slug}`} className="card-hover p-5">
          <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-muted-foreground">{l.domainId} · {l.level}</span><span className="chip">hand-authored study</span></div>
          <h2 className="mt-3 text-base font-semibold text-foreground">{l.title}</h2>
          <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{l.summary}</p>
          <div className="mt-4 text-[11px] text-accent2">Open topic-specific study →</div>
        </Link>)}
      </div>
      <div className="card mt-6 p-5 text-[12px] leading-6 text-muted-foreground">
        <b className="text-foreground">New here?</b> The <Link href="/start" className="text-accent2 underline">core path</Link> orders nine of these concept lessons so each one uses only earlier material, and says what you should be able to do after each.
      </div>
      <div className="card mt-4 p-5 text-[12px] leading-6 text-muted-foreground">
        <b className="text-foreground">What “hand-authored” means here.</b> The prose, notation and code were written for this concept, and the numerical examples were checked by hand or by an assertion. It does not mean the page has passed external peer review. The quality audit measures structural specificity only; it cannot certify scientific accuracy. If you find an error, it is a real defect and should be reported.
      </div>
    </div>
  );
}
