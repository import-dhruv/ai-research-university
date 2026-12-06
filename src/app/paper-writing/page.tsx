import { PageHeader, Stat } from "@/components/ui";
import { PaperWritingStudio } from "@/components/PaperWritingStudio";
import { PAPER_TEMPLATES, LATEX_SNIPPETS } from "@/lib/paperWriting";

export const metadata = {
  title: "Paper Writing Studio — AI Research University",
  description: "A free, local-first workspace for drafting research papers with verified citations, LaTeX, experiments and PDF export.",
};

export default function PaperWritingPage() {
  return (
    <div>
      <PageHeader
        eyebrow="research writing studio"
        title="Write the paper, not the formatting"
        description="A free, local-first workspace: choose a research-paper template, write with LaTeX and verified library citations, record evidence in tables and charts, run a methodological checklist, then export a PDF, Markdown or LaTeX source. Drafts stay in this browser."
        aside={<span className="chip">no account · no upload</span>}
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Paper templates" value={PAPER_TEMPLATES.length} hint="empirical, theory, survey…" />
        <Stat label="LaTeX snippets" value={LATEX_SNIPPETS.length} hint="one-click insertion" />
        <Stat label="Citation source" value="1,987" hint="verified library papers" />
        <Stat label="Export formats" value={3} hint="PDF · Markdown · LaTeX" />
      </div>
      <div className="mt-6"><PaperWritingStudio /></div>
    </div>
  );
}
