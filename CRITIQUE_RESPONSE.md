# Response to the content critique

This file maps the critique to concrete changes and to what remains. It is deliberately not a victory lap: several items are only partially addressed.

## 1. Template pages teach nothing

| Critique | Status | Evidence |
|---|---|---|
| Rank–nullity states a constrained-optimization problem | **Fixed** | New hand-authored page states $\\dim V=\\dim\\ker T+\\dim\\operatorname{im}T$, proves it by basis extension, and computes rank/nullity with NumPy. |
| Transformer page uses the autoregressive factorization | **Fixed** | New page derives multi-head attention, the FFN, residuals, normalization, positional information, causal masks and complexity. |
| Quantifiers page is filler | **Fixed** | New page defines $\\forall$/$\\exists$, proves the negation rules, distinguishes quantifier order, and implements finite-domain checks. |
| Remaining 879 pages share boilerplate | **Not fixed** | They are now explicitly labelled "generated template — not a reviewed lesson" and are excluded from the "reference" list. |

## 2. Reference-lesson errors

| Critique | Status | Evidence |
|---|---|---|
| $f_0=505$ should be 550 | **Fixed** | Worked example corrected. |
| Step counts 500/60/42 should be ~916/180/88 | **Fixed** | Experimental section corrected. |
| Proof constants $L/\\eta$ and $2L/\\eta$ should be $2/\\eta$ | **Fixed** | Derivation and proof corrected. |
| 7B fp32 weights+gradients is 56 GB, not 28 GB | **Fixed** | Memory section corrected. |
| SGD memory contradiction | **Fixed** | Space-complexity section now distinguishes gradient buffer from optimizer state. |
| "Optimal constant step is $1/L$" | **Fixed** | Qualified; optimal quadratic step is $2/(L+\\mu)$. |
| Convergence formula only at optimal step | **Fixed** | Caveat added. |
| Courant–Friedrichs–Lewy attribution doubtful | **Fixed** | Removed. |
| Taylor prerequisite may be weak | **Not verified** | The linked page is still generated; it is labelled as a template. |
| Other reference lessons may contain errors | **Partially checked** | Code examples are executed by `verify-code`; no full line-by-line audit of all 19 hand-authored pages has been completed. |

## 3. Contradictory metrics

| Critique | Status | Evidence |
|---|---|---|
| Coverage says 100% implementation/fill; quality says 593 implementations are irrelevant | **Fixed labelling** | Coverage now says "section present (not verified)" and "presence, not correctness". |
| Quality says 1 reference page; Reference lists 10 | **Fixed** | Authorship and structural score are now separate; 19 hand-authored pages, 13 reference lessons. |
| Gradient Descent labelled "reviewed" and "draft" | **Fixed** | Labels now say "hand-authored" and show the structural score with an explicit accuracy disclaimer. |
| Publication gate says critical issues block publishing while site is live | **Fixed wording** | Audit now says the site is a live preview and unresolved issues are listed, not hidden. |
| Scorer gives every bad page 41 and claims 14 dimensions | **Fixed** | The 14-dimension accuracy claim was withdrawn. The scorer measures six structural signals and lists what it cannot measure. Generated templates are flagged, not scored for accuracy. |
| Topic counts differ from concept counts | **Fixed** | University cards now show concept-node counts and "authored" counts. |

## 4. Coverage and curriculum

| Critique | Status | Evidence |
|---|---|---|
| Reference lessons are all advanced; foundations get filler | **Improved** | Added Quantifiers (Mathematical Foundations) and Rank–nullity (Linear Algebra) to the reference set. Calculus, discrete math, information theory, vision and speech still lack a curated reference lesson. |
| Ordering problems | **Not fixed** | The graph is acyclic and reports roots, but per-domain ordering has not been fully curated. |
| Duplicate concepts inflate 898 | **Partially fixed** | Seven same-title duplicates now link to a canonical page. Cross-domain near-duplicates remain and are not merged. |
| Bad slug-derived titles | **Fixed for the cited examples** | SGD, GANs, DDIM, TRPO, GAE, Padé, Jensen's, Gaussian Distribution(s). |
| 98% incomplete prerequisites | **Partially fixed** | Cycle detection and missing-target reporting added; 0 cycles / 0 missing targets. Declared pedagogical prerequisites are still incomplete for generated pages. |
| Only 1.8% have assessments | **Not fixed** | 16 assessments remain. |

## 5. Learning design

| Critique | Status | Evidence |
|---|---|---|
| One mastery rubric for every concept | **Partially fixed** | The three new foundational lessons use proof/computation rubrics and do not require a repository. Generated template pages now suppress the generic rubric and submission requirement instead of presenting them as valid. |
| Unrealistic time estimates | **Partially fixed** | Gradient Descent raised from 150 to 480 minutes; Rank–nullity set to 90. Other estimates remain approximate. |
| No answers or checkers | **Not fixed** | Some worked examples and assertions exist; exercises generally still lack published solutions. |
| Empty instructions | **Not fixed for generated pages** | The template warning is the current mitigation. |
| No core path or spaced review | **Partially fixed** | Curated pathways were added to the graph; a full "core 100" and spaced-review schedule are not implemented. |

## 6. Presentation bugs

| Critique | Status | Evidence |
|---|---|---|
| `\\*` renders as a red KaTeX error | **Fixed** | All 69 occurrences replaced with `^{\\star}`; smoke test asserts 0 KaTeX errors on three pages. |
| `\\text{activations}` displays as " extactivations" | **Fixed** | Replaced with `\\mathrm{activations}`. |
| 噪声 appears in English prose | **Fixed** | 547 occurrences replaced with "noise". |
| "normals equations", "a invariant" | **Fixed** | Replaced. |
| Lowercase concept names mid-sentence | **Partially fixed** | New pages use correct case; generated prose still has some lowercase insertions. |
| Audit tells learners to run `npm run audit` | **Fixed** | Removed from the learner-facing page. |

## What a learner should do today

Study the 13 hand-authored reference lessons. Treat every generated page as a labelled outline, not a lesson. For foundational mathematics, use Axler or Strang for linear algebra, a standard logic text for quantifiers, and Boyd–Vandenberghe for optimization. Report errors in hand-authored pages as defects; they are not protected by a "reviewed" label.
