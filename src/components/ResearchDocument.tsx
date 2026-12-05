"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/shadcn";
import { type ResearchDossier } from "@/content/research/types";
import { paperById, conceptById } from "@/content";
import { DERIVATIONS } from "@/content/derivations";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = {
  foundational: "foundational",
  seminal: "seminal",
  method: "method",
  competing: "competing",
  recent: "recent",
};

export type RenderedSection = { key: string; label: string; content: ReactNode };

export function ResearchDocument({ dossier, rendered }: { dossier: ResearchDossier; rendered: RenderedSection[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const sections = rendered;
  const allOpen = sections.every((s) => open[s.key] !== false);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px]">
      <div className="min-w-0 space-y-4">
        <Card className="flex flex-wrap items-center gap-2 p-4">
          <Badge variant="accent">research document</Badge>
          <Badge variant="outline">{dossier.domainId.replace(/-/g, " ")}</Badge>
          <Badge variant="outline">{sections.length} sections</Badge>
          <span className="ml-auto font-mono text-[10px] text-muted-foreground">updated {dossier.updated}</span>
          <Button variant="outline" size="sm" className="ml-2" onClick={() => setOpen(Object.fromEntries(sections.map((s) => [s.key, !allOpen])))}>
            {allOpen ? "Collapse all" : "Expand all"}
          </Button>
        </Card>

        {sections.map((section) => {
          const isOpen = open[section.key] !== false;
          return (
            <Card key={section.key} id={section.key} className="scroll-mt-24 overflow-hidden">
              <button className="flex w-full items-center justify-between gap-3 p-5 text-left" onClick={() => setOpen({ ...open, [section.key]: !isOpen })}>
                <h2 className="text-sm font-semibold text-foreground">{section.label}</h2>
                <ChevronRight size={15} className={cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
              </button>
              {isOpen && <div className="border-t border-border px-5 pb-6 pt-4 text-[13px] leading-7">{section.content}</div>}
            </Card>
          );
        })}

        <Card className="p-5">
          <div className="label mb-3">Open research questions</div>
          <p className="mb-4 text-[11px] leading-5 text-muted-foreground">Established, active and speculative claims are separated. Tick a question only when you can state a falsifiable test for it.</p>
          <div className="space-y-3">
            {dossier.questions.map((q, i) => (
              <label key={i} className="flex cursor-pointer gap-3 rounded-md border border-border p-3">
                <input type="checkbox" className="mt-1" checked={!!checked[i]} onChange={() => setChecked({ ...checked, [i]: !checked[i] })} />
                <span className="min-w-0 flex-1">
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{q.status}</span>
                  <span className={cn("block text-[12px] leading-6", checked[i] ? "text-muted-foreground line-through" : "text-foreground")}>{q.question}</span>
                  <span className="mt-1 block text-[11px] leading-5 text-muted-foreground">Approach: {q.approach}</span>
                </span>
              </label>
            ))}
          </div>
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
        <Card className="p-4">
          <div className="label mb-3">Document map</div>
          <nav className="space-y-0.5">
            {sections.map((s) => <a key={s.key} href={`#${s.key}`} className="block rounded px-2 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground">{s.label}</a>)}
          </nav>
        </Card>

        <Card className="p-4">
          <div className="label mb-3">Research literature</div>
          <div className="space-y-3">
            {dossier.citations.map((c, i) => {
              const p = paperById[c.paperId];
              return <div key={`${c.paperId}-${i}`} className="rounded-md border border-border p-3">
                <div className="mb-1"><Badge variant="outline">{ROLE_LABEL[c.role] ?? c.role}</Badge></div>
                {p ? <Link href={`/papers/${p.id}`} className="block text-[12px] font-medium leading-5 text-foreground hover:text-accent2">{p.title}</Link> : <span className="text-[12px] text-warning-foreground">{c.paperId}</span>}
                {p && <div className="mt-1 font-mono text-[10px] text-muted-foreground">{p.authors} · {p.year} · {p.venue}</div>}
                <p className="mt-2 text-[11px] leading-5 text-slate-300">{c.contribution}</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Question: {c.question}</p>
                {p && <Link href={`/papers/${p.id}/study`} className="mt-2 inline-block text-[11px] text-accent2">Guided study →</Link>}
              </div>;
            })}
          </div>
        </Card>

        <Card className="p-4">
          <div className="label mb-3">Move between assets</div>
          <div className="space-y-2 text-[12px]">
            {dossier.conceptIds.map((id) => conceptById[id] && <Link key={id} href={`/concept/${id}`} className="block text-accent2">Concept: {conceptById[id].title} →</Link>)}
            {dossier.derivationIds.map((id) => { const d = DERIVATIONS.find((x) => x.id === id); return d && <Link key={id} href={`/derivations/${id}`} className="block text-accent2">Derivation: {d.title} →</Link>; })}
            <Link href="/experiments" className="block text-accent2">Experiment studio →</Link>
            <Link href="/workspace?tab=ideas" className="block text-accent2">Record a research idea →</Link>
          </div>
        </Card>
      </aside>
    </div>
  );
}
