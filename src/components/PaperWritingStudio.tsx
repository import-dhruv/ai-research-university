"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Plus, Trash2, CheckCircle2, Circle, Sparkles, Save } from "lucide-react";
import { jsPDF } from "jspdf";
import { Markdown } from "@/components/Markdown";
import { Badge, Button, Card } from "@/components/ui/shadcn";
import { allPapers } from "@/content";
import {
  PAPER_TEMPLATES, LATEX_SNIPPETS, createDraft, countWords,
  type PaperDraft, type PaperReference, type PaperFigure,
} from "@/lib/paperWriting";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "airu-paper-writing-draft-v1";
const CHECK_KEY = "airu-paper-writing-checklist-v1";

function formatRef(ref: PaperReference, i: number) {
  return `[${i + 1}] ${ref.authors}. “${ref.title}.” ${ref.venue}${ref.year ? `, ${ref.year}` : ""}.`;
}

function download(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function PaperWritingStudio() {
  const [draft, setDraft] = useState<PaperDraft>(() => createDraft("empirical"));
  const [activeSection, setActiveSection] = useState("introduction");
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const template = PAPER_TEMPLATES.find((t) => t.id === draft.templateId) ?? PAPER_TEMPLATES[0];
  const words = countWords(draft);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return allPapers.filter((p) => p.title.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PaperDraft;
        if (parsed && typeof parsed.title === "string" && parsed.sections) setDraft(parsed);
      }
      const c = localStorage.getItem(CHECK_KEY);
      if (c) setChecked(JSON.parse(c));
    } catch { /* corrupted local state is ignored */ }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
        localStorage.setItem(CHECK_KEY, JSON.stringify(checked));
        setSaved(true);
        setTimeout(() => setSaved(false), 1200);
      } catch { /* storage unavailable */ }
    }, 500);
    return () => clearTimeout(t);
  }, [draft, checked]);

  const update = (patch: Partial<PaperDraft>) => setDraft((d) => ({ ...d, ...patch, updated: new Date().toISOString() }));
  const updateSection = (key: string, value: string) => setDraft((d) => ({ ...d, sections: { ...d.sections, [key]: value }, updated: new Date().toISOString() }));

  function applyTemplate(id: string) {
    const next = createDraft(id);
    next.title = draft.title;
    next.authors = draft.authors;
    next.affiliation = draft.affiliation;
    setDraft(next);
    setActiveSection(next.sections ? Object.keys(next.sections)[0] : "introduction");
  }

  function insertText(text: string) {
    const area = areaRef.current;
    if (!area) { updateSection(activeSection, (draft.sections[activeSection] ?? "") + text); return; }
    const start = area.selectionStart, end = area.selectionEnd;
    const before = draft.sections[activeSection] ?? "";
    updateSection(activeSection, before.slice(0, start) + text + before.slice(end));
    requestAnimationFrame(() => { area.focus(); area.setSelectionRange(start + text.length, start + text.length); });
  }

  function addReference(paperId: string, title: string, authors: string, year: number, venue: string, url: string) {
    if (draft.references.some((r) => r.paperId === paperId)) return;
    const ref: PaperReference = { id: `${paperId}-${Date.now()}`, paperId, title, authors, year: String(year), venue, url };
    update({ references: [...draft.references, ref] });
    setQuery("");
    insertText(`[${draft.references.length + 1}]`);
  }

  function addFigure(kind: "bar" | "table") {
    const fig: PaperFigure = {
      id: `fig-${Date.now()}`,
      title: kind === "bar" ? "Figure" : "Table",
      caption: "Describe what the evidence shows and what it does not show.",
      kind,
      rows: [
        { label: "Baseline", value: "0.0" },
        { label: "Ours", value: "0.0" },
      ],
    };
    update({ figures: [...draft.figures, fig] });
  }

  function updateFigure(id: string, patch: Partial<PaperFigure>) {
    update({ figures: draft.figures.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  }

  function markdownExport() {
    const lines = [`# ${draft.title}`, "", draft.authors ? `**Authors:** ${draft.authors}` : "", draft.affiliation ? `*${draft.affiliation}*` : "", "## Abstract", draft.abstract || "_No abstract written._", "", `**Keywords:** ${draft.keywords || "—"}`, ""];
    for (const s of template.sections) lines.push(`## ${s.title}`, draft.sections[s.key] || "_Not written._", "");
    for (const fig of draft.figures) {
      lines.push(`### ${fig.title}: ${fig.caption}`, "", "| Condition | Value |", "|---|---|", ...fig.rows.map((r) => `| ${r.label} | ${r.value} |`), "");
    }
    lines.push("## References", "", ...draft.references.map((r, i) => formatRef(r, i)), "");
    download(`${draft.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.md`, lines.join("\n"), "text/markdown");
  }

  function latexExport() {
    const esc = (s: string) => s.replace(/([&%$#_{}])/g, "\\$1");
    const lines = [
      "\\documentclass[11pt]{article}", "\\usepackage{amsmath,amssymb,graphicx,booktabs}", "\\begin{document}", "",
      `\\title{${esc(draft.title)}}`, `\\author{${esc(draft.authors)}}`, `\\date{${draft.affiliation ? esc(draft.affiliation) : "\\today"}}`, "\\maketitle", "",
      "\\begin{abstract}", draft.abstract || "No abstract written.", "\\end{abstract}", "",
    ];
    for (const s of template.sections) lines.push(`\\section{${s.title.replace(/^[0-9]+\.\s*/, "")}}`, draft.sections[s.key] || "% Not written.", "");
    for (const fig of draft.figures) {
      lines.push("\\begin{table}[h]", "\\centering", "\\begin{tabular}{lr}", "\\toprule", "Condition & Value \\\\", "\\midrule",
        ...fig.rows.map((r) => `${esc(r.label)} & ${esc(r.value)} \\\\`), "\\bottomrule", "\\end{tabular}", `\\caption{${esc(fig.caption)}}`, "\\end{table}", "");
    }
    lines.push("\\begin{thebibliography}{99}", ...draft.references.map((r, i) => `\\bibitem{ref${i + 1}} ${esc(r.authors)}. \\emph{${esc(r.title)}}. ${esc(r.venue)}, ${esc(r.year)}.`), "\\end{thebibliography}", "\\end{document}", "");
    download(`${draft.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.tex`, lines.join("\n"), "application/x-tex");
  }

  function plainText(input: string): string {
    const math: [RegExp, string][] = [
      [/\\(mathbb\{R\}|R)/g, "R"], [/\\nabla/g, "grad"], [/\\sum_\{i=1\}\^\{n\}/g, "sum_i^n"],
      [/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2"], [/\\times/g, "x"], [/\\cdot/g, "*"],
      [/\\le/g, "<="], [/\\ge/g, ">="], [/\\approx/g, "~"], [/\\infty/g, "inf"],
      [/\\forall/g, "for all"], [/\\exists/g, "there exists"], [/\\in/g, "in"],
      [/\\alpha/g, "alpha"], [/\\beta/g, "beta"], [/\\theta/g, "theta"], [/\\lambda/g, "lambda"],
      [/\\sigma/g, "sigma"], [/\\mu/g, "mu"], [/\\gamma/g, "gamma"], [/\\pi/g, "pi"],
      [/\\top/g, "^T"], [/\\text\{([^}]*)\}/g, "$1"], [/\\mathrm\{([^}]*)\}/g, "$1"],
      [/\$\$?/g, ""], [/\*\*|__/g, ""], [/`(.*?)`/g, "$1"],
    ];
    let out = input;
    for (const [re, rep] of math) out = out.replace(re, rep);
    return out.replace(/\\([a-zA-Z]+)/g, "$1").replace(/[{}\\^]/g, "").trim();
  }

  function pdfExport() {
    setError("");
    try {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const margin = 18, usable = 210 - 2 * margin;
      let y = margin;
      const line = (text: string, size: number, bold = false) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        for (const part of doc.splitTextToSize(plainText(text) || " ", usable)) {
          if (y > 280) { doc.addPage(); y = margin; }
          doc.text(part, margin, y);
          y += size * 0.45;
        }
        y += 2;
      };
      line(draft.title, 17, true);
      if (draft.authors) line(draft.authors, 11);
      if (draft.affiliation) line(draft.affiliation, 9);
      y += 2;
      line("Abstract", 12, true);
      line(draft.abstract || "No abstract written.", 10);
      if (draft.keywords) line(`Keywords: ${draft.keywords}`, 9);
      for (const sec of template.sections) {
        y += 3;
        line(sec.title, 12, true);
        line(draft.sections[sec.key] || "Not written.", 10);
      }
      for (const fig of draft.figures) {
        y += 3;
        line(`${fig.title}. ${fig.caption}`, 10, true);
        for (const row of fig.rows) line(`${row.label}: ${row.value}`, 9);
      }
      if (draft.references.length) {
        y += 4;
        line("References", 12, true);
        draft.references.forEach((r, i) => line(formatRef(r, i), 9));
      }
      const pages = doc.getNumberOfPages();
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`${i} / ${pages}`, 210 - margin, 292, { align: "right" });
      }
      doc.save(`${draft.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "paper"}.pdf`);
    } catch (e) {
      setError("PDF export failed. Use Markdown or LaTeX export instead." + (e instanceof Error ? ` ${e.message}` : ""));
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge variant="accent">local-first</Badge>
            <Badge variant="outline">{words} words</Badge>
            <span className="ml-auto font-mono text-[10px] text-muted-foreground">{saved ? "saved locally" : "autosave on"}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[11px] text-muted-foreground">Title
              <input className="input mt-1" value={draft.title} onChange={(e) => update({ title: e.target.value })} />
            </label>
            <label className="block text-[11px] text-muted-foreground">Authors
              <input className="input mt-1" value={draft.authors} placeholder="Author names" onChange={(e) => update({ authors: e.target.value })} />
            </label>
            <label className="block text-[11px] text-muted-foreground">Affiliation
              <input className="input mt-1" value={draft.affiliation} placeholder="Institution, lab" onChange={(e) => update({ affiliation: e.target.value })} />
            </label>
            <label className="block text-[11px] text-muted-foreground">Keywords
              <input className="input mt-1" value={draft.keywords} placeholder="comma separated" onChange={(e) => update({ keywords: e.target.value })} />
            </label>
          </div>
          <label className="mt-3 block text-[11px] text-muted-foreground">Abstract
            <textarea className="input mt-1 min-h-24 font-mono text-[12px] leading-6" value={draft.abstract} placeholder="Problem, claim, method, evidence, conclusion — in 150–250 words." onChange={(e) => update({ abstract: e.target.value })} />
          </label>
        </Card>

        <Card className="p-5">
          <div className="label mb-3">Paper template</div>
          <div className="flex flex-wrap gap-2">
            {PAPER_TEMPLATES.map((t) => <button key={t.id} onClick={() => applyTemplate(t.id)} className={cn("chip", draft.templateId === t.id && "border-accent/50 text-accent")}>{t.title}</button>)}
          </div>
          <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{template.description} · {template.venue}</p>
        </Card>

        <Card className="p-5">
          <div className="label mb-3">Sections</div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {template.sections.map((s) => <button key={s.key} onClick={() => setActiveSection(s.key)} className={cn("chip", activeSection === s.key && "border-accent/50 text-accent")}>{s.title}</button>)}
          </div>
          {(() => {
            const spec = template.sections.find((s) => s.key === activeSection) ?? template.sections[0];
            return <>
              <p className="mb-2 text-[11px] leading-5 text-muted-foreground">{spec.prompt}</p>
              <div className="mb-2 flex flex-wrap gap-1">
                {LATEX_SNIPPETS.map((s) => <button key={s.label} onClick={() => insertText(s.insert)} className="rounded border border-border px-2 py-1 font-mono text-[10px] text-accent2 hover:bg-secondary">{s.label}</button>)}
              </div>
              <textarea ref={areaRef} className="input min-h-64 font-mono text-[12px] leading-6" value={draft.sections[spec.key] ?? ""} placeholder={`Write ${spec.title.replace(/^\d+\.\s*/, "")} here. Use $...$ for inline math and $$...$$ for display math.`} onChange={(e) => updateSection(spec.key, e.target.value)} />
            </>;
          })()}
        </Card>

        <Card className="p-5">
          <div className="label mb-3">Reference manager · verified library metadata</div>
          <input className="input" placeholder="Search 1,987 library papers by title…" value={query} onChange={(e) => setQuery(e.target.value)} />
          {results.length > 0 && <div className="mt-2 space-y-1 rounded-md border border-border p-2">
            {results.map((p) => <div key={p.id} className="flex items-start gap-2 rounded px-2 py-1.5 text-[11px] hover:bg-secondary">
              <span className="min-w-0 flex-1"><span className="block leading-5 text-foreground">{p.title}</span><span className="font-mono text-[9px] text-muted-foreground">{p.authors} · {p.year} · {p.venue}</span></span>
              <button className="shrink-0 text-accent2" onClick={() => addReference(p.id, p.title, p.authors, p.year, p.venue, p.url)}>add</button>
            </div>)}
          </div>}
          <div className="mt-3 space-y-2">
            {draft.references.map((r, i) => <div key={r.id} className="flex gap-2 rounded border border-border p-2 text-[11px] leading-5">
              <span className="font-mono text-muted-foreground">[{i + 1}]</span>
              <span className="min-w-0 flex-1">{r.authors}. <i>{r.title}</i>. {r.venue}, {r.year}. {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="text-accent2">source</a>}</span>
              <button className="shrink-0 text-warn" onClick={() => update({ references: draft.references.filter((x) => x.id !== r.id) })}><Trash2 size={12} /></button>
            </div>)}
            {draft.references.length === 0 && <p className="text-[11px] text-muted-foreground">No references yet. Add papers from the verified library; metadata is never typed by hand.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between"><div className="label">Figures and result tables</div>
            <div className="flex gap-2"><button className="chip" onClick={() => addFigure("table")}><Plus size={11} /> Table</button><button className="chip" onClick={() => addFigure("bar")}><Plus size={11} /> Chart</button></div>
          </div>
          <div className="space-y-3">
            {draft.figures.map((f) => <div key={f.id} className="rounded-md border border-border p-3">
              <div className="flex gap-2"><input className="input" value={f.title} onChange={(e) => updateFigure(f.id, { title: e.target.value })} /><button className="text-warn" onClick={() => update({ figures: draft.figures.filter((x) => x.id !== f.id) })}><Trash2 size={13} /></button></div>
              <input className="input mt-2" value={f.caption} placeholder="Caption" onChange={(e) => updateFigure(f.id, { caption: e.target.value })} />
              {f.rows.map((row, i) => <div key={i} className="mt-2 flex gap-2">
                <input className="input" value={row.label} placeholder="Condition" onChange={(e) => updateFigure(f.id, { rows: f.rows.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)) })} />
                <input className="input" value={row.value} placeholder="Value" onChange={(e) => updateFigure(f.id, { rows: f.rows.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)) })} />
              </div>)}
              <button className="mt-2 text-[11px] text-accent2" onClick={() => updateFigure(f.id, { rows: [...f.rows, { label: "", value: "" }] })}>+ row</button>
              {f.kind === "bar" && <div className="mt-3 space-y-1">
                {f.rows.map((r, i) => <div key={i} className="flex items-center gap-2 text-[10px]"><span className="w-24 truncate">{r.label || "—"}</span><div className="h-3 rounded bg-primary" style={{ width: `${Math.min(100, Math.max(2, Number(r.value) || 0))}%` }} /><span className="font-mono">{r.value}</span></div>)}
              </div>}
            </div>)}
            {draft.figures.length === 0 && <p className="text-[11px] text-muted-foreground">Add a table or chart to record quantitative evidence.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <div className="label mb-3">Writing checklist</div>
          <div className="space-y-2">
            {template.checklist.map((item, i) => <button key={i} className="flex w-full items-start gap-2 rounded border border-border p-2 text-left text-[11px] leading-5" onClick={() => setChecked({ ...checked, [item]: !checked[item] })}>
              {checked[item] ? <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-accent" /> : <Circle size={13} className="mt-0.5 shrink-0 text-muted-foreground" />}
              <span className={checked[item] ? "text-muted-foreground line-through" : "text-foreground"}>{item}</span>
            </button>)}
          </div>
          <div className="mt-3 font-mono text-[10px] text-muted-foreground">{Object.values(checked).filter(Boolean).length}/{template.checklist.length} checked</div>
        </Card>
      </div>

      <div className="min-w-0">
        <Card className="sticky top-20 p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="label">Paper preview</div>
            <div className="ml-auto flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={markdownExport}><FileText size={12} /> .md</Button>
              <Button size="sm" variant="outline" onClick={latexExport}><FileText size={12} /> .tex</Button>
              <Button size="sm" onClick={pdfExport}><Download size={12} /> Download PDF</Button>
            </div>
          </div>
          {error && <p className="mb-2 text-[11px] text-danger">{error}</p>}
          <div ref={previewRef} className="max-h-[75vh] overflow-auto border border-border bg-white p-6 text-[#111]" style={{ backgroundColor: "#ffffff", color: "#111111" }}>
            <h1 className="text-xl font-bold leading-tight">{draft.title}</h1>
            {draft.authors && <p className="mt-2 text-[12px]">{draft.authors}</p>}
            {draft.affiliation && <p className="text-[11px] italic">{draft.affiliation}</p>}
            <h2 className="mt-5 text-sm font-bold">Abstract</h2>
            <div className="prose-tech text-[12px]"><Markdown>{draft.abstract || "_No abstract written._"}</Markdown></div>
            {draft.keywords && <p className="mt-3 text-[11px]"><b>Keywords:</b> {draft.keywords}</p>}
            {template.sections.map((s) => <div key={s.key} className="mt-5">
              <h2 className="text-sm font-bold">{s.title}</h2>
              <div className="prose-tech text-[12px]"><Markdown>{draft.sections[s.key] || "_Not written._"}</Markdown></div>
            </div>)}
            {draft.figures.map((f) => <div key={f.id} className="mt-5">
              <h3 className="text-[12px] font-bold">{f.title}. {f.caption}</h3>
              <table className="mt-2 w-full border-collapse text-[11px]"><thead><tr><th className="border-b p-1 text-left">Condition</th><th className="border-b p-1 text-left">Value</th></tr></thead>
                <tbody>{f.rows.map((r, i) => <tr key={i}><td className="border-b p-1">{r.label}</td><td className="border-b p-1">{r.value}</td></tr>)}</tbody></table>
              {f.kind === "bar" && <div className="mt-2 space-y-1">{f.rows.map((r, i) => <div key={i} className="flex items-center gap-1 text-[10px]"><span className="w-20 truncate">{r.label}</span><div className="h-2 bg-[#333]" style={{ width: `${Math.min(100, Math.max(2, Number(r.value) || 0))}%` }} /></div>)}</div>}
            </div>)}
            <h2 className="mt-5 text-sm font-bold">References</h2>
            <div className="mt-1 space-y-1 text-[11px]">{draft.references.map((r, i) => <div key={r.id}>{formatRef(r, i)}</div>)}{draft.references.length === 0 && <div className="text-muted-foreground">No verified references added.</div>}</div>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-muted-foreground"><Sparkles size={10} className="mr-1 inline" />Everything runs in your browser. Drafts persist in localStorage; nothing is uploaded. PDF contains selectable text with math written in readable plain text; use .tex for fully typeset equations.</p>
        </Card>
      </div>
    </div>
  );
}
