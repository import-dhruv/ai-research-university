# AI Research University

A working, content-driven application for first-principles AI engineering education and research practice.

> **Scope honesty.** This repository contains a functioning platform, a full hierarchical curriculum taxonomy across 12 academic domains (expanded to 18 addressable domain nodes and 898 concept nodes), 16 fully authored 39-section concept pages, 345 projects, 80 curated papers, 16 hands-on labs, 16 assessments, **11,355 tasks of which 10,000 are practical research-engineering tasks**, a dependency-aware task sequencer, spaced repetition, a research workspace, a knowledge graph and a live coverage audit. Taxonomy nodes without authored content are labelled `outlined` and counted by the audit. They are **not** presented as finished learning pages. Continuous expansion happens through the content pipeline described below.

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
npm run build      # production build
npm run typecheck
python3 scripts/validate_content.py
python3 scripts/verify_code_examples.py
npm run verify-tasks
python3 scripts/audit_content.py
```

No database or API keys are required. Progress, notes, experiments and research data persist in the browser's `localStorage` and can be exported/imported as JSON from **Progress & Analytics**.

## What actually works

| Feature | Status | Where |
|---|---|---|
| Hierarchical curriculum (domain → field → subfield → module → topic), 898 nodes | implemented | `/university`, `/domain/[slug]` |
| 39-section concept learning pages with KaTeX, code and exercises | 16 deep pages authored | `/concept/[id]` |
| Granular concept stubs for the rest of the taxonomy | generated, explicitly outlined | same routes |
| 10,000 practical tasks: 11-step chains (implement → debug → experiment → ablation → benchmark → reproduce → visualize → failure → optimize → error analysis → novel variant) + capstones | implemented, filtered and paginated | `/tasks` → Full library → practical |
| Dependency graph with locked tasks | implemented | `/tasks`, `/graph` |
| Daily / weekly / monthly planner honouring time budget | implemented | `/tasks`, `/` |
| Eight learning states, separate mastery tracking | implemented | everywhere |
| Assessments with derivations, rubrics, spaced repetition | implemented | `/assessments` |
| Project library (345) with metrics and rubrics | implemented | `/projects` |
| Paper library with 16-field structured analyses and reading sequences | implemented | `/papers`, `/reading` |
| Research notebook (Markdown + LaTeX), experiment tracker, idea DB, paper workspace, portfolio | implemented, persisted | `/workspace` |
| Interactive visualizers (descent, attention, backprop, Q-learning, distributions, GPU memory) | implemented | `/labs`, embedded in concepts |
| Coverage audit with missing implementation/assessment detection | implemented, live | `/audit`, `scripts/audit_content.py` |
| Global search | implemented | `/search` |
| Mobile responsive layout | implemented | global shell |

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
