import Link from "next/link";
import { notFound } from "next/navigation";
import { biographies } from "@/content/biographies";
import { paperById, biographyById } from "@/content";
import { PageHeader, Breadcrumbs, StateMenu } from "@/components/ui";

export function generateStaticParams() { return biographies.map((b) => ({ id: b.id })); }

export default function BiographyPage({ params }: { params: { id: string } }) {
  const b = biographyById[params.id];
  if (!b) notFound();
  return (
    <div>
      <Breadcrumbs items={[{ label: "Research Heroes", href: "/biographies" }, { label: b.name }]} />
      <PageHeader eyebrow={`${b.era} · ${b.focus}`} title={b.name}
        description={`${b.years} · ${b.affiliation} — ${b.headline}`}
        aside={<StateMenu taskId={`bio-${b.id}`} />} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <section className="card p-5 md:p-6">
            <h2 className="mb-4 text-base font-semibold text-slate-100">The story</h2>
            <div className="space-y-4">{b.story.map((p, i) => <p key={i} className="text-[14px] leading-7 text-slate-300">{p}</p>)}</div>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-100">What they contributed</h2>
            <ul className="space-y-2">{b.contribution.map((c, i) => <li key={i} className="flex gap-3 text-[13px] leading-6 text-slate-300"><span className="font-mono text-accent">{String(i + 1).padStart(2, "0")}</span>{c}</li>)}</ul>
          </section>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="card border-warn/20 p-5">
              <h2 className="mb-2 text-sm font-semibold text-warn">The obstacle</h2>
              <p className="text-[13px] leading-6 text-slate-300">{b.struggle}</p>
            </section>
            <section className="card border-accent/20 p-5">
              <h2 className="mb-2 text-sm font-semibold text-accent">The lesson</h2>
              <p className="text-[13px] leading-6 text-slate-300">{b.lesson}</p>
            </section>
          </div>

          <section className="card border-accent2/30 bg-accent2/5 p-5">
            <div className="label mb-2">When you feel lost</div>
            <p className="text-[15px] leading-7 text-slate-100">{b.motivation}</p>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card h-fit p-4">
            <div className="label mb-3">Primary reading</div>
            <div className="space-y-2">{b.papers.length ? b.papers.map((pid) => {
              const p = paperById[pid];
              return p ? <Link key={pid} href={`/papers/${pid}/study`} className="block rounded border border-line px-3 py-2 text-[11px] leading-5 text-slate-300 hover:border-accent/50">{p.title}<span className="mt-1 block font-mono text-[9px] text-muted">{p.year} · {p.venue}</span></Link> : null;
            }) : <span className="text-[11px] text-muted">No specific paper linked.</span>}</div>
          </div>
          <div className="card h-fit p-4">
            <div className="label mb-3">Do this next</div>
            <p className="text-[12px] leading-6 text-slate-300">Write 150 words: the obstacle this researcher faced, the lesson you take, and one action you will schedule this week.</p>
            <Link href="/workspace?tab=notebook" className="mt-3 inline-block text-[11px] text-accent2">Open notebook →</Link>
          </div>
          <Link href="/biographies" className="card-hover block p-4 text-[12px] text-accent2">← All research heroes</Link>
        </aside>
      </div>
    </div>
  );
}
