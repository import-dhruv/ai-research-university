"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { referenceLessons } from "@/content/referenceLessons";
import { paperById } from "@/content";
import { PageHeader, Breadcrumbs } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { Card, Badge, Button } from "@/components/ui/shadcn";
import { cn } from "@/lib/utils";

function Layer({ title, children, open, onToggle }: { title: string; children: React.ReactNode; open: boolean; onToggle: () => void }) {
  return <Card className="overflow-hidden">
    <button className="flex w-full items-center justify-between p-4 text-left" onClick={onToggle}>
      <span className="text-sm font-semibold text-foreground">{title}</span>
      <ChevronDown size={15} className={cn("text-muted-foreground transition-transform", open && "rotate-180")} />
    </button>
    {open && <div className="border-t border-border p-5">{children}</div>}
  </Card>;
}

export default function ReferenceLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const l = referenceLessons.find((x) => x.slug === slug);
  const [open, setOpen] = useState<Record<string, boolean>>({ intuition: true, formal: true });
  const toggle = (k: string) => setOpen({ ...open, [k]: !open[k] });
  if (!l) return <div className="card p-8">Lesson not found. <Link href="/reference">Back to reference lessons</Link></div>;
  const tools = { ...l.terminology.reduce((m, t) => ({ ...m, [t.term]: `${t.simple} — ${t.example}` }), {} as Record<string, string>) };

  return (
    <div>
      <Breadcrumbs items={[{ label: "Reference Lessons", href: "/reference" }, { label: l.title.slice(0, 44) }]} />
      <PageHeader eyebrow={`${l.domainId.replace(/-/g, " ")} · ${l.level} · reference study`} title={l.title}
        description={l.summary}
        aside={<Button asChild variant="outline" size="sm"><Link href="/reference">All reference lessons</Link></Button>} />

      <div className="space-y-4">
        <Layer title="1. What will you learn?" open={!!open.learn} onToggle={() => toggle("learn")}>
          <Markdown>{l.summary + "\n\n" + l.problem}</Markdown>
        </Layer>
        <Layer title="2. Start with intuition" open={!!open.intuition} onToggle={() => toggle("intuition")}>
          <Markdown>{l.intuition}</Markdown>
        </Layer>
        <Layer title="3. Terms and notation" open={!!open.terms} onToggle={() => toggle("terms")}>
          <div className="space-y-3">{l.terminology.map((t) => <div key={t.term} className="rounded-md border border-border p-3">
            <div className="text-[13px] font-semibold text-foreground">{t.term}</div>
            <div className="mt-1 text-[12px] text-muted-foreground">{t.simple}</div>
            <div className="mt-1 font-mono text-[11px] text-accent2">{t.formal}</div>
            <div className="mt-1 text-[11px] text-muted-foreground">Example: {t.example}</div>
          </div>)}</div>
        </Layer>
        <Layer title="4. Formal explanation and derivation" open={!!open.formal} onToggle={() => toggle("formal")}>
          <div className="space-y-5">{l.derivation.map((d, i) => <div key={i}>
            <h3 className="mb-1 text-sm font-semibold text-foreground">{d.title}</h3>
            <Markdown>{d.body}</Markdown>
          </div>)}</div>
        </Layer>
        <Layer title="5. Practical implementation" open={!!open.code} onToggle={() => toggle("code")}>
          <Markdown>{`\`\`\`python\n${l.implementation.code}\n\`\`\``}</Markdown>
          <div className="mt-4 text-[12px] leading-6 text-muted-foreground">{l.implementation.walkthrough}</div>
          <div className="mt-2 rounded-md border border-border bg-secondary/40 p-3 font-mono text-[11px]">{l.implementation.run}</div>
        </Layer>
        <Layer title="6. Experiment" open={!!open.experiment} onToggle={() => toggle("experiment")}>
          <div className="space-y-2 text-[12px] leading-6"><p><b>Hypothesis:</b> {l.experiment.hypothesis}</p><p><b>Setup:</b> {l.experiment.setup}</p><p><b>Metric:</b> {l.experiment.metric}</p><p><b>Expected observation:</b> {l.experiment.expected}</p></div>
        </Layer>
        <Layer title="7. Failure analysis" open={!!open.failure} onToggle={() => toggle("failure")}>
          <ul className="list-disc space-y-1 pl-5 text-[12px] leading-6 text-muted-foreground">{l.failure.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </Layer>
        <Layer title="8. Real-world applications and research" open={!!open.research} onToggle={() => toggle("research")}>
          <p className="text-[12px] leading-6 text-muted-foreground">{l.applications.join(" · ")}</p>
          <div className="mt-3 space-y-1">{l.papers.map((pid) => { const p = paperById[pid]; return p ? <Link key={pid} href={`/papers/${pid}/study`} className="block text-[12px] text-accent2">{p.title} →</Link> : null; })}</div>
        </Layer>
        <Layer title="9. Mastery challenge" open={!!open.mastery} onToggle={() => toggle("mastery")}>
          <p className="text-[13px] leading-6 text-foreground">{l.mastery}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{l.checks.map((c, i) => <Badge key={i} variant="secondary" className="normal-case">{c}</Badge>)}</div>
        </Layer>
      </div>
      <div className="card mt-6 p-4 text-[11px] leading-5 text-muted-foreground">Reference lessons are written for this topic specifically. Generated lessons elsewhere on the platform are labelled with a quality score and review status; do not treat them as equivalent.</div>
    </div>
  );
}
