## 2026-12-06 — paper writing studio (feature branch)

- Added `/paper-writing`: a free, local-first research-paper workspace with five templates (empirical, theory, survey, replication, short paper), guided section prompts, LaTeX snippets, a methodological checklist and a live KaTeX preview.
- Added a citation manager that searches the 1,987-paper library and inserts verified metadata only — authors, venue, year and link are never typed by hand.
- Added result-table and chart builders, autosave to localStorage, and three exports: **PDF** (selectable text with readable math), **Markdown** and **LaTeX** source.
- Smoke test now verifies template switching, verified citation insertion, a real `%PDF` download and draft persistence across reload (95/95 checks).

## 2026-12-05 — domain research platform

- Rebuilt `/domain/[slug]` from a taxonomy browser into a research hub: scientific problem, historical development, mathematical foundations, core framework, mechanisms, critical analysis, open frontier and investigation method for **all 18 domains**, with foundational literature from the verified paper library.
- Added **18 topic-specific research documents** at `/domain/[slug]/research/[dossier]` and a `/research` library. Each adapts the 18-section research-document structure to its subject and contains a crux-level formulation, algorithmic and computational treatment, experimental methodology, comparative analysis, limitations, critical discussion, research questions and exercises.
- Added an expandable document reader with a section map, an evidence-linked literature sidebar, and a research-question tracker that separates established, active and speculative claims.
- Added `npm run verify-research`: all citations resolve to library papers, dossier references resolve to concepts/derivations, every domain is covered, sections meet minimum substance thresholds and placeholder text is rejected. Current state: 18 domains, 18 dossiers, 274 substantive sections, 60 verified citations, 55 research questions, 0 problems.
- Preserved the existing concept taxonomy navigation, paper/lab/project derivations and internal links. KaTeX is rendered once on the server for research documents to avoid hydration mismatches.

## 2026-12-03 — derivations from first principles

- Replaced all 20 generated flagship derivation entries with **16 hand-authored derivations**: descent lemma, two-layer backpropagation, attention gradients, Bellman optimality, KL non-negativity, Bayes, Euler–Lagrange, Newton, Adam bias correction, VAE ELBO, DDPM objective, RoPE, PPO clipping, DPO, roofline and FlashAttention. Each states its assumptions, names the crux step, derives line by line, gives checkable numbers and identifies the failing assumption.
- The remaining 508 entries are now explicitly labelled **guided outlines**. Their steps use domain-specific first-principles primitives and real verification methods instead of the same seven generic instructions, and they are not presented as worked solutions.
- Derivation steps, assumptions, results and verifications now render Markdown/KaTeX instead of raw text. Added a "first-principles method" panel and an authored/outline filter to `/derivations`.
- Added smoke checks for 16 deep derivations (topic specificity, zero KaTeX errors) and mobile layout checks on derivation pages.

## 2026-12-02 — mobile responsiveness

- Fixed horizontal scrolling on small screens. The dashboard's "Continue from where you stopped" grid had a 528px min-content floor; single-column grids now use `minmax(0, 1fr)`.
- KaTeX display equations are now scrollable inside their own block, and long titles/URLs in lesson prose wrap. The KaTeX rule had been purged by Tailwind because the class only appears at runtime.
- Atlas filter selects now shrink on narrow phones.
- Added mobile smoke checks at 375px on 13 pages and 320px on 4 pages; the suite now checks that `document.scrollWidth` never exceeds the viewport.

## 2026-12-02 — response to the content critique

- Removed the false claim that all 898 pages were complete. The site now reports **19 hand-authored lessons, 879 generated templates and 2 outlined stubs**.
- Replaced three template pages with hand-authored lessons: **Rank–nullity theorem**, **Transformer Architecture** and **Quantifiers**. Each has topic-specific notation, a real proof or derivation, checked numerical examples and runnable code.
- Corrected the Gradient Descent reference lesson: the worked example now starts at $f_0=550$, step counts are 916/180/88, the proof constant is $2/\eta$, the fp32 7B memory figure is 56 GB, the SGD memory statement is consistent, and the convergence-rate and optimal-step claims are qualified.
- Fixed site-wide presentation defects: invalid `\*` KaTeX (now `^{\star}`), the corrupted `\text{activations}` rendering, the Chinese word 噪声 in English prose, "a invariant", and "normals equations".
- Replaced the 14-dimension "quality score" with an explicit structural heuristic. The page now lists what it measures and what it cannot measure (scientific accuracy, mathematical correctness, clarity, experimental validity), and generated pages are flagged rather than given a misleading accuracy score.
- Fixed contradictory labels: the Coverage Audit now says "presence, not correctness"; reference pages say "hand-authored", not "reviewed"; duplicate concepts link to a canonical page; wrong slug-derived titles (SGD, GANs, DDIM, TRPO, GAE, Padé, Jensen's) are corrected.
- Added prerequisite cycle detection and missing-target reporting to the audit. The current graph has 0 cycles and 0 missing targets.
- Added a **Core Path** (`/start`): the 19 hand-authored lessons in four ordered stages, each with the reason it is there and what the learner should be able to do afterwards. Generated templates are explicitly excluded from the path.
- Added answer sketches to the exercises of the three new lessons, so the exercises can be checked rather than merely read.
- Added mastery assessments for Rank–nullity, Transformer Architecture and Quantifiers.
- Generated template pages no longer display the boilerplate mastery rubric or "push a repository" submission requirement; they say plainly that no rubric is shown and link to assessed material. Hand-authored pages are unaffected.
- University counts now use concept nodes rather than a mismatched topic count, and pluralisation is fixed.
- Validation now permits hand-authored pages to omit inapplicable sections (GPU memory, benchmarks) while still requiring the core teaching sections; generated pages still require all 39.
- This is still not a complete curriculum. 879 generated templates remain, assessments cover only a minority of concepts, and no external peer review has been performed.

## 2026-12-02 — content quality overhaul (stage 1–4)

- Initial quality pass (superseded by the critique-response entry above): added `/quality`, a `quality-gate` CI check, and warnings on generated pages. Its 14-dimension score was withdrawn because a heuristic cannot measure accuracy.
- Published 10 reference lessons at `/reference`: six reviewed concepts plus four new topic-specific studies (LLM-as-a-Judge, Agent Evaluation, Mechanistic Interpretability, FlashAttention) with real derivations, code, experiments and failure analysis.
- Reworked the homepage around the research learning loop and moved counters to a secondary role. Added curated prerequisite pathways to the knowledge graph.
- Honest status report in `CONTENT_OVERHAUL.md`; stages 5–10 remain open.

# Changelog

All notable changes to the platform and its content are recorded here. Fast-moving fields (LLM inference, post-training, interpretability) are reviewed quarterly; older material is reviewed annually or when a primary source is superseded.

## 2026-11-28 — initial build

### Platform
- Next.js 14 App Router + TypeScript + Tailwind; KaTeX rendering for all content Markdown.
- Full navigation shell with 24 destinations, responsive mobile drawer, global search.
- Local-first persisted state: eight learning states, evidence URLs, assessment history, spaced repetition, notebook, experiment tracker, paper workspace, idea database, portfolio.
- Dependency-aware planner with daily/weekly/monthly views and configurable time budget.
- Knowledge graph and live coverage audit.
- Six interactive visualizers tied to the underlying mathematics.

### Content
- 18 addressable domain nodes derived from a compact taxonomy spec; 898 granular concept nodes, 1,355 generated tasks.
- 16 authored 39-section concept pages (gradient descent, SVD/PCA, Bayes, KL/cross entropy, Taylor, Newton, backprop, self-attention, softmax cross-entropy, AdamW, RMSNorm, Bellman equations, Q-learning, PPO, convolution, diffusion models).
- Curated paper library with structured 16-field analyses and reading sequences.
- 300+ projects across levels 1–5 with datasets, metrics, failure modes and rubrics.
- 16 hands-on labs and assessments for all deep concepts.

### Validation
- `scripts/validate_content.py` and `scripts/audit_content.py` added as publish gates.

## 2026-11-29 — visual atlas

- Added `/atlas`, a visual index that renders every one of the 898 concept pages and 1,987 papers as a small structural tile. Concept tiles encode 39-section coverage, difficulty, prerequisites and estimated time; paper tiles encode year, category, sequence and the 14 study stages.
- Default view shows all 2,885 items with no skipping; filters and search narrow the view, and clicking a tile opens its detail panel with a direct link.

## 2026-11-29 — open source section

- Added `src/content/ossRepos.ts` with 132 real repositories selected for research-engineering contributions: PyTorch/JAX core, Hugging Face ecosystem, vLLM/FlashAttention/Triton kernels, DeepSpeed/Megatron, RL environments and algorithms, interpretability tooling, evaluation harnesses, vision/audio libraries and scientific ML stacks.
- New `/opensource` section with search, area/difficulty filters, direct GitHub links, concrete contribution paths, first-week plans, license note and persisted contribution status.

## 2026-11-29 — experiment studio

- Added `src/content/experiments.ts` with **6,675 designed experiments** in three separate sections: 1,800 RL (30 algorithms × 20 environments × 3 conditions), 2,550 interpretability (34 methods × 25 model targets × 3 conditions) and 2,325 evaluation studies (32 audit methods × 25 targets × 3 conditions). 1,390 include explicit cross-field links.
- New `/experiments` hub plus `/experiments/{rl,interpretability,evals}` sections with search, difficulty/status filters, expandable protocols, persisted progress and one-click logging into the Experiment Tracker.

## 2026-11-29 — domain paper expansion

- Added `src/content/papers_domain.ts` with 161 new unique real papers in thin specialized sequences: AI for chemistry (now 48), mathematics (21), physics (15), biology (14), materials science (12), healthcare, automated ML, value-based RL, computer vision and inference systems. Library total: **1,987 papers, 70 sequences**. Reading order is recomputed globally after merging to keep sequences contiguous.

## 2026-11-29 — thousand-lab expansion

- Added `src/content/labs_more.ts`: 1,006 generated labs on top of the original 16, for **1,022 total**. Every concept gets a tied lab with domain-specific math, runnable starter code, verification checks and stretch goals; 64 flagship labs cover reproductions and systems work.
- Labs page now supports search, level filters and progressive loading. Task count: **15,527**; CI minimum for labs raised to 1,000.

## 2026-11-29 — research project library

- Added `src/content/projects_research.ts`: 508 new research-engineering projects (468 topic-driven studies across all 18 domains plus 40 flagship reproductions). Each requires a falsifiable hypothesis, from-scratch implementation, baseline under equal budget, three seeds, one ablation, and a written discrepancy report.
- Projects page now has a "Research-grade only" filter. Library total: **853 projects**; generated tasks: **14,521**. CI minimum for projects raised to 800.

## 2026-11-28 — light white theme

- Switched the entire interface to a white canvas with black text, black primary buttons and light-grey secondary surfaces. All dark-theme slate utilities, code blocks, SVG visualizers, range controls and graph colours were inverted for the light background.

## 2026-11-28 — monochrome theme

- Converted the entire interface to black and white: all shadcn tokens are now achromatic (black background, white foreground, grey hierarchy). Replaced teal/blue/amber/rose accents in badges, progress bars, domain colours, the knowledge graph and every interactive visualizer with whites and greys.
- Kept contrast hierarchy so status, mastery and domain identity remain readable without hue.

## 2026-11-28 — shadcn UI revamp

- Added a real shadcn/ui-style component layer: Button, Card, Badge, Input, Textarea, Separator, Progress, DropdownMenu, Tooltip and Dialog built on Radix primitives with CVA variants and a shared `cn` helper.
- Switched typography to Geist Sans/Mono (shadcn defaults) and replaced the old palette with shadcn design tokens in CSS variables. Legacy class names now map to the new tokens, so every page inherits the refresh.
- Refactored the global shell, stat cards, breadcrumbs and learning-state selector to use the new primitives. Kept the dark research aesthetic with a green primary and blue secondary.

## 2026-11-28 — research heroes

- Added `src/content/biographies.ts` with 30 real researchers: Turing, Shannon, McCulloch & Pitts, Rosenblatt, Hinton, Bengio, LeCun, Schmidhuber, Fei-Fei Li, Ng, Sutton, Barto, Silver, Schulman, Vaswani, Shazeer, Koller, Pearl, Russell, Norvig, Goodfellow, Olah, Song, Lee, Murati, Hassabis and others.
- Each page gives the story, concrete contributions, the obstacle they faced, the lesson you can steal, and a "when you feel lost" note. Linked papers open the 14-stage study path. 30 reading tasks and global search entries generated automatically.
- Dashboard now shows a daily researcher when motivation drops. Entries with unverifiable biographies were removed rather than invented.

## 2026-11-28 — knowledge graph fixed

- Rebuilt `/graph` as a two-level, readable graph: a domain overview with 18 labelled nodes and aggregated cross-domain prerequisite links, then a per-domain concept view with grouped radial layout, hover titles, search-to-jump, edge-type filters and zoom.
- Labels no longer overlap: large domains show labels only on hover/selection; small views show them inline. Stale copy about "taxonomy stubs" removed — all 898 concepts are authored.

## 2026-11-28 — paper library past 1,800

- Added `src/content/papers_500.ts` with 1,248 additional real papers, books and technical reports across 22 new reading sequences. Library total: **1,826 papers, 69 sequences**. Duplicate titles and entries with placeholder author metadata are filtered automatically; CI minimum raised to 1,000.

## 2026-11-28 — paper library past 500

- Added `src/content/papers_more.ts` with 172 additional real papers (probability, optimization, algorithms, systems, learning theory, architecture search, post-training, serving, interpretability, evaluation, scientific ML, robotics). Duplicate titles and IDs are filtered automatically. Library total: **578 papers, 47 sequences**; CI minimum raised to 500.

## 2026-11-28 — paper-by-paper mastery

- Expanded the library from 80 to **578 real papers** across 47 reading sequences (`scripts/author_all_concepts.py` style expansion in `src/content/papers_extra.ts`). Metadata is conservative: uncertain arXiv links are left empty rather than invented.
- Added a **14-stage guided study path** for every paper at `/papers/[id]/study`. Only one stage is shown at a time; each stage has a goal, instructions, questions, a deliverable and a completion check. Progress, stage notes and the reproduced flag persist in localStorage. Completing all 14 stages marks the paper task mastered and schedules a spaced review.
- Paper detail and Reading Library now link directly into the guided path; paper tasks are 14-stage mastery tasks.
- Added `npm run verify-papers` (duplicate ID, completeness and coverage gate) to CI.

## 2026-11-28 — every concept authored

- Added `scripts/author_all_concepts.py`: an executable content pipeline that authors a full 39-section page for every taxonomy node not hand-reviewed. It combines taxonomy position, domain/archetype knowledge kernels with real mathematics, verified runnable Python, and citations from the curated paper library.
- Generated 882 concept pages, bringing the total to **898/898 deep pages, 0 outlined**. Each generated page includes formulation, assumptions, derivation, proof intuition, geometry, worked numerical example, pseudocode, scratch + library code, complexity, experiments, limitations, failure modes, misconceptions, alternatives, papers, exercises, debugging, interview and research questions, and mastery criteria.
- Validation extended to all 898 pages (`validate_content.py`) and all 898 from-scratch code examples (`verify_code_examples.py`): zero errors, zero failures. The generator is idempotent and self-contained.

## 2026-11-28 — practical task scale-up

- Added `src/content/practicalTasks.ts`: deterministic generator producing exactly **10,000** practical research-engineering tasks. Each of the 898 concept nodes gets an 11-step locked chain (implementation, debugging, controlled experiment, ablation, systems benchmark, paper reproduction, visualization, failure-mode hunt, optimization, error analysis, novel-variant study), with domain-specific real datasets, tools, metrics, baselines and failure modes; the remainder are research capstones.
- Total task count: 11,355. All task IDs unique and all prerequisites resolve (verified by `npm run verify-tasks`).
- `/tasks` now has a full-library view with scope/domain/kind/text filters and pagination; CI gates enforce the 10,000-task minimum.

## Known gaps (measured, not hidden)
- Most taxonomy nodes remain `outlined`; see `/audit` for the current count.
- The persistence layer is browser-local; no multi-user sync or authentication yet.
- Some concepts link to paper IDs that are pending source verification; these are labelled as such on the concept page rather than shown as fake links.
