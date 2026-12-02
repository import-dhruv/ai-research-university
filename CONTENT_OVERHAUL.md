# Content quality overhaul — progress report

Date: 2026-12-02. This is an honest, staged status report. The overhaul is **not complete**.

## Stage 1 — Audit: done

`src/lib/quality.ts` screens every concept for:
- topic specificity and generic filler markers,
- derivation depth,
- implementation relevance (flags unrelated NumPy sums),
- source coverage,
- prerequisite coverage.

The live report is at `/quality`. Current results:

| Metric | Result |
|---|---|
| Concepts screened | 898 |
| Average heuristic score | 51/100 |
| `needs_review` | 593 |
| `draft` | 304 |
| `reference` (passes all gates) | 1 |
| Most common flag | incomplete prerequisites (882) |
| Second most common flag | implementation not clearly about the concept (593) |

**Conclusion:** the earlier claim that all 898 pages were complete was misleading. Generated pages are now shown with a quality badge and an explicit "generated draft — not a reviewed lesson" warning.

## Stage 2 — Quality standard: done

`QUALITY_DIMENSIONS` in `src/lib/quality.ts` defines the 14 scoring dimensions. Publication threshold is 85/100 with no blocking defect. `npm run quality-gate` runs in CI.

## Stage 3 — Reference lessons: partially done

Ten reference lessons are published at `/reference`:
- six hand-reviewed concepts: gradient descent, SVD/PCA, Bayes, backpropagation, self-attention, PPO;
- four new topic-specific studies: LLM-as-a-Judge, Agent Evaluation, Mechanistic Interpretability, FlashAttention.

Each new study has its own structure — not the 39-section template — with intuition, terminology, real derivation, executable code, a controlled experiment, failure analysis and a mastery challenge.

## Stage 4 — Validation: done for reference lessons

Reference code examples are small, self-contained and asserted. Paper references were checked against the live library and broken IDs replaced.

## Stages 5–10 — not done

- 882 generated concept pages still need topic-specific rewriting.
- Assessments cover only 16 concepts.
- The prerequisite graph is still partly inferred; 511 concepts lack declared dependencies.
- Many paper URLs remain intentionally empty rather than guessed.
- Projects and labs need compute budgets, environment setup and troubleshooting.
- Human review of scientific claims has not been performed at scale.

## Priorities

P0: rewrite the 593 `needs_review` concepts, starting with evaluation, interpretability and GPU topics.
P0: add real assessments for every concept.
P1: curate prerequisite chains; detect cycles.
P1: upgrade projects with CPU/small-GPU/Colab configurations.
P2: expand interactive experiments and research notebooks.

Never report completion without evidence. This file must be updated as stages finish.
