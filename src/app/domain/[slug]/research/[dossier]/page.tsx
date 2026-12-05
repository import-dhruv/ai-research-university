import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { MarkdownServer } from "@/components/MarkdownServer";
import { ResearchDocument, type RenderedSection } from "@/components/ResearchDocument";
import { dossierBySlug, domainResearchById, researchDossiers } from "@/content/research";
import { RESEARCH_SECTIONS, RESEARCH_SECTION_LABELS } from "@/content/research/types";
import { domainById } from "@/content";

export function generateStaticParams() {
  return researchDossiers.map((d) => ({ slug: d.domainId, dossier: d.slug }));
}

export default function ResearchDossierPage({ params }: { params: { slug: string; dossier: string } }) {
  const dossier = dossierBySlug.get(params.dossier);
  const domain = domainById[params.slug];
  const domainDoc = domainResearchById.get(params.slug);

  if (!dossier || !domain || !domainDoc || dossier.domainId !== params.slug) notFound();

  const rendered: RenderedSection[] = RESEARCH_SECTIONS
    .filter((key) => dossier.sections[key]?.trim())
    .map((key) => ({ key, label: RESEARCH_SECTION_LABELS[key], content: <MarkdownServer>{dossier.sections[key] ?? ""}</MarkdownServer> }));

  return (
    <div>
      <Breadcrumbs items={[
        { label: "University", href: "/university" },
        { label: domain.short, href: `/domain/${params.slug}` },
        { label: "Research documents", href: `/domain/${params.slug}` },
        { label: dossier.title },
      ]} />
      <PageHeader
        eyebrow={`research document · ${domain.short} · updated ${dossier.updated}`}
        title={dossier.title}
        description={dossier.subtitle}
        aside={<Link href={`/domain/${params.slug}`} className="btn">Domain research hub →</Link>}
      />
      <ResearchDocument dossier={dossier} rendered={rendered} />
    </div>
  );
}
