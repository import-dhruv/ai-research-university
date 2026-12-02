import type { Concept } from "@/lib/types";

/**
 * Hand-authored foundational lesson replacing the generated template for
 * quantifiers. The generated page talked about constrained optimization and
 * never defined ∀ or ∃; this page does the actual subject.
 */
export const quantifiers: Concept = {
  id: "mathematics--quantifiers",
  title: "Quantifiers",
  domainId: "mathematics",
  field: "Logic and Proof",
  subfield: "Formal language",
  module: "Notation and propositions",
  topic: "Quantifiers",
  difficulty: "foundational",
  estMinutes: 90,
  status: "deep",
  summary:
    "Quantifiers turn a predicate into a proposition: ∀ means the predicate holds for every element of a domain, ∃ means it holds for at least one. Their order changes the meaning, and their negations follow two exact rules.",
  prerequisites: [
    "mathematics--propositions-and-truth-values",
    "mathematics--predicates",
    "mathematics--logical-connectives",
  ],
  related: [
    "mathematics--logical-equivalence",
    "mathematics--direct-proof",
    "mathematics--proof-by-contradiction",
    "calculus--epsilon-delta-definition",
  ],
  papers: [],
  tags: ["logic", "quantifiers", "proof", "foundations"],
  updated: "2026-12-02",
  sections: {
    overview: `A **predicate** is a statement with a free variable, such as $P(x)$: “$x$ is even.” It is neither true nor false until $x$ is specified. A **quantifier** binds the variable and turns the predicate into a proposition.

The two quantifiers are:

$$
\\forall x\\in S,\\ P(x) \\qquad\\text{and}\\qquad \\exists x\\in S,\\ P(x).
$$

The first says $P(x)$ is true for **every** element of the domain $S$. The second says there is **at least one** element of $S$ for which $P(x)$ is true. The domain is part of the statement: “for all $x$” is meaningless until we say what $x$ ranges over.`,

    why_exists: `Ordinary language hides quantifier structure. “A student can solve this” can mean “some particular student can” or “every student can,” and “every student has a supervisor” can mean one shared supervisor or a different supervisor per student. Mathematics needs a notation in which these readings are different formulas.

Quantifiers also make negation mechanical. The negation of “all ravens are black” is not “all ravens are white”; it is “there exists a raven that is not black.” The rule $\\neg\\forall x\\,P(x)\\equiv\\exists x\\,\\neg P(x)$ prevents that error.`,

    historical_background: `Quantifier notation was introduced by Gottlob Frege (1879) and refined by Giuseppe Peano and Bertrand Russell. The symbols $\\forall$ and $\\exists$ became standard in mathematical logic in the twentieth century. The underlying idea — separating the variable from the claim — is what makes the predicate calculus expressive enough to formalize “for every” and “there exists” without ambiguity.`,

    fundamental_problem: `How do we express statements about all or some elements of a domain precisely, and how do we prove or disprove them?

For a finite domain, a universal statement is a finite conjunction and an existential statement is a finite disjunction. For an infinite domain, neither can be checked by enumeration. A proof must use the structure of the domain or the predicate. This is why quantifiers are the bridge between propositional logic and mathematical proof.`,

    first_principles: `Start with a finite domain $S=\\{a_1,\\dots,a_n\\}$. Then

$$
\\forall x\\in S,\\ P(x)\\quad\\equiv\\quad P(a_1)\\land P(a_2)\\land\\cdots\\land P(a_n),
$$

and

$$
\\exists x\\in S,\\ P(x)\\quad\\equiv\\quad P(a_1)\\lor P(a_2)\\lor\\cdots\\lor P(a_n).
$$

This is the entire meaning of the quantifiers on a finite domain. On an infinite domain, the same meaning is intended, but the conjunction or disjunction is infinite and cannot be written out; a proof must establish the property for an arbitrary element (for $\\forall$) or exhibit a specific witness (for $\\exists$).`,

    prerequisites: `You need: (a) propositions and truth values; (b) predicates and free variables; (c) the connectives $\\land,\\lor,\\neg,\\to$; (d) basic set notation. No calculus is required, although the $\\varepsilon$–$\\delta$ definition of a limit is the most important later use of nested quantifiers.`,

    mathematical_formulation: `Let $S$ be a set and $P(x)$ a predicate with one free variable ranging over $S$.

**Universal quantifier.**

$$
\\forall x\\in S,\\ P(x)
$$

is true iff $P(a)$ is true for every $a\\in S$. It is false iff there exists at least one $a\\in S$ with $P(a)$ false.

**Existential quantifier.**

$$
\\exists x\\in S,\\ P(x)
$$

is true iff $P(a)$ is true for at least one $a\\in S$. It is false iff $P(a)$ is false for every $a\\in S$.

**Negation rules.**

$$
\\neg\\forall x\\in S,\\ P(x)\\equiv\\exists x\\in S,\\ \\neg P(x),
$$

$$
\\neg\\exists x\\in S,\\ P(x)\\equiv\\forall x\\in S,\\ \\neg P(x).
$$

**Bounded quantifiers.** $\\forall x\\in S$ is shorthand for $\\forall x\\,(x\\in S\\to P(x))$; $\\exists x\\in S$ is shorthand for $\\exists x\\,(x\\in S\\land P(x))$. The two use different connectives, and mixing them up is a common error.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $\\forall$ | “for all”, universal quantifier | binder |
| $\\exists$ | “there exists”, existential quantifier | binder |
| $x$ | bound variable | variable |
| $S$ | domain of discourse | set |
| $P(x)$ | predicate with free variable $x$ | propositional function |
| $\\in$ | element-of relation | relation |
| $\\land$ | and | connective |
| $\\lor$ | or | connective |
| $\\neg$ | not | connective |
| $\\to$ | implication | connective |
| $\\equiv$ | logical equivalence | relation |
| $\\exists!$ | there exists exactly one | derived quantifier |`,

    derivation: `**Step 1 — finite semantics.** On $S=\\{a_1,\\dots,a_n\\}$, expand $\\forall$ as a conjunction and $\\exists$ as a disjunction. This is a definition by truth table, not an approximation.

**Step 2 — negation of $\\forall$.** If it is not the case that every element satisfies $P$, then at least one element fails $P$. In symbols, $\\neg\\forall x\\,P(x)\\equiv\\exists x\\,\\neg P(x)$. The finite expansion makes this De Morgan's law: $\\neg(P(a_1)\\land\\cdots\\land P(a_n))\\equiv\\neg P(a_1)\\lor\\cdots\\lor\\neg P(a_n)$.

**Step 3 — negation of $\\exists$.** If no element satisfies $P$, then every element fails $P$: $\\neg\\exists x\\,P(x)\\equiv\\forall x\\,\\neg P(x)$. This is the other De Morgan law.

**Step 4 — quantifier order.** Consider a domain of people and the predicate $L(x,y)$: “$x$ loves $y$.”

$$
\\forall x\\,\\exists y\\,L(x,y)
$$

says every person loves someone (possibly a different person for each $x$). But

$$
\\exists y\\,\\forall x\\,L(x,y)
$$

says there is one person whom everyone loves. The second implies the first, but not conversely. In general, $\\exists y\\forall x\\,P(x,y)\\Rightarrow\\forall x\\exists y\\,P(x,y)$, and the reverse implication is invalid.

**Step 5 — dependence of witnesses.** In $\\forall x\\exists y\\,P(x,y)$, the witness $y$ may depend on $x$. In $\\exists y\\forall x\\,P(x,y)$, one $y$ must work for all $x$. This is exactly the distinction between a function $y=f(x)$ and a constant $y$.`,

    proofs: `**Proposition 1.** $\\neg\\forall x\\in S,\\ P(x)\\equiv\\exists x\\in S,\\ \\neg P(x)$.

*Proof.* For a finite domain, expand the universal quantifier as a conjunction and apply De Morgan's law. For a general domain, argue semantically: $\\forall x\\,P(x)$ is false exactly when some $x$ makes $P(x)$ false, which is exactly the truth condition for $\\exists x\\,\\neg P(x)$. $\\square$

**Proposition 2.** $\\exists y\\forall x\\,P(x,y)\\Rightarrow\\forall x\\exists y\\,P(x,y)$.

*Proof.* Assume there is a $y_0$ such that $P(x,y_0)$ holds for every $x$. Given any $x$, choose $y=y_0$; then $P(x,y)$ holds. Hence for every $x$ there exists a $y$ with $P(x,y)$. $\\square$

**Proposition 3 (the converse fails).** Let the domain be $\\mathbb{R}$ and $P(x,y)$ be $x<y$. Then $\\forall x\\exists y\\,(x<y)$ is true (take $y=x+1$), but $\\exists y\\forall x\\,(x<y)$ is false (no real number is greater than every real number).

This pair is the standard counterexample to swapping quantifiers.`,

    geometric_interpretation: `On a finite grid, $\\forall x\\exists y\\,P(x,y)$ means every column has at least one marked cell; $\\exists y\\forall x\\,P(x,y)$ means there is a row that is marked in every column. The second is a much stronger statement. The grid picture makes the dependency visible: in the first case the marked row can change with the column; in the second it cannot.`,

    numerical_example: `Let $S=\\{1,2,3\\}$ and $P(x,y)$ be $x<y$.

- $\\forall x\\in S\\,\\exists y\\in S\\,(x<y)$: for $x=1$ choose $y=2$; for $x=2$ choose $y=3$; for $x=3$ there is no $y\\in S$ with $3<y$. So the statement is **false** on this finite domain.
- $\\exists y\\in S\\,\\forall x\\in S\\,(x<y)$: no single $y\\le3$ is greater than $3$. So this is also **false**.
- Change the domain to $\\{1,2,3,4\\}$. Then $\\forall x\\exists y\\,(x<y)$ is still false because $x=4$ has no larger element. On $\\mathbb{N}$, it is true; on $\\mathbb{R}$, it is true. The truth of a quantified statement depends on the domain.

**Negation example.** The negation of “every student passed” is “some student did not pass,” not “every student failed.” In symbols, $\\neg\\forall s\\,P(s)\\equiv\\exists s\\,\\neg P(s)$.`,

    real_world_analogy: `“Every apartment has a key” can mean each apartment has its own key (a function from apartments to keys) or that one master key opens every apartment. The first is $\\forall a\\exists k\\,K(a,k)$; the second is $\\exists k\\forall a\\,K(a,k)$. The English sentence is ambiguous; the quantifier order is not.`,

    algorithm_pseudocode: `\`\`\`text
algorithm ForAll(S, P):
    for a in S:
        if not P(a): return false   # one counterexample disproves
    return true

algorithm Exists(S, P):
    for a in S:
        if P(a): return true        # one witness proves
    return false
\`\`\`

This works only for finite, enumerable domains. For infinite domains, the loop does not terminate; a proof is required.`,

    implementation_scratch: `\`\`\`python
from typing import Callable, Iterable

def forall(domain: Iterable, predicate: Callable) -> bool:
    """True iff predicate holds for every element. One counterexample is enough."""
    return all(predicate(x) for x in domain)

def exists(domain: Iterable, predicate: Callable) -> bool:
    """True iff predicate holds for at least one element. One witness is enough."""
    return any(predicate(x) for x in domain)

S = {1, 2, 3}
print("forall x exists y x<y:", forall(S, lambda x: exists(S, lambda y: x < y)))
print("exists y forall x x<y:", exists(S, lambda y: forall(S, lambda x: x < y)))

# Negation check on a finite domain: not-forall == exists-not
P = lambda x: x % 2 == 0
assert (not forall(S, P)) == exists(S, lambda x: not P(x))
print("De Morgan for quantifiers holds on this domain")
\`\`\`

The first print is \`False\` because $x=3$ has no larger element in $S$. The second is also \`False\`. The assertion checks one direction of the negation rule by brute force on a finite set.`,

    implementation_library: `\`\`\`python
from z3 import Int, ForAll, Exists, Implies, And, Not, Solver, sat

x, y = Int("x"), Int("y")
# Domain: integers 1..3, encoded as constraints.
inS = lambda z: And(z >= 1, z <= 3)
stmt1 = ForAll([x], Implies(inS(x), Exists([y], And(inS(y), x < y))))
stmt2 = Exists([y], And(inS(y), ForAll([x], Implies(inS(x), x < y))))
s = Solver()
s.add(stmt1)
print("forall-exists is", s.check())
s.reset(); s.add(stmt2)
print("exists-forall is", s.check())
\`\`\`

A solver can decide these finite statements, but it does not replace a proof for an arbitrary infinite domain. Use it to test a conjecture or find a counterexample, then prove the general claim.`,

    code_walkthrough: `**Scratch version.** \`all\` and \`any\` are the finite-domain semantics of $\\forall$ and $\\exists$. The nested lambdas preserve the order of the quantifiers: the outer variable is fixed before the inner search. Swapping the lambdas changes the statement.

**Solver version.** The Z3 encoding makes the domain explicit with bounds. \`ForAll\` and \`Exists\` are not magic: on finite integer bounds the solver can decide the formula. For unbounded domains, quantifier reasoning is undecidable in general, so a solver may return \`unknown\`.`,

    time_complexity: `Checking $\\forall$ or $\\exists$ by enumeration costs $O(|S|)$ predicate evaluations. Nested quantifiers cost $O(|S|^k)$ for $k$ alternating quantifiers if implemented naively. This is why exhaustive search is not a proof for large or infinite domains.`,

    space_complexity: `The enumeration itself is $O(1)$ additional memory if the domain is generated lazily; materializing the domain costs $O(|S|)$. A proof has no such cost — it is a finite argument about an arbitrary element.`,

    experimental_demonstration: `1. Implement \`forall\` and \`exists\` for finite sets and verify the negation rules on random predicates over $\\{1,\\dots,20\\}$.
2. Find a predicate on a finite set where $\\forall x\\exists y\\,P(x,y)$ is true but $\\exists y\\forall x\\,P(x,y)$ is false. Print the witness function.
3. Encode the same statements in Z3 and compare the result.
4. Take the $\\varepsilon$–$\\delta$ definition of continuity and rewrite its negation mechanically using the two negation rules. This is the payoff of the formalism.`,

    limitations: `- Quantifiers are only as precise as the domain. “For all $x$” without a domain is incomplete.
- Finite enumeration is not a proof for infinite domains.
- The order of quantifiers matters; silently swapping them changes the statement.
- Empty domains are a special case: $\\forall x\\in\\varnothing\\,P(x)$ is vacuously true, while $\\exists x\\in\\varnothing\\,P(x)$ is false.
- Bounded quantifiers use different connectives: $\\forall$ pairs with $\\to$, $\\exists$ pairs with $\\land$.`,

    failure_scenarios: `1. **Swapping quantifiers.** Concluding $\\exists y\\forall x$ from $\\forall x\\exists y$. The witness may depend on $x$.
2. **Negating incorrectly.** Writing “all are not” for “not all are.” The correct negation of $\\forall x\\,P(x)$ is $\\exists x\\,\\neg P(x)$.
3. **Missing domain.** A statement about “all numbers” is ambiguous between integers, reals, and positives.
4. **Empty domain.** Forgetting that universal statements are vacuously true on the empty set.
5. **Bounded-quantifier connective error.** Writing $\\forall x\\in S\\,P(x)$ as $\\forall x\\,(x\\in S\\land P(x))$, which is false for elements outside $S$, instead of $x\\in S\\to P(x)$.
6. **Variable capture.** Reusing a bound variable name inside a nested quantifier and changing which occurrence is bound.`,

    common_misconceptions: `- “$\\forall$ and $\\exists$ are just shorthand for ‘all’ and ‘some’ in English.” They are precise only with an explicit domain and predicate.
- “The negation of ‘all’ is ‘none’.” No: it is “at least one is not.”
- “$\\forall x\\exists y$ and $\\exists y\\forall x$ are the same.” They are not; the second is strictly stronger.
- “A single example proves a universal statement.” It does not; it only disproves an existential statement or illustrates.
- “A single counterexample disproves an existential statement.” It does not; it disproves a universal statement.
- “Quantifiers can be checked by testing many values.” Testing is evidence, not proof, for infinite domains.`,

    alternatives: `- **Propositional logic:** no quantifiers; cannot express “every” or “some.”
- **Finite enumeration:** decides bounded statements but not general ones.
- **SMT solvers:** decide many quantified formulas over specific theories, but may return \`unknown\` and do not replace a mathematical proof.
- **Informal mathematical English:** useful for communication, but ambiguous until quantifiers and domains are stated.`,

    related_concepts: `Predicates supply the open formula that a quantifier binds. Logical connectives supply the propositional structure inside the scope. Direct proof and proof by contradiction are the proof techniques used to establish universal and existential claims. The $\\varepsilon$–$\\delta$ definition of a limit is the canonical example of nested quantifiers: $\\forall\\varepsilon>0\\,\\exists\\delta>0\\,\\forall x\\,(0<|x-a|<\\delta\\to|f(x)-L|<\\varepsilon)$.`,

    research_applications: `- **Formal verification:** program specifications are quantified statements about all inputs.
- **Database queries:** SQL's \`EXISTS\` and \`NOT EXISTS\` are quantifiers over rows.
- **Model theory:** quantifier elimination and definability.
- **Automated theorem proving:** quantifier handling is a core difficulty.
- **Machine learning theory:** generalization bounds are universally quantified statements over hypotheses or data distributions.`,

    important_papers: `This is foundational logic, not a research paper. Standard references:

- A. Church, *Introduction to Mathematical Logic*.
- H. Enderton, *A Mathematical Introduction to Logic*.
- D. Velleman, *How to Prove It* — quantifier negation and proof templates.

No research citation is invented for a textbook topic.`,

    further_reading: `- Velleman, *How to Prove It*, chapters 1–2.
- Enderton, *A Mathematical Introduction to Logic*, chapter 2.
- Any standard discrete-mathematics text for finite-domain examples and quantifier exercises.`,

    practical_exercises: `1. Write the negation of $\\forall x\\in\\mathbb{R}\\,\\exists y\\in\\mathbb{R}\\,(x+y=0)$ and simplify it.
2. Translate “every student has a supervisor” in both quantifier orders and explain the difference.
3. On $S=\\{1,2,3,4\\}$, decide whether $\\forall x\\exists y\\,(x<y)$ is true. Then change $S$ to $\\mathbb{N}$ and to $\\mathbb{R}$.
4. Prove $\\neg\\exists x\\,P(x)\\equiv\\forall x\\,\\neg P(x)$ using the finite expansion and De Morgan's law.
5. Write the $\\varepsilon$–$\\delta$ definition of continuity and negate it step by step.
6. Give a predicate on a finite set where $\\forall x\\exists y\\,P(x,y)$ is true but $\\exists y\\forall x\\,P(x,y)$ is false, and print the witness function.

**Answer sketches.** These are checks, not a substitute for writing the argument.

1. $\\neg(\\forall x\\in\\mathbb{R}\\,\\exists y\\in\\mathbb{R}\\,(x+y=0))\\equiv\\exists x\\in\\mathbb{R}\\,\\forall y\\in\\mathbb{R}\\,(x+y\\neq0)$. The original is true (take $y=-x$), so this negation is false.
2. $\\forall s\\,\\exists v\\,\\mathrm{Supervises}(v,s)$ says each student has some supervisor, possibly different. $\\exists v\\,\\forall s\\,\\mathrm{Supervises}(v,s)$ says one person supervises every student. The second implies the first; the first does not imply the second.
3. On $\\{1,2,3,4\\}$, $\\forall x\\exists y\\,(x<y)$ is false at $x=4$. On $\\mathbb{N}$ or $\\mathbb{R}$ it is true with $y=x+1$. $\\exists y\\forall x\\,(x<y)$ is false on all three domains.
4. On a finite domain, $\\neg\\exists x\\,P(x)\\equiv\\neg(P(a_1)\\lor\\cdots\\lor P(a_n))\\equiv\\neg P(a_1)\\land\\cdots\\land\\neg P(a_n)\\equiv\\forall x\\,\\neg P(x)$ by De Morgan.
5. Negating $\\forall\\varepsilon>0\\,\\exists\\delta>0\\,\\forall x\\,(|x-a|<\\delta\\to|f(x)-f(a)|<\\varepsilon)$ gives $\\exists\\varepsilon>0\\,\\forall\\delta>0\\,\\exists x\\,(|x-a|<\\delta\\land|f(x)-f(a)|\\ge\\varepsilon)$.
6. Let $S=\\{1,2\\}$ and $P(x,y)$ mean $x\\neq y$. Then each $x$ has the other element as a witness, but no single $y$ differs from both $1$ and $2$. The witness function is $f(1)=2$, $f(2)=1$.`,

    debugging_challenges: `- Your code says $\\forall x\\exists y\\,P(x,y)$ is true but $\\exists y\\forall x\\,P(x,y)$ is false. That is possible; check whether you accidentally reused the same $y$ across $x$.
- Your negation of “all students passed” is “no student passed.” Apply the rule: $\\neg\\forall\\to\\exists\\neg$, so it should be “some student did not pass.”
- Your universal statement is true on the empty set but you expected false. Vacuous truth is correct: there is no counterexample.
- Your bounded universal statement is false for an element outside the domain. Check whether you used $\\land$ instead of $\\to$ in the bounded expansion.`,

    advanced_exercises: `1. Prove that $\\exists y\\forall x\\,P(x,y)\\Rightarrow\\forall x\\exists y\\,P(x,y)$ and give a counterexample to the converse.
2. Express “there are at least two distinct solutions” using quantifiers and equality.
3. Show that $\\forall x\\,(P(x)\\to Q(x))$ is equivalent to $\\neg\\exists x\\,(P(x)\\land\\neg Q(x))$.
4. Write the definition of uniform continuity and explain precisely how it differs from ordinary continuity in quantifier order.
5. In first-order logic, explain why $\\forall x\\exists y\\,P(x,y)$ does not imply the existence of a definable function $f$ with $P(x,f(x))$ without an axiom of choice.`,

    interview_questions: `- Define $\\forall$ and $\\exists$ precisely, including the domain.
- Negate $\\forall x\\exists y\\,P(x,y)$ step by step.
- Give an example where swapping quantifiers changes the truth value.
- What is vacuous truth, and why is $\\forall x\\in\\varnothing\\,P(x)$ true?
- Why does $\\forall$ pair with implication and $\\exists$ with conjunction in bounded quantifiers?
- Translate the $\\varepsilon$–$\\delta$ definition of a limit into quantifiers.`,

    research_questions: `- Which fragments of first-order logic admit quantifier elimination, and why does that matter for verification?
- How do SMT solvers handle quantifiers, and when should a result of \`unknown\` be treated as failure rather than truth?
- What is the proof-theoretic strength of various quantifier principles, such as comprehension and choice?
- How should quantifier structure be explained to students so that they do not confuse “every … some” with “some … every”?`,

    mastery_assessment: `To demonstrate mastery: (1) define $\\forall$ and $\\exists$ with an explicit domain; (2) negate two nested quantified statements correctly; (3) give a concrete example where quantifier order changes truth; (4) translate an English statement into quantifiers and back; (5) explain vacuous truth and the bounded-quantifier connectives. A repository is not required; a correct set of translations and negations is the evidence.`,

    completion_criteria: `All of: definitions written correctly; two negations derived; one quantifier-order counterexample; finite-domain code run and checked; one proof completed. No claim of mastery without the written exercises.`,
  },
};
