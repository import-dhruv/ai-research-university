import type { Concept } from "@/lib/types";

/**
 * Hand-authored foundational lesson. This replaces a generated template page
 * that stated a constrained-optimization problem instead of the theorem.
 * Deliberately shorter than 39 sections: every section below is about
 * rank-nullity, and sections that do not apply (GPU memory, benchmarks) are
 * omitted rather than filled with generic text.
 */
export const rankNullityTheorem: Concept = {
  id: "linear-algebra--rank-nullity-theorem",
  title: "Rank–nullity theorem",
  domainId: "linear-algebra",
  field: "Vector spaces",
  subfield: "Linear maps",
  module: "Structure",
  topic: "Rank–nullity theorem",
  difficulty: "foundational",
  estMinutes: 90,
  status: "deep",
  summary:
    "For a linear map T: V → W between finite-dimensional vector spaces, dim V = dim ker T + dim im T. The theorem is an exact dimension identity, proved by extending a basis of the kernel to a basis of the whole space.",
  prerequisites: [
    "linear-algebra--vector-spaces",
    "linear-algebra--subspaces",
    "linear-algebra--linear-transformations",
    "linear-algebra--kernel-and-image",
    "linear-algebra--basis-and-dimension",
  ],
  related: [
    "linear-algebra--rank-and-null-space",
    "linear-algebra--fundamental-theorem-of-linear-algebra",
    "svd-pca",
  ],
  papers: [],
  tags: ["linear-algebra", "dimension", "linear maps", "proof"],
  updated: "2026-12-02",
  sections: {
    overview: `Let $V$ and $W$ be vector spaces over a field $\\mathbb{F}$, with $V$ finite-dimensional, and let $T:V\\to W$ be linear. The **kernel** and **image** are

$$
\\ker T=\\{v\\in V:T(v)=0\\},\\qquad \\operatorname{im}T=\\{T(v):v\\in V\\}\\subseteq W.
$$

Both are subspaces. Write $\\operatorname{nullity}(T)=\\dim\\ker T$ and $\\operatorname{rank}(T)=\\dim\\operatorname{im}T$. The rank–nullity theorem states

$$
\\boxed{\\dim V=\\operatorname{nullity}(T)+\\operatorname{rank}(T).}
$$

This is an identity, not an inequality or an approximation. It says that a linear map loses exactly as many dimensions as it collapses into its kernel and transports the rest isomorphically into its image.`,

    why_exists: `Rank and nullity are separately easy to define but hard to interpret in isolation. A matrix can have large rank and large nullity at the same time — for example a $100\\times 200$ matrix of rank $100$ has nullity $100$. The theorem supplies the missing bookkeeping: the domain dimension is partitioned between the directions the map kills and the directions it preserves.

It is also the reason Gaussian elimination gives a complete description of a linear system. The number of free variables is the nullity, the number of pivots is the rank, and their sum is the number of columns. Without the theorem, “count pivots” and “count free variables” would be two unrelated procedures rather than two halves of one statement.`,

    historical_background: `Rank–nullity is a standard theorem of finite-dimensional linear algebra. It appears in the modern form in standard texts such as Axler's *Linear Algebra Done Right*, Strang's *Introduction to Linear Algebra*, and Hoffman and Kunze's *Linear Algebra*. It does not have a single dramatic origin story, and it should not be attributed to a paper about optimization or PDE stability. The result is a consequence of the first isomorphism theorem for vector spaces, $V/\\ker T\\cong\\operatorname{im}T$, together with the dimension formula for quotients.`,

    fundamental_problem: `Given a linear map $T:V\\to W$, how much information about $V$ survives under $T$, and how much is destroyed? Equivalently: if $T$ collapses some subspace to zero, what is the dimension of that subspace, and what is the dimension of the remaining image?

The naive answer “rank is the number of nonzero rows after elimination” computes one quantity but does not explain why the remaining dimensions must add up. The structural question is: can we choose a basis of $V$ in which $T$ has the block form

$$
\\begin{pmatrix}I_r&0\\\\0&0\\end{pmatrix},
$$

with $r=\\operatorname{rank}T$? Rank–nullity is the dimension count behind that normal form.`,

    first_principles: `A linear map is determined by what it does to a basis. Suppose $\\{v_1,\\dots,v_k\\}$ is a basis of $\\ker T$. Extend it to a basis

$$
\\{v_1,\\dots,v_k,u_1,\\dots,u_{n-k}\\}
$$

of $V$, where $n=\\dim V$. The kernel directions are exactly the ones that vanish. The claim is that the images $T(u_1),\\dots,T(u_{n-k})$ are a basis of $\\operatorname{im}T$. If true, the image has dimension $n-k$, and the identity follows immediately.

So the entire proof reduces to two checks: those images span the image, and they are linearly independent. Both use only linearity and the fact that the $v_i$ already span the kernel.`,

    prerequisites: `You need: (a) the definition of a vector space, subspace, span, linear independence and basis; (b) the fact that any linearly independent set in a finite-dimensional space can be extended to a basis; (c) the definition of a linear map, kernel and image; (d) the dimension of a subspace. Quotient spaces are optional: they give the shortest conceptual proof, but the basis-extension proof below avoids them.`,

    mathematical_formulation: `**Theorem.** Let $V$ be finite-dimensional and $T:V\\to W$ linear. Then

$$
\\dim V=\\dim\\ker T+\\dim\\operatorname{im}T.
$$

**Equivalent matrix form.** For $A\\in\\mathbb{F}^{m\\times n}$,

$$
n=\\operatorname{rank}(A)+\\operatorname{nullity}(A),
$$

where $\\operatorname{rank}(A)=\\dim\\operatorname{Col}(A)$ and $\\operatorname{nullity}(A)=\\dim\\{x\\in\\mathbb{F}^n:Ax=0\\}$.

**Consequences.**
- $T$ is injective iff $\\ker T=\\{0\\}$ iff $\\operatorname{rank}T=\\dim V$.
- If $\\dim V=\\dim W$ and $T$ is injective, then $T$ is surjective (and hence invertible).
- For an $m\\times n$ matrix, $\\operatorname{rank}A\\le\\min(m,n)$, so $\\operatorname{nullity}A\\ge n-m$ when $m<n$.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $V,W$ | vector spaces over a field $\\mathbb{F}$ | spaces |
| $T:V\\to W$ | linear map | function |
| $\\ker T$ | kernel $\\{v:T(v)=0\\}$ | subspace of $V$ |
| $\\operatorname{im}T$ | image $\\{T(v):v\\in V\\}$ | subspace of $W$ |
| $\\dim$ | dimension over $\\mathbb{F}$ | integer |
| $\\operatorname{rank}T$ | $\\dim\\operatorname{im}T$ | integer |
| $\\operatorname{nullity}T$ | $\\dim\\ker T$ | integer |
| $\\{v_i\\}$ | basis of the kernel | set of vectors |
| $\\{u_j\\}$ | extension vectors completing a basis of $V$ | set of vectors |
| $A$ | matrix representing $T$ after choosing bases | matrix |
| $n$ | $\\dim V$ (number of columns) | integer |
| $r$ | $\\operatorname{rank}T$ | integer |`,

    derivation: `**Step 1 — choose a kernel basis.** Let $k=\\dim\\ker T$ and choose a basis $\\{v_1,\\dots,v_k\\}$ of $\\ker T$. If $k=0$, the kernel is $\\{0\\}$ and the argument below starts from the empty set.

**Step 2 — extend to a basis of $V$.** The basis extension theorem gives vectors $u_1,\\dots,u_{n-k}$ such that $\\{v_1,\\dots,v_k,u_1,\\dots,u_{n-k}\\}$ is a basis of $V$, where $n=\\dim V$.

**Step 3 — the images span.** Any $v\\in V$ has a unique expansion

$$
v=\\sum_{i=1}^k a_i v_i+\\sum_{j=1}^{n-k} b_j u_j.
$$

Applying $T$ and using linearity plus $T(v_i)=0$,

$$
T(v)=\\sum_{j=1}^{n-k} b_j T(u_j).
$$

So $\\{T(u_1),\\dots,T(u_{n-k})\\}$ spans $\\operatorname{im}T$.

**Step 4 — the images are independent.** Suppose

$$
\\sum_{j=1}^{n-k} c_j T(u_j)=0.
$$

Then $T\\bigl(\\sum_j c_j u_j\\bigr)=0$, so $\\sum_j c_j u_j\\in\\ker T$. Because the $v_i$ span the kernel, there are scalars $d_i$ with

$$
\\sum_j c_j u_j=\\sum_i d_i v_i.
$$

Rearrange: $\\sum_j c_j u_j-\\sum_i d_i v_i=0$. The set $\\{v_i\\}\\cup\\{u_j\\}$ is a basis of $V$, hence linearly independent, so every $c_j=0$ (and every $d_i=0$). Therefore the $T(u_j)$ are linearly independent.

**Step 5 — count dimensions.** Steps 3 and 4 show that $\\{T(u_1),\\dots,T(u_{n-k})\\}$ is a basis of $\\operatorname{im}T$. Hence

$$
\\operatorname{rank}T=n-k=n-\\operatorname{nullity}T,
$$

which is the theorem.`,

    proofs: `The derivation above is a complete proof; this section records the two facts it uses and the quotient-space alternative.

**Fact 1 (basis extension).** If $S$ is a linearly independent subset of a finite-dimensional vector space $V$, then $S$ can be extended to a basis of $V$. *Proof sketch.* Repeatedly add a vector outside the current span until the span is all of $V$; finite dimension guarantees termination.

**Fact 2 (first isomorphism theorem).** The map $\\bar T:V/\\ker T\\to\\operatorname{im}T$, $\\bar T(v+\\ker T)=T(v)$, is a well-defined linear isomorphism. *Well-defined:* if $v+\\ker T=v'+\\ker T$, then $v-v'\\in\\ker T$, so $T(v)=T(v')$. *Injective:* $\\bar T(v+\\ker T)=0$ implies $v\\in\\ker T$. *Surjective:* every element of $\\operatorname{im}T$ is $T(v)=\\bar T(v+\\ker T)$.

**Quotient dimension formula.** For a subspace $U\\subseteq V$, $\\dim(V/U)=\\dim V-\\dim U$. Therefore

$$
\\dim V=\\dim\\ker T+\\dim(V/\\ker T)=\\dim\\ker T+\\dim\\operatorname{im}T.
$$

Both proofs are exact and hold over any field.`,

    geometric_interpretation: `Think of $T$ as a projection followed by an isomorphism. The kernel is the subspace that is flattened to the origin. The image is the subspace that survives. Rank–nullity says the dimension of the domain is the dimension of the flattened part plus the dimension of the surviving part.

In $\\mathbb{R}^3$, the map $T(x,y,z)=(x,y,0)$ flattens the $z$-axis to the origin and keeps the $xy$-plane. The kernel is the $z$-axis (dimension 1), the image is the $xy$-plane (dimension 2), and $3=1+2$. A rank-1 map such as $T(x,y,z)=(x,0,0)$ flattens a whole plane (dimension 2) and keeps one line (dimension 1), and again $3=2+1$. The theorem is dimension conservation under a linear map.`,

    numerical_example: `**Example 1 (a rank-deficient matrix).** Let

$$
A=\\begin{pmatrix}1&2&3\\\\2&4&6\\end{pmatrix}.
$$

The second row is twice the first, so $\\operatorname{rank}A=1$. The domain has dimension $n=3$, so the nullity must be $3-1=2$. Solving $Ax=0$ gives the single equation $x_1+2x_2+3x_3=0$, whose solution set is

$$
x=s\\begin{pmatrix}-2\\\\1\\\\0\\end{pmatrix}+t\\begin{pmatrix}-3\\\\0\\\\1\\end{pmatrix}.
$$

The two vectors are independent, so the nullity is indeed 2. Check: $1+2=3$.

**Example 2 (a linear map on $\\mathbb{R}^3$).** $T(x,y,z)=(x,y,0)$ has kernel $\\{(0,0,z)\\}$ and image $\\{(x,y,0)\\}$, so nullity $=1$, rank $=2$, and $1+2=3$.

**Example 3 (full rank).** $T(x,y)=(x+y,x-y)$ on $\\mathbb{R}^2$ has kernel $\\{0\\}$ (if $x+y=0$ and $x-y=0$, then $x=y=0$) and image $\\mathbb{R}^2$, so $2=0+2$.`,

    real_world_analogy: `A hotel with $n$ rooms sends guests through a check-in process. Some guests are turned away at the door (the kernel); the rest are assigned rooms (the image). Rank–nullity says the number of rooms in the hotel equals the number turned away plus the number successfully housed, provided the assignment is linear and every successfully housed guest occupies a distinct room. The analogy breaks if the process is nonlinear, which is exactly why the theorem requires linearity.`,

    algorithm_pseudocode: `\`\`\`text
algorithm RankNullity(A, tol):
    # A is m x n
    compute a rank-revealing decomposition (SVD or QR with pivoting)
    r <- number of singular values greater than tol
    nullity <- n - r
    return (r, nullity)

algorithm NullspaceBasis(A, tol):
    U, S, V^T <- SVD(A)
    r <- count(S > tol)
    return the last n - r columns of V   # rows r..n-1 of V^T, transposed
\`\`\`

Gaussian elimination gives the same information: $r$ is the number of pivots, $n-r$ is the number of free variables. The SVD version is numerically more reliable when the matrix is nearly rank-deficient.`,

    implementation_scratch: `\`\`\`python
import numpy as np

def rank_nullity(A, tol=1e-9):
    """Return (rank, nullity) of an m x n matrix using its singular values."""
    A = np.asarray(A, dtype=float)
    if A.ndim != 2:
        raise ValueError("A must be two-dimensional")
    s = np.linalg.svd(A, compute_uv=False)
    rank = int(np.sum(s > tol))
    return rank, A.shape[1] - rank

def nullspace_basis(A, tol=1e-9):
    """Return an n x (n-rank) matrix whose columns span ker(A)."""
    A = np.asarray(A, dtype=float)
    _, s, vt = np.linalg.svd(A, full_matrices=True)
    rank = int(np.sum(s > tol))
    return vt[rank:].T

A = np.array([[1.0, 2.0, 3.0],
              [2.0, 4.0, 6.0]])
rank, nullity = rank_nullity(A)
assert (rank, nullity) == (1, 2)
N = nullspace_basis(A)
assert N.shape == (3, 2)
assert np.allclose(A @ N, 0.0, atol=1e-10)
print("rank", rank, "nullity", nullity)
print("kernel basis columns:\\n", N)
\`\`\`

The assertion $A N=0$ is the real test: it checks that the computed basis vectors actually lie in the kernel, not merely that the dimensions add up.`,

    implementation_library: `\`\`\`python
import numpy as np
from scipy.linalg import null_space

A = np.array([[1.0, 2.0, 3.0],
              [2.0, 4.0, 6.0]])
rank = np.linalg.matrix_rank(A)          # 1
N = null_space(A)                         # shape (3, 2)
print(rank, N.shape, np.linalg.norm(A @ N))
\`\`\`

\`numpy.linalg.matrix_rank\` uses an SVD with a tolerance derived from the largest singular value; \`scipy.linalg.null_space\` does the same and returns an orthonormal basis. Both are preferable to counting nonzero rows after floating-point elimination, which can misclassify tiny pivots.`,

    code_walkthrough: `**Scratch version.** \`np.linalg.svd(A, compute_uv=False)\` returns the singular values in descending order. The number greater than \`tol\` is the numerical rank. The nullity is the number of columns minus that rank, which is exactly the theorem. \`nullspace_basis\` keeps the right singular vectors corresponding to the zero singular values; those vectors span the kernel.

**Library version.** \`matrix_rank\` and \`null_space\` hide the same SVD but choose a tolerance automatically. The library is convenient, but you should still verify $A N\\approx 0$ and check that $N$ has the predicted number of columns. A dimension check alone can pass while the basis is wrong.`,

    time_complexity: `Computing an SVD of an $m\\times n$ matrix costs $O(mn\\min(m,n))$ floating-point operations; for square $n\\times n$ matrices this is $O(n^3)$. Gaussian elimination to row-echelon form costs $O(mn^2)$ when $m\\ge n$. The rank–nullity identity itself is $O(1)$ once the rank is known; the cost is entirely in computing the rank reliably.`,

    space_complexity: `A dense SVD requires $O(mn)$ storage for the matrix plus $O(\\min(m,n)^2)$ for the singular vectors if they are formed. Computing only singular values can use less. For very large sparse matrices, iterative methods (Lanczos, randomized SVD) approximate the leading singular values and avoid forming the full decomposition.`,

    experimental_demonstration: `Generate random $m\\times n$ matrices with $m<n$, compute the numerical rank, and verify that $\\operatorname{rank}+\\operatorname{nullity}=n$ for every trial. Then construct a matrix with a known rank by multiplying an $m\\times r$ matrix by an $r\\times n$ matrix; check that the computed rank is $r$ when the factors are well conditioned. Finally, add noise of increasing scale and observe the numerical rank increase — this shows that rank is not a stable function of floating-point data.`,

    limitations: `- The theorem requires $V$ to be finite-dimensional. For infinite-dimensional spaces, cardinal arithmetic replaces subtraction and the simple identity can fail.
- It is an identity about dimensions, not about specific bases; it does not tell you *which* vectors are in the kernel.
- Numerical rank depends on a tolerance. A matrix that is mathematically rank 1 but has floating-point noise of size $10^{-12}$ will be reported as higher rank if the tolerance is too small.
- The theorem says nothing about the condition number. A full-rank matrix can still be nearly singular and numerically unstable to invert.`,

    failure_scenarios: `1. **Using the wrong dimension.** Rank–nullity uses the number of *columns* (the domain dimension), not the number of rows. For a $2\\times 3$ matrix, rank + nullity = 3, not 2.
2. **Counting zero rows.** A zero row after elimination indicates a dependency among rows, but the nullity is the number of free variables (non-pivot columns), not the number of zero rows in general.
3. **Ignoring tolerance.** Treating every singular value below machine epsilon as nonzero overstates the rank and understates the nullity.
4. **Assuming rank = min(m,n).** That is the maximum possible rank, not the actual rank.
5. **Confusing kernel with image.** They live in different spaces ($\\ker T\\subseteq V$, $\\operatorname{im}T\\subseteq W$) and generally have different dimensions.`,

    common_misconceptions: `- “Rank–nullity says rank equals nullity.” No: it says their sum equals $\\dim V$.
- “Nullity is the number of zero eigenvalues.” For a square matrix, the nullity is the geometric multiplicity of the eigenvalue 0, which can be smaller than the algebraic multiplicity. It is not simply the count of zero eigenvalues.
- “A square matrix with determinant zero has nullity 1.” It has nullity at least 1; a $3\\times3$ zero matrix has nullity 3.
- “The theorem applies to any function.” It requires a linear map between vector spaces. For nonlinear maps, the dimensions of level sets and images need not add up.
- “Rank is always obvious from the shape.” Shape gives only the upper bound $\\min(m,n)$.`,

    alternatives: `- **Gaussian elimination / RREF:** gives rank and a nullspace basis directly, and is the standard hand-computation method. Less numerically stable than SVD for rank decisions.
- **QR with column pivoting:** exposes rank and an orthonormal basis of the column space; cheaper than SVD for some problems.
- **SVD:** most reliable for numerical rank and nullspace, at higher cost.
- **Randomized SVD:** approximates the leading singular values for very large matrices.
- **The quotient-space proof:** shortest conceptual proof, but requires quotient spaces.`,

    related_concepts: `The kernel and image pages define the two subspaces. Basis and dimension supplies the extension theorem. The fundamental theorem of linear algebra adds the orthogonal decomposition $\\mathbb{R}^n=\\ker A\\oplus\\operatorname{Row}(A)$ and $\\mathbb{R}^m=\\operatorname{Col}(A)\\oplus\\operatorname{Null}(A^\\top)$. The SVD page shows how rank and nullity are read from singular values, and low-rank approximation uses the same dimension count to justify truncation.`,

    research_applications: `- **Low-rank approximation:** if $A$ has rank $r\\ll\\min(m,n)$, it can be stored and multiplied using $O(r(m+n))$ parameters instead of $O(mn)$. This is the basis of LoRA and many compression methods.
- **Control theory:** controllability and observability are rank conditions on matrices built from $A$ and $B$ or $C$.
- **Coding theory:** the dimension of a linear code is the rank of its generator matrix; the nullity of the parity-check matrix gives the number of independent parity constraints.
- **Numerical linear algebra:** rank-revealing factorizations decide when a matrix is effectively singular.
- **Representation theory:** dimension counting for kernels and images underlies exact sequences.`,

    important_papers: `This is textbook material rather than a research result, so no research paper is cited here. The theorem is proved in:

- S. Axler, *Linear Algebra Done Right*, Springer. Chapter 3.
- G. Strang, *Introduction to Linear Algebra*, Wellesley-Cambridge Press. Chapter 3.
- K. Hoffman and R. Kunze, *Linear Algebra*, Prentice Hall. Chapter 3.

No citation is invented to make the page look more research-oriented.`,

    further_reading: `- Axler, *Linear Algebra Done Right* — the basis-extension proof and the quotient-space proof.
- Strang, *Introduction to Linear Algebra* — the matrix version with elimination and free variables.
- Hoffman and Kunze, *Linear Algebra* — the coordinate-free treatment.
- Any standard abstract algebra text for the first isomorphism theorem, of which rank–nullity is the vector-space case.`,

    practical_exercises: `1. For $A=\\begin{pmatrix}1&2&3\\\\2&4&6\\end{pmatrix}$, compute the rank, a basis of the column space, and a basis of the nullspace by hand. Verify rank + nullity = 3.
2. For $B=\\begin{pmatrix}1&0&2\\\\0&1&3\\\\1&1&5\\end{pmatrix}$, show that the third row is the sum of the first two, find the nullity, and exhibit a nonzero kernel vector.
3. Prove that a linear map $T:V\\to W$ with $\\dim V=\\dim W$ is injective if and only if it is surjective.
4. Give an example of a $3\\times3$ matrix with rank 2 and nullity 1, and another with rank 1 and nullity 2.
5. Explain why a $4\\times 6$ matrix must have nullity at least 2.
6. Implement \`rank_nullity\` and test it on the matrices above. Then add noise of size $10^{-6}$ and explain why the numerical rank may change.

**Answer sketches.**

1. $A$ has $\\operatorname{rank}1$: the second row is twice the first. A column-space basis is $\\{(1,2)^\\top\\}$. The kernel is $x_1+2x_2+3x_3=0$, with basis $(-2,1,0)^\\top,(-3,0,1)^\\top$. Then $1+2=3$.
2. $B$ has third row $=$ first $+$ second, so $\\operatorname{rank}B=2$ and nullity $=1$. A kernel vector is $(2,3,-1)^\\top$: each row gives $2+0-2=0$ or $0+3-3=0$.
3. If $T$ is injective then $\\ker T=\\{0\\}$, so nullity $0$ and rank $=\\dim V=\\dim W$, hence $T$ is surjective. Conversely, if $T$ is surjective then rank $=\\dim W=\\dim V$, so nullity $0$ and $T$ is injective.
4. $\\operatorname{diag}(1,1,0)$ has rank 2, nullity 1. $\\operatorname{diag}(1,0,0)$ has rank 1, nullity 2.
5. A $4\\times6$ matrix has rank at most 4, so nullity $=6-\\operatorname{rank}\\ge2$.
6. Adding $10^{-6}$ noise typically makes small singular values nonzero. With an absolute tolerance of $10^{-9}$ the numerical rank rises and the numerical nullity falls; the correct tolerance scales with $\\sigma_{\\max}$ and the expected noise level.`,

    debugging_challenges: `- Your code reports rank 2 for a matrix whose second row is exactly twice the first. Check whether you are counting singular values with a tolerance that is too small relative to the matrix scale.
- Your nullspace matrix has the right shape but $A N$ is not zero. Check whether you transposed the right singular vectors correctly; the nullspace is spanned by the *last* rows of $V^\\top$, i.e. the last columns of $V$.
- Rank + nullity does not equal the number of columns. You are probably using the number of rows, or computing nullity as \`m - rank\`.
- A square matrix has determinant zero but \`matrix_rank\` returns full rank. The matrix may be ill-conditioned rather than exactly singular; inspect the singular values before trusting the determinant.`,

    advanced_exercises: `1. Prove the quotient-space version of rank–nullity without using the basis-extension theorem.
2. Show that for $A\\in\\mathbb{F}^{m\\times n}$, $\\operatorname{rank}A=\\operatorname{rank}A^\\top$. Use the theorem to relate the nullity of $A$ and the left nullspace of $A$.
3. Derive the rank–nullity theorem for the adjoint map $T^\\ast:W^\\ast\\to V^\\ast$ and explain why the dimensions match.
4. For a block matrix $\\begin{pmatrix}A&B\\\\0&C\\end{pmatrix}$, express the rank in terms of the ranks of $A$ and $C$ and the coupling $B$. When is the rank exactly $\\operatorname{rank}A+\\operatorname{rank}C$?
5. Show that the set of rank-$\\le r$ matrices is a variety defined by the vanishing of all $(r+1)\\times(r+1)$ minors, and connect this to the dimension count.`,

    interview_questions: `- State the rank–nullity theorem precisely, including the finite-dimensional hypothesis.
- Prove it by extending a basis of the kernel.
- Why does the theorem use the number of columns rather than the number of rows for a matrix?
- What is the relationship between nullity and the number of free variables in Gaussian elimination?
- Give a linear map with rank 2 and nullity 3. What are the domain and image dimensions?
- Why is numerical rank tolerance-dependent, and how does the SVD help?
- What happens to the theorem for infinite-dimensional spaces?`,

    research_questions: `- How should rank be defined for matrices over rings rather than fields, and which dimension identities survive?
- What is the stable rank, and why is it a better numerical proxy than exact rank for random matrices?
- How do rank-revealing factorizations trade accuracy against cost for sparse matrices?
- Can the dimension identity be generalized to linear operators on infinite-dimensional Hilbert spaces using Fredholm index theory? (The index is $\\dim\\ker T-\\dim\\operatorname{coker}T$, not a simple sum.)`,

    mastery_assessment: `To demonstrate mastery: (1) state the theorem with its hypotheses; (2) reproduce the basis-extension proof without notes; (3) compute rank and nullity for two concrete matrices and exhibit a kernel basis; (4) explain why rank + nullity uses the number of columns; (5) identify one numerical pitfall. A repository and GPU experiment are not required for this foundational theorem; the evidence is a correct proof and correct hand computations.`,

    completion_criteria: `All of: theorem stated correctly; proof reproduced; at least three concrete examples computed by hand; code run and checked against the examples; one failure mode (tolerance or wrong dimension) explained. No assessment score is claimed until the linked assessment is actually taken.`,
  },
};
