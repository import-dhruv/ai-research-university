import { allPapers, conceptById, DERIVATIONS } from "../src/content/index";
import { domains } from "../src/content/domains";
import { domainResearch } from "../src/content/research/domainResearch";
import { researchDossiers, dossierBySlug } from "../src/content/research/dossiers";
import { RESEARCH_SECTIONS } from "../src/content/research/types";

const problems: string[] = [];
const paperIds = new Set(allPapers.map((p) => p.id));
const derivationIds = new Set(DERIVATIONS.map((d) => d.id));
const domainIds = new Set(domains.map((d) => d.id));

for (const d of domains) if (!domainResearch.find((r) => r.domainId === d.id)) problems.push(`missing domain research: ${d.id}`);
for (const r of domainResearch) {
  if (!domainIds.has(r.domainId)) problems.push(`unknown domain: ${r.domainId}`);
  for (const id of r.keyPaperIds) if (!paperIds.has(id)) problems.push(`${r.domainId}: unknown paper ${id}`);
  for (const slug of r.dossierSlugs) {
    const dossier = dossierBySlug.get(slug);
    if (!dossier) problems.push(`${r.domainId}: unknown dossier ${slug}`);
    else if (dossier.domainId !== r.domainId) problems.push(`${r.domainId}: dossier ${slug} belongs to ${dossier.domainId}`);
  }
  for (const [field, value] of Object.entries(r)) {
    if (typeof value === "string" && /TODO|TBD|lorem ipsum|placeholder/i.test(value)) problems.push(`${r.domainId}.${field}: placeholder text`);
  }
}

for (const d of researchDossiers) {
  if (!domainIds.has(d.domainId)) problems.push(`${d.slug}: unknown domain ${d.domainId}`);
  if (!domainResearch.find((r) => r.domainId === d.domainId)?.dossierSlugs.includes(d.slug)) problems.push(`${d.slug}: not linked from domain research`);
  for (const c of d.conceptIds) if (!conceptById[c]) problems.push(`${d.slug}: unknown concept ${c}`);
  for (const x of d.derivationIds) if (!derivationIds.has(x)) problems.push(`${d.slug}: unknown derivation ${x}`);
  for (const citation of d.citations) if (!paperIds.has(citation.paperId)) problems.push(`${d.slug}: unknown paper ${citation.paperId}`);
  const filled = RESEARCH_SECTIONS.filter((s) => d.sections[s]?.trim());
  if (filled.length < 10) problems.push(`${d.slug}: only ${filled.length} substantive sections`);
  for (const s of filled) {
    const text = d.sections[s] ?? "";
    const min = s === "further_reading" || s === "references" ? 60 : 120;
    if (text.length < min) problems.push(`${d.slug}.${s}: too short (${text.length} chars)`);
    if (/TODO|TBD|lorem ipsum|placeholder/i.test(text)) problems.push(`${d.slug}.${s}: placeholder text`);
  }
  if (d.questions.length < 3) problems.push(`${d.slug}: fewer than 3 research questions`);
}

console.log({ domains: domains.length, domainResearch: domainResearch.length, dossiers: researchDossiers.length, dossierSections: researchDossiers.reduce((n, d) => n + RESEARCH_SECTIONS.filter((s) => d.sections[s]).length, 0), citations: researchDossiers.reduce((n, d) => n + d.citations.length, 0), questions: researchDossiers.reduce((n, d) => n + d.questions.length, 0), problems: problems.length });
if (problems.length) { for (const p of problems.slice(0, 30)) console.error(" - " + p); process.exit(1); }
console.log("Research gate passed: every citation resolves and every dossier is linked, substantive and indexed.");
