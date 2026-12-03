"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";
import { DERIVATIONS } from "@/content";
import { paperById, domainById } from "@/content";
import { useStore } from "@/lib/store";
import { PageHeader, Breadcrumbs, StateMenu, AdvanceButton } from "@/components/ui";
import { Button, Badge, Card } from "@/components/ui/shadcn";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/Markdown";

export default function DerivationPage() {
  const { id } = useParams<{ id: string }>();
  const d = DERIVATIONS.find((x) => x.id === id);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const { state, hydrated, setState } = useStore();
  if (!d) return <div className="card p-8">Derivation not found. <Link href="/derivations">Back to derivations</Link></div>;
  const taskId = `derivation-${d.id}`;
  const status = hydrated ? state.taskStates[taskId] : undefined;
  const notes = hydrated ? (state.taskNotes[`derivation:${d.id}`] ?? "") : "";
  const paper = d.papers[0] ? paperById[d.papers[0]] : undefined;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Derivations", href: "/derivations" }, { label: domainById[d.domainId]?.short ?? d.domainId }, { label: d.title.slice(0, 48) }]} />
      <PageHeader eyebrow={`${d.authored ? "hand-authored" : "guided outline"} · ${d.type} · ${d.difficulty} · ~${d.estMinutes} min`} title={d.title}
        description={<Markdown>{d.statement}</Markdown>}
        aside={<div className="flex flex-wrap justify-end gap-2"><Button asChild variant="outline" size="sm"><Link href="/derivations"><ArrowLeft size={13} /> All derivations</Link></Button><StateMenu taskId={taskId} /><AdvanceButton taskId={taskId} /></div>} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <Card className="p-5 md:p-6">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Assumptions</h2>
            <ul className="list-disc space-y-2 pl-5 text-[13px] leading-6 text-slate-300">{d.assumptions.map((a, i) => <li key={i}><Markdown>{a}</Markdown></li>)}</ul>
          </Card>

          {d.crux && <Card className="border-primary/40 p-5 md:p-6">
            <div className="label mb-2">The crux step</div>
            <div className="text-[13px] leading-7 text-foreground"><Markdown>{d.crux}</Markdown></div>
          </Card>}

          <Card className="p-5 md:p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold text-foreground">Derivation steps</h2>
              <Button size="sm" variant="outline" onClick={() => setRevealed(Object.fromEntries(d.steps.map((_, i) => [i, true])))}>Reveal all</Button></div>
            <ol className="space-y-3">
              {d.steps.map((s, i) => <li key={i} className="rounded-md border border-border p-3">
                <div className="flex items-start gap-3">
                  <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", revealed[i] ? "border-primary/60 text-primary" : "border-border text-muted-foreground")}>
                    {revealed[i] ? <CheckCircle2 size={13} /> : <Circle size={11} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-muted-foreground">Step {i + 1}</div>
                    <div className={cn("mt-1 text-[13px] leading-6", revealed[i] ? "text-foreground" : "select-none text-transparent blur-[5px]")}><Markdown>{s}</Markdown></div>
                    {!revealed[i] && <button className="mt-1 text-[11px] text-accent2" onClick={() => setRevealed({ ...revealed, [i]: true })}>Reveal after attempting →</button>}
                  </div>
                </div>
              </li>)}
            </ol>
          </Card>

          <Card className="p-5 md:p-6">
            <h2 className="mb-3 text-sm font-semibold text-foreground">Expected result</h2>
            <div className="text-[13px] leading-7 text-slate-200"><Markdown>{d.result}</Markdown></div>
            <div className="label mt-5">Numerical verification</div><div className="mt-1 text-[12px] leading-7 text-muted-foreground"><Markdown>{d.verification}</Markdown></div>
            <div className="label mt-4">Failure condition</div><div className="mt-1 text-[12px] leading-7 text-warning-foreground"><Markdown>{d.failure}</Markdown></div>
          </Card>

          <Card className="p-5">
            <div className="label mb-2">Your derivation notes</div>
            <textarea className="input min-h-[220px] font-mono text-[12px] leading-6" value={notes} disabled={!hydrated}
              placeholder="Write the derivation line by line. Mark where each assumption is used…"
              onChange={(e) => setState((p) => ({ ...p, taskNotes: { ...p.taskNotes, [`derivation:${d.id}`]: e.target.value } }))} />
            <p className="mt-2 text-[11px] text-muted-foreground">Notes persist locally. A derivation is mastered only when the steps, verification and failure condition are written out.</p>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <div className="label mb-2">Related</div>
            {d.conceptId ? <Link href={`/concept/${d.conceptId}`} className="block text-[12px] text-accent2">Open learning page →</Link> : <span className="text-[11px] text-muted-foreground">Cross-domain derivation</span>}
            {paper && <Link href={`/papers/${paper.id}/study`} className="mt-2 block text-[12px] text-accent2">{paper.title.slice(0, 42)} →</Link>}
            <Link href="/assessments" className="mt-2 block text-[12px] text-accent2">Assessments →</Link>
          </Card>
          <Card className="p-4">
            <div className="label mb-2">Progress</div>
            <Badge variant={status === "mastered" ? "accent" : "secondary"}>{status ?? "not_started"}</Badge>
            <div className="mt-3 text-[11px] leading-5 text-muted-foreground">{d.authored ? "This derivation was written for this specific topic. Reveal steps only after attempting them." : "This is a guided outline: the steps give the first-principles move for this domain, but you must supply the topic-specific algebra. It is not a worked solution."}</div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
