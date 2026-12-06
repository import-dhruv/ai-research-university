"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity, AudioLines, Binary, Bot, BrainCircuit, CheckSquare2, ClipboardCheck, Code2, Cpu, Dices,
  Eye, FlaskConical, Gamepad2, GitBranch, Grid3x3, Layers, LayoutDashboard, LibraryBig, Menu,
  Network, Search, Sigma, Sparkles, TrendingDown, TriangleAlert, University, X, BookOpen, Heart, Route, Microscope, PenLine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, Button, Input, Separator } from "@/components/ui/shadcn";

const NAV: { group: string; items: { label: string; href: string; icon: React.ElementType }[] }[] = [
  { group: "Overview", items: [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Core Path", href: "/start", icon: Route },
    { label: "University", href: "/university", icon: University },
    { label: "Research Library", href: "/research", icon: Microscope },
    { label: "Reference Lessons", href: "/reference", icon: BookOpen },
  ]},
  { group: "Curriculum", items: [
    { label: "Mathematics", href: "/domain/mathematics", icon: Sigma },
    { label: "Derivations", href: "/derivations", icon: GitBranch },
    { label: "Computer Science", href: "/domain/computer-science", icon: Code2 },
    { label: "Machine Learning", href: "/domain/machine-learning", icon: BrainCircuit },
    { label: "Deep Learning", href: "/domain/deep-learning", icon: Layers },
    { label: "Generative AI", href: "/domain/generative-ai", icon: Sparkles },
    { label: "Reinforcement Learning", href: "/domain/reinforcement-learning", icon: Gamepad2 },
    { label: "Computer Vision", href: "/domain/computer-vision", icon: Eye },
    { label: "Speech & Multimodal", href: "/domain/speech-audio", icon: AudioLines },
    { label: "AI Agents", href: "/domain/ai-agents", icon: Bot },
    { label: "Evaluation", href: "/domain/evaluation", icon: ClipboardCheck },
    { label: "GPU Engineering", href: "/domain/gpu-infrastructure", icon: Cpu },
    { label: "Specializations", href: "/specializations", icon: FlaskConical },
  ]},
  { group: "Practice & Research", items: [
    { label: "Practical Labs", href: "/labs", icon: Activity },
    { label: "Paper Writing Studio", href: "/paper-writing", icon: PenLine },
    { label: "Experiment Studio", href: "/experiments", icon: FlaskConical },
    { label: "Open Source", href: "/opensource", icon: GitBranch },
    { label: "Visual Atlas", href: "/atlas", icon: Grid3x3 },
    { label: "Projects", href: "/projects", icon: Binary },
    { label: "Research Papers", href: "/papers", icon: LibraryBig },
    { label: "Reading Library", href: "/reading", icon: BookOpen },
    { label: "Research Workspace", href: "/workspace", icon: FlaskConical },
    { label: "Knowledge Graph", href: "/graph", icon: Network },
    { label: "Coverage Audit", href: "/audit", icon: TriangleAlert },
    { label: "Content Quality", href: "/quality", icon: ClipboardCheck },
  ]},
  { group: "Personal", items: [
    { label: "Research Heroes", href: "/biographies", icon: Heart },
    { label: "My Tasks", href: "/tasks", icon: CheckSquare2 },
    { label: "Assessments", href: "/assessments", icon: ClipboardCheck },
    { label: "Progress & Analytics", href: "/progress", icon: TrendingDown },
  ]},
];

const ICON_MAP: Record<string, React.ElementType> = { Sigma, Grid3x3, Activity, Dices, TrendingDown, Binary, Network, Code2, BrainCircuit, Layers, Sparkles, Gamepad2, Eye, AudioLines, Bot, ClipboardCheck, Cpu, FlaskConical, GitBranch };

export function DomainIcon({ name, className, style }: { name: string; className?: string; style?: React.CSSProperties }) {
  const C = ICON_MAP[name] ?? Grid3x3;
  return <C className={className} style={style} />;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const sidebar = (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-primary/25">
          <Sigma size={19} />
        </div>
        <div>
          <div className="text-[13px] font-semibold tracking-tight text-foreground">AI RESEARCH</div>
          <div className="-mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-primary">UNIVERSITY</div>
        </div>
      </div>
      <Separator />
      <div className="px-3 pt-4">
        <form onSubmit={(e) => { e.preventDefault(); if (query.trim()) { window.location.href = `/search?q=${encodeURIComponent(query)}`; setOpen(false); } }}>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search curriculum…" className="h-8 border-border bg-background pl-9 text-xs" />
          </div>
        </form>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 pt-4">
        {NAV.map((group) => (
          <div key={group.group} className="mb-5">
            <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{group.group}</div>
            <div className="space-y-0.5">
              {group.items.map(({ label, href, icon: Icon }) => {
                const active = href === "/" ? path === "/" : path.startsWith(href);
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] transition-colors",
                      active ? "bg-primary/10 text-primary ring-1 ring-primary/15" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}>
                    <Icon size={15} className="shrink-0" /> <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <Separator />
      <div className="px-5 py-3 text-[10px] leading-4 text-muted-foreground/70">Think like a scientist. Derive like a mathematician.</div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="fixed inset-y-0 left-0 z-50 w-[248px] transform transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0" style={{ transform: open ? "translateX(0)" : undefined }}>
        <div className={`h-full ${open ? "block" : "hidden lg:block"}`}>{sidebar}</div>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur md:px-7">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={17} /> : <Menu size={17} />}
          </Button>
          <div className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">
            {path === "/" ? "dashboard" : path.split("/").filter(Boolean).join(" / ")}
          </div>
          <Button asChild variant="outline" size="sm"><Link href="/tasks">Next task →</Link></Button>
        </header>
        <main key={path} className="page-enter mx-auto max-w-[1180px] px-4 py-7 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
