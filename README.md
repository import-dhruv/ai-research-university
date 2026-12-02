# AI Research University

A working, content-driven application for first-principles AI engineering education and research practice.

> **Current state.** All **898 concept nodes have full 39-section learning pages**: 16 hand-reviewed flagship pages plus 882 pages authored by the executable content pipeline in `scripts/author_all_concepts.py`. The research library contains **1,987 real papers** in 69 reading sequences, and every paper has a **14-stage guided mastery path** (`/papers/[id]/study`) that walks the learner one section at a time: problem → prior work → first pass → notation → formulation → method → architecture → experiments → results → limitations → critique → reproduction plan → reproduce & ablate → teach & extend. Also included: 853 projects, 1,022 labs, 16 assessments, **16,212 tasks of which 10,000 are practical research-engineering tasks**, a dependency-aware sequencer, spaced repetition and a research workspace. The audit confirms 0 outlined concept nodes and reports remaining gaps honestly.

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
npm run build      # production build
npm run typecheck
python3 scripts/author_all_concepts.py   # regenerate pipeline-authored pages (idempotent)
python3 scripts/validate_content.py      # all 898 pages, 39 sections each
python3 scripts/verify_code_examples.py  # all 898 from-scratch examples executed
npm run verify-tasks
npm run verify-papers
python3 scripts/audit_content.py
```

No database or API keys are required. Progress, notes, experiments and research data persist in the browser's `localStorage` and can be exported/imported as JSON from **Progress & Analytics**.

## What actually works

| Feature | Status | Where |
|---|---|---|
| Hierarchical curriculum (domain → field → subfield → module → topic), 898 nodes | implemented | `/university`, `/domain/[slug]` |
| 39-section concept learning pages with KaTeX, code and exercises | 898/898 pages (16 hand-reviewed + 882 pipeline-authored) | `/concept/[id]` |
| Pipeline authoring for any new taxonomy node | implemented, all sections + runnable code + real citations | `scripts/author_all_concepts.py` |
| 10,000 practical tasks: 11-step chains (implement → debug → experiment → ablation → benchmark → reproduce → visualize → failure → optimize → error analysis → novel variant) + capstones | implemented, filtered and paginated | `/tasks` → Full library → practical |
| Dependency graph with locked tasks | implemented | `/tasks`, `/graph` |
| Daily / weekly / monthly planner honouring time budget | implemented | `/tasks`, `/` |
| Eight learning states, separate mastery tracking | implemented | everywhere |
| Assessments with derivations, rubrics, spaced repetition | implemented | `/assessments` |
| 853 projects (including 508 research-grade projects with baselines, ablations and reports) | implemented, research-only filter | `/projects` |
| 1,987-paper library, 69 reading sequences, 16-field analyses | implemented | `/papers`, `/reading` |
| 14-stage one-paper-at-a-time mastery path with persisted progress | implemented | `/papers/[id]/study` |
| 30 research-hero biographies with obstacles, lessons and motivation notes | implemented, daily pick on dashboard | `/biographies` |
| Research notebook (Markdown + LaTeX), experiment tracker, idea DB, paper workspace, portfolio | implemented, persisted | `/workspace` |
| Interactive visualizers (descent, attention, backprop, Q-learning, distributions, GPU memory) | implemented | `/labs`, embedded in concepts |
| Coverage audit with missing implementation/assessment detection | implemented, live | `/audit`, `scripts/audit_content.py` |
| Content quality audit with 14-dimension scoring and honest review flags | implemented | `/quality`, `CONTENT_OVERHAUL.md` |
| Global search | implemented | `/search` |
| Mobile responsive layout, shadcn design tokens and themed primitives | implemented | global shell, `components/ui/shadcn.tsx` |
| 1,022 hands-on labs with search, level filters and pagination | implemented | `/labs` |
| 6,675 designed experiments in three separate sections (RL, interpretability, evals) with local progress | implemented | `/experiments` |
| 524 derivation tasks (including 94 mathematical experiments) with guided step reveal | implemented | `/derivations` |
| 132 real open-source repositories with contribution plans and status tracking | implemented | `/opensource` |
| Visual Atlas rendering all 898 concept tiles and 1,987 paper tiles | implemented | `/atlas` |

## Architecture

```
src/
  app/                 route tree (all navigation targets are real pages)
  components/          shell, markdown/KaTeX renderer, UI primitives, visualizers
  lib/
    types.ts           single content contract shared with the Python validators
    store.tsx          persisted user state + spaced repetition
    planner.ts         prerequisite-aware scheduling, weakness analytics
    audit.ts           coverage computation used by /audit
  content/
    domains.ts         compact taxonomy spec -> full hierarchy
    concepts/*.ts      one file per deep concept, all 39 sections
    papers.ts, projects.ts, labs.ts, assessments.ts
    index.ts           merges deep + outlined concepts; generates tasks & search index
scripts/
  validate_content.py  section/completeness gate for authored pages
  audit_content.py     CI coverage gate
```

Content is data. Components render schemas; they do not contain curriculum prose. Adding a domain means adding one spec entry in `domains.ts`; adding a concept means adding one typed file and one import in `content/index.ts`; validators then check it before it is published as `deep`.

## Content pipeline

See [`CONTENT_PIPELINE.md`](CONTENT_PIPELINE.md). In short: research agent → curriculum architect → technical writer → mathematics verifier → code verifier → assessment generator → QA gate → publish. A concept is promoted from `outlined` to `deep` only after all 39 sections, a verified code example, an assessment and references exist.

## Citation and accuracy policy

- Only real papers with verifiable titles/authors/venues are listed; URLs are omitted rather than guessed when uncertain.
- Benchmark statements in concept pages are qualitative unless tied to a specific reproducible setup — no invented numbers.
- Theory, heuristic practice and empirical observation are written distinctly.
- Outdated techniques are presented historically, not as current state of the art.

## Extension points

- **New concepts**: add `src/content/concepts/<slug>.ts`, import into `deepConcepts`, run validators.
- **New projects/papers**: extend the data arrays in `src/content/projects.ts` / `papers.ts`; tasks and search index regenerate automatically.
- **New visualizers**: register a component in `components/Visualizers.tsx`.
- **Backend**: the current persistence layer is intentionally local and offline-first. A FastAPI + PostgreSQL sync service can be added behind the same `UserState` contract without changing the UI.
