# Content production pipeline

The platform is designed for continuous expansion. Content is never written directly into components.

## Stages

1. **Research agent** — collects primary sources (original papers, textbooks, official docs, reference implementations) and records exact citations. No source is invented; uncertain metadata is dropped.
2. **Curriculum architect** — places the topic in `domain → field → subfield → module → topic`, states prerequisites and successor concepts, and defines the assessment boundary.
3. **Technical writer** — authors the 39 required sections in one typed file under `src/content/concepts/`.
4. **Mathematics verifier** — re-derives every equation, checks notation consistency against section 8, and validates the numerical worked example by hand or with a small script.
5. **Code implementation agent** — writes and executes the from-scratch implementation; library example must match current API (PyTorch / NumPy). Documentation code fences are syntax-checked by `scripts/validate_content.py`.
6. **Research paper analyst** — links real papers and states what each contributes and where the concept is used.
7. **Assessment generator** — 5–8 questions spanning derivation, proof, numerical, conceptual, code, debugging, architecture, experimental design, paper criticism and research proposals, each with a rubric.
8. **Quality assurance gate** — `validate_content.py` (39 sections, minimum length, no placeholder text, code fences parse) + `audit_content.py` (coverage thresholds) + human review of high-stakes claims.
9. **Publish** — change `status` from `outlined` to `deep`, add the import to `src/content/index.ts`, add an entry to `CHANGELOG.md`.

## Promotion criteria

A concept may be marked `deep` only when:

- all 39 sections exist and exceed the minimum content length;
- at least one paper with a verifiable source is linked;
- a from-scratch implementation and a library implementation are present;
- complexity, failure cases and common misconceptions are covered;
- an assessment with a rubric exists;
- at least one practical exercise and one debugging challenge exist;
- a human has reviewed the derivations and any claim about current state of the art.

## Why outlined nodes exist

The taxonomy contains far more nodes than can be responsibly authored in one pass. Outlined nodes are real curriculum positions with tasks, dependencies and links; they are visibly labelled and excluded from "deep page" metrics. The `/audit` page reports them as gaps. This is deliberate: a curriculum that claims 100% coverage without evidence is worse than one that shows its gaps.

## Agents referenced by the platform design

`research`, `curriculum-architect`, `technical-writer`, `math-verifier`, `code-implementation`, `paper-analyst`, `assessment-generator`, `qa`. Today these are roles in this pipeline; each maps to a prompt template that can be automated against the same schema. Human review remains mandatory for research claims.
