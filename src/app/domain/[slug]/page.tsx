import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { domains, domainById, concepts, projects, tasks } from "@/content";
import { HAND_AUTHORED_IDS } from "@/lib/quality";
import { DomainIcon } from "@/components/Shell";
import { Breadcrumbs, PageHeader } from "@/components/ui";

const MATH_GROUP = ["mathematics", "linear-algebra", "calculus", "probability-statistics", "optimization", "information-theory", "discrete-math"];

export function generateStaticParams() {
  return domains.map((d) => ({ slug: d.id }));
}

export default function DomainPage({ params }: { params: { slug: string } }) {
  const d = domainById[params.slug];
  if (!d) notFound();
  const group = MATH_GROUP.includes(d.id) ? MATH_GROUP : [d.id];
  const cn = concepts.filter((c) => c.domainId === d.id);
  const deep = cn.filter((c) => c.status === "deep");
  const authored = cn.filter((c) => HAND_AUTHORED_IDS.has(c.id));
  const projectsIn = projects.filter((p) => p.domainId === d.id).length;

  return (
    <div>
      <Breadcrumbs items={[{ label: "University", href: "/university" }, { label: d.title }]} />
      <PageHeader eyebrow={`${d.fields.length} field${d.fields.length === 1 ? "" : "s"} · ${cn.length} concept nodes`} title={d.title} description={d.description}
        aside={<div className="flex items-center gap-2 text-xs text-muted"><DomainIcon name={d.icon} className="h-4 w-4" style={{ color: d.color }} />{cn.length} concept nodes</div>} />

      {group.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {group.map((id) => {
            const g = domainById[id];
            return <Link key={id} href={`/domain/${id}`} className={`chip ${id === d.id ? "border-accent/50 text-accent" : "hover:border-slate-500"}`}>{g.short}</Link>;
          })}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-3 text-[11px] text-muted">
        <span><b className="text-slate-200">{authored.length}</b> hand-authored</span>
        <span><b className="text-slate-200">{cn.length - authored.length}</b> templates / outlined</span>
        <span><b className="text-slate-200">{projectsIn}</b> projects</span>
        <span><b className="text-slate-200">{tasks.filter((t) => t.domainId === d.id).length}</b> tasks</span>
      </div>

      <div className="space-y-5">
        {d.fields.map((f) => (
          <section key={f.id} className="card p-5">
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-semibold text-slate-100">{f.title}</h2>
              <span className="font-mono text-[10px] text-muted">FIELD</span>
            </div>
            <div className="space-y-5">
              {(f.children ?? []).map((s) => (
                <div key={s.id}>
                  <div className="mb-2 flex items-center gap-1.5 text-[13px] font-medium text-accent2"><ChevronRight size={13} />{s.title}</div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {(s.children ?? []).map((m) => (
                      <div key={m.id} className="rounded-lg border border-line bg-panel2/50 p-3">
                        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{m.title}</div>
                        <ul className="space-y-1">
                          {m.topics.map((t) => {
                            const c = cn.find((x) => x.title === t || x.id === `${d.id}--${t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`) || deep.find((x) => x.title === t);
                            return (
                              <li key={t}>
                                <Link href={c ? `/concept/${c.id}` : `/search?q=${encodeURIComponent(t)}`} className="flex items-center justify-between gap-2 rounded px-1 py-0.5 text-[12px] text-slate-300 hover:text-accent">
                                  <span className="truncate">{t}</span>
                                  {c && (HAND_AUTHORED_IDS.has(c.id) ? <span className="shrink-0 font-mono text-[9px] text-accent">authored</span> : c.status === "deep" ? <span className="shrink-0 font-mono text-[9px] text-warn">template</span> : null)}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
