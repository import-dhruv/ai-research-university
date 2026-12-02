import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, projectById, domains } from "@/content";
import { Breadcrumbs, PageHeader, StateMenu } from "@/components/ui";
import { Markdown } from "@/components/Markdown";

export function generateStaticParams() { return projects.map((p) => ({ id: p.id })); }

export default function ProjectPage({ params }: { params: { id: string } }) {
  const p = projectById[params.id];
  if (!p) notFound();
  const d = domains.find((x) => x.id === p.domainId);
  const groups: [string, string[], string?][] = [
    ["Problem statement", [p.problem]],
    ["Real-world motivation", [p.motivation]],
    ["Learning objectives", p.objectives],
    ["Technical architecture", p.architecture],
    ["Mathematical foundations", p.math],
    ["Dataset and sources", p.dataset],
    ["Step-by-step tasks", p.steps],
    ["Implementation requirements", p.implementation],
    ["Testing requirements", p.testing],
    ["Evaluation metrics", p.metrics],
    ["Expected outputs", p.outputs],
    ["Common failure modes", p.failures],
    ["Stretch goals", p.stretch],
    ["Research extensions", p.researchExtensions],
    ["GitHub submission requirements", p.submission],
    ["Completion rubric", p.rubric],
  ];
  return (
    <div>
      <Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: d?.short ?? p.domainId, href: `/domain/${p.domainId}` }, { label: p.title }]} />
      <PageHeader eyebrow={`Level ${p.level} · ${p.difficulty} · ~${p.estHours} h`} title={p.title} description={p.problem}
        aside={<div className="flex flex-wrap items-center justify-end gap-2"><StateMenu taskId={`project-${p.id}`} /><Link href="/workspace?tab=portfolio" className="btn">Add to portfolio →</Link></div>} />

      {p.prerequisites.length > 0 && <div className="card mb-5 p-4"><div className="label mb-2">Prerequisites</div><div className="flex flex-wrap gap-2">{p.prerequisites.map((x, i) => <Link key={i} href={`/search?q=${encodeURIComponent(x)}`} className="chip hover:border-accent/50">{x}</Link>)}</div></div>}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {groups.map(([title, items]) => (
          <section key={title} className="card p-5">
            <h2 className="mb-3 text-[13px] font-semibold text-slate-100">{title}</h2>
            <ul className="space-y-2 text-[12px] leading-6 text-slate-300">
              {items.map((x, i) => <li key={i} className="flex gap-2"><span className="font-mono text-[10px] text-accent">{String(i + 1).padStart(2, "0")}</span><span>{x}</span></li>)}
            </ul>
          </section>
        ))}
      </div>
      <div className="card mt-5 p-5"><Markdown>{`Submit when **every** rubric item is satisfied and your repository contains runnable code plus a reproduction command.`}</Markdown></div>
    </div>
  );
}
