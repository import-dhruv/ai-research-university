# Content quality overhaul — honest status

Date: 2026-12-02. This is a staged status report, not a completion claim.

## Current measured state

| Metric | Value |
|---|---|
| Concept nodes | 900 |
| Hand-authored lessons | 19 |
| Generated template pages | 879 |
| Outlined stubs | 2 |
| Average structural score (hand-authored only) | 77/100 |
| Reference lessons | 13 (9 hand-authored concepts + 4 full studies) |
| Assessments | 19 |
| Derivations | 524 (16 hand-authored, 508 guided outlines) |
| Domain research frontiers | 18 (all domains) |
| Topic research documents | 18 / 274 substantive sections / 60 verified citations |
| Prerequisite cycles | 0 |
| Missing prerequisite targets | 0 |
| Papers / projects / labs / tasks | 1,987 / 853 / 1,024 / 16,216 |

The structural score is a lexical and formatting heuristic. It does **not** measure scientific accuracy, mathematical correctness, clarity or experimental validity. Those require human review. The `/quality` page lists the measured and unmeasured dimensions separately.

## What changed in response to the critique

1. **Template pages are no longer presented as complete.** The false "898 full pages" claim was removed. Every generated page carries a template warning and a link to a hand-authored lesson.
2. **Three cited template pages were rewritten by hand:** Rank–nullity theorem, Transformer Architecture and Quantifiers. They now state their own subject, prove it, and implement it. The rank–nullity page no longer states a constrained-optimization problem; the Transformer page no longer uses the autoregressive factorization as its definition.
3. **Gradient Descent errors were corrected:** $f_0=550$; step counts 916/180/88; proof constant $2/\eta$; 7B fp32 weights+gradients = 56 GB; SGD memory statement made consistent; the $2/(L+\mu)$ optimal step and the optimal-step convergence caveat added; the doubtful Courant–Friedrichs–Lewy attribution removed.
4. **Presentation defects fixed:** invalid `\*` KaTeX, the `\text{activations}` tab corruption, 噪声, "a invariant", "normals equations", and slug-derived titles such as SGD/GANs/DDIM/TRPO/GAE/Padé/Jensen's.
5. **Metrics are no longer contradictory:** the Coverage Audit says "presence, not correctness"; the reference index says "hand-authored", not "reviewed"; the quality page distinguishes authorship from score; duplicate concepts link to a canonical page.
6. **Prerequisite graph now has cycle detection and missing-target reporting.** Current graph: 0 cycles, 0 missing targets.
7. **A curated core path now exists at `/start`:** 19 hand-authored lessons in four stages, with prerequisites, time estimates and a concrete "after this lesson" outcome. Templates are excluded and labelled.
8. **Validation policy matches the teaching policy:** generated pages must fill all 39 sections; hand-authored pages must include the core teaching sections and may omit inapplicable ones (GPU memory, benchmarks).

## What is still not done

- 879 generated pages still need topic-specific rewriting. They are labelled, not fixed.
- Assessments cover only 19 of 900 concepts; most generated pages cannot meet a mastery gate, and their generic rubric is not a real assessment.
- The prerequisite graph is acyclic but not pedagogically curated for every domain. The `/start` core path curates the 19 authored lessons only.
- Paper URLs that could not be verified remain empty rather than guessed.
- Projects and labs still need compute budgets, environment setup and troubleshooting at scale.
- No external peer review of the hand-authored lessons, derivations or research documents has been performed.
- The `estMinutes` values are approximate and, for research-level lessons, likely still optimistic.

## Priorities

P0: rewrite generated pages in evaluation, interpretability and GPU topics; add assessments.
P0: verify every numerical claim in the 19 hand-authored lessons and 16 deep derivations against a runnable check.
P1: extend the curated `/start` path with per-domain sequences once more lessons are authored.
P1: convert the remaining 508 guided derivations into worked derivations, starting with the 94 experimental ones.
P1: deepen the 18 research documents into full surveys with more primary-source analyses and reproducible experiments.
P1: give each project CPU / small-GPU / Colab configurations.
P2: expand interactive experiments and research notebooks.

Never report completion without evidence. Update this file as stages finish.
