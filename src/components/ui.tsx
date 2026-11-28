"use client";

import React from "react";
import Link from "next/link";
import type { LearningState } from "@/lib/types";
import { LEARNING_STATES, STATE_LABELS } from "@/lib/types";
import { useStore } from "@/lib/store";
import { nextStates, stateLabel } from "@/lib/planner";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, Progress } from "@/components/ui/shadcn";

export function PageHeader({ eyebrow, title, description, aside }: { eyebrow?: string; title: string; description?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <div className="label mb-2">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">{title}</h1>
        {description && <div className="mt-3 text-sm leading-6 text-muted-foreground [&_p]:my-0">{description}</div>}
      </div>
      {aside}
    </div>
  );
}

export function Bar({ value, color, className }: { value: number; color?: string; className?: string }) {
  return <Progress value={Math.max(0, Math.min(100, value))} className={className} indicatorColor={color} />;
}

export function StateMenu({ taskId, compact = false }: { taskId: string; compact?: boolean }) {
  const { state, hydrated, setTaskState } = useStore();
  const current = hydrated ? state.taskStates[taskId] : undefined;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={current === "mastered" ? "accent" : current && current !== "not_started" ? "outline" : "secondary"} size={compact ? "sm" : "default"} disabled={!hydrated} className={compact ? "font-mono text-[10px]" : "text-xs"}>
          {stateLabel(current)} <span className="opacity-50">▾</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Learning state</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LEARNING_STATES.map((s: LearningState) => (
          <DropdownMenuItem key={s} onSelect={() => setTaskState(taskId, s)} className={cn(current === s && "text-primary")}>
            {STATE_LABELS[s]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdvanceButton({ taskId }: { taskId: string }) {
  const { state, hydrated, setTaskState } = useStore();
  const current = hydrated ? state.taskStates[taskId] : undefined;
  const next = nextStates(current)[0];
  if (!next) return <Badge variant="accent">✓ Mastered</Badge>;
  return <Button variant="accent" disabled={!hydrated} onClick={() => setTaskState(taskId, next)}>Mark {STATE_LABELS[next]} →</Button>;
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card className="p-4">
      <div className="label">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-foreground">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </Card>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mr-1.5 text-border">/</span>}
          {it.href ? <Link href={it.href} className="hover:text-accent2">{it.label}</Link> : <span className="text-foreground">{it.label}</span>}
        </span>
      ))}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return <Card className="p-10 text-center"><div className="text-sm text-foreground">{title}</div>{hint && <div className="mt-2 text-xs text-muted-foreground">{hint}</div>}</Card>;
}
