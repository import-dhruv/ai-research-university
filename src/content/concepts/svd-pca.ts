import type { Concept } from "@/lib/types";

export const svdPca: Concept = {
  id: "svd-pca",
  title: "Singular Value Decomposition and Principal Component Analysis",
  domainId: "linear-algebra",
  field: "Linear Algebra",
  subfield: "Matrix Decomposition",
  module: "Spectral methods",
  topic: "Low-rank approximation",
  difficulty: "advanced",
  estMinutes: 210,
  status: "deep",
  summary:
    "The singular value decomposition factors any matrix into orthogonal directions and nonnegative scales, giving the optimal low-rank approximation; PCA is that same spectral structure applied to a centered data matrix, recovering the directions of maximum variance.",
  prerequisites: ["matrix-factorization", "eigendecomposition", "orthogonal-matrices", "rayleigh-quotient", "covariance-matrix", "spectral-theorem"],
  related: ["eigendecomposition", "low-rank-approximation", "randomized-svd", "pca-whitening", "kernel-pca", "matrix-norm", "least-squares", "recommender-systems"],
  visual: "svd-pca",
  papers: ["eckart1936", "hotelling1933", "pearson1901", "golub1969", "halko2011"],
  tags: ["linear-algebra", "spectral", "low-rank", "dimensionality-reduction", "pca"],
  updated: "2026-11-28",
  sections: {
    overview: `The **singular value decomposition (SVD)** states that every matrix $A\\in\\mathbb{R}^{m\\times n}$ can be written
$$
A=U\\Sigma V^\\top,\\qquad U\\in\\mathbb{R}^{m\\times m},\\ V\\in\\mathbb{R}^{n\\times n}\\text{ orthogonal},\\quad \\Sigma=\\mathrm{diag}(\\sigma_1,\\dots,\\sigma_p),
$$
with $\\sigma_1\\ge\\sigma_2\\ge\\cdots\\ge\\sigma_p\\ge0$ and $p=\\min(m,n)$. The $\\sigma_i$ are the **singular values**; the columns $u_i$, $v_i$ of $U$, $V$ are the left and right **singular vectors**.

**Principal component analysis (PCA)** takes a data matrix $X\\in\\mathbb{R}^{n\\times d}$ ($n$ samples, $d$ features), centers it, and finds orthonormal directions $v_1,\\dots,v_d$ that maximize projected variance in sequence. The two are the same object: if $\\tilde X=U\\Sigma V^\\top$ is the SVD of the centered data, then the covariance $C=\\frac1{n-1}\\tilde X^\\top\\tilde X=\\frac1{n-1}V\\Sigma^2V^\\top$ has eigenvectors $V$ and eigenvalues $\\sigma_j^2/(n-1)$. SVD is the general factorization; PCA is SVD plus centering plus a statistical interpretation.`,

    why_exists: `Raw data matrices are large and noisy, but often approximately **low-rank**: a few latent factors generate most of the variation. Examples: pixel images of the same object under lighting changes, user–item rating tables, gene-expression profiles, term–document matrices.

Goals that SVD/PCA serve:
- **Compression**: store $k\\ll\\min(m,n)$ rank-one terms instead of $mn$ entries.
- **Denoising**: small singular values often encode noise; truncating them improves signal-to-noise.
- **Visualization and feature extraction**: project $d$-dimensional points to 2–3 principal components.
- **Numerics**: the best rank-$k$ approximation exists in closed form, unlike for most low-rank constraints; it also conditions linear systems and reveals rank deficiency.

Predecessors were inadequate. Selecting a subset of columns (CUR-like pivot selection) discards information and is not optimal. Hand-chosen projections ignore the data. Solving the eigenproblem of a gram matrix directly squares the condition number and is unstable when $d$ is large. SVD is numerically stable (via Householder bidiagonalization), dimension-agnostic, and comes with an optimality theorem — the Eckart–Young–Mirsky result — that no heuristic shares.`,

    historical_background: `The spectral thread runs through **Sylvester (1850s)** and **Beltrami (1873)**, who studied singular values of square matrices; **Jordan (1874)** independently obtained the decomposition for real matrices. **Schmidt (1907)** proved the optimal low-rank approximation property for integral operators, which is the infinite-dimensional ancestor of Eckart–Young. In statistics, **Pearson (1901)** fitted lines and planes by minimizing orthogonal distances — essentially the first principal component; **Hotelling (1933)** formalized PCA as a transformation maximizing successive variances.

**Eckart and Young (1936)** stated the approximation theorem for matrices; **Mirsky (1960)** extended it to all unitarily invariant norms, giving the modern Eckart–Young–Mirsky theorem. **Golub and Reinsch (1969/1970)** published the numerically stable bidiagonalization-plus-QR algorithm that became \`LAPACK\`'s \`dgesvd\`, making SVD routine in practice. With massive matrices, **randomized methods** (Halko, Martinsson, Tropp 2011; Liberty et al. 2007) replaced full factorizations by sketching, reducing cost from $O(mn^2)$ to roughly $O(mnk)$ for rank $k$.`,

    fundamental_problem: `Two equivalent problems:

**Algebraic.** Given $A\\in\\mathbb{R}^{m\\times n}$ and a target rank $k<\\min(m,n)$, find
$$
A_k=\\arg\\min_{\\mathrm{rank}(B)\\le k}\\ \\lVert A-B\\rVert,\\qquad \\lVert\\cdot\\rVert\\in\\{\\lVert\\cdot\\rVert_F,\\lVert\\cdot\\rVert_2,\\lVert\\cdot\\rVert_\\ast\\}.
$$
**Statistical.** Given centered data $\\tilde X$, find orthonormal $v_1,\\dots,v_k$ solving the sequential variational problem
$$
v_j=\\arg\\max_{\\lVert v\\rVert=1,\\ v\\perp v_1,\\dots,v_{j-1}}\\ \\frac1{n-1}\\lVert\\tilde X v\\rVert^2 .
$$

Both are solved by the same spectrum: $A_k=\\sum_{i=1}^k\\sigma_i u_iv_i^\\top$, and $v_j$ is the $j$-th right singular vector. The difficulty is not defining the optimum but **computing it stably and cheaply** when $m,n$ are large or the spectrum decays slowly.`,

    first_principles: `Start with two elementary facts.

**Fact 1 — rank-one building blocks.** An $m\\times n$ matrix of rank one is an outer product $uv^\\top$. Any matrix is a sum of rank-one pieces; the question is which pieces capture the most "mass". The Frobenius norm satisfies $\\lVert uv^\\top\\rVert_F=\\lVert u\\rVert\\lVert v\\rVert$, so for unit $u,v$ the natural weight is the scalar multiplying the outer product.

**Fact 2 — the spectral theorem.** $A^\\top A$ is symmetric positive semidefinite, so it has an orthonormal eigenbasis $v_i$ with nonnegative eigenvalues $\\lambda_i$. For unit $v$, the action of $A$ has squared length
$$
\\lVert Av\\rVert^2=v^\\top A^\\top A v,
$$
which is a **Rayleigh quotient** of $A^\\top A$. By the min–max theorem its maximum over unit vectors is the largest eigenvalue $\\lambda_1$, attained at the top eigenvector. Define $\\sigma_i=\\sqrt{\\lambda_i}$, $u_i=Av_i/\\sigma_i$ (for $\\sigma_i>0$). Then
$$
u_i^\\top u_j=\\frac{v_i^\\top A^\\top A v_j}{\\sigma_i\\sigma_j}=\\frac{\\lambda_j v_i^\\top v_j}{\\sigma_i\\sigma_j}=\\delta_{ij},
$$
so the $u_i$ are orthonormal and $A=\\sum_i\\sigma_i u_iv_i^\\top$. Everything — existence, orthogonality, optimality — flows from the spectral theorem plus Cauchy–Schwarz/min–max.`,

    prerequisites: `Required background: (1) **matrix multiplication and outer products**, including the identity $Av_i=\\sigma_i u_i$; (2) **orthogonal matrices** and preservation of norms/angles; (3) the **spectral theorem** for symmetric matrices and positive semidefiniteness; (4) **Rayleigh quotients** and the Courant–Fischer min–max theorem; (5) **matrix norms** — Frobenius $\\lVert A\\rVert_F^2=\\sum_{ij}A_{ij}^2=\\tr(A^\\top A)$ and spectral $\\lVert A\\rVert_2=\\sigma_1$; (6) **statistics**: mean, covariance, variance of a projection; (7) basic numerical analysis (condition number, why forming $A^\\top A$ is unstable). See the linked concepts.`,

    mathematical_formulation: `**SVD (thin/full).** For $A\\in\\mathbb{R}^{m\\times n}$, $p=\\min(m,n)$:
$$
A=U\\Sigma V^\\top=\\sum_{i=1}^{p}\\sigma_i u_iv_i^\\top,\\qquad U^\\top U=I_m,\\ V^\\top V=I_n .
$$
The **thin SVD** keeps only $U\\in\\mathbb{R}^{m\\times p}$, $\\Sigma\\in\\mathbb{R}^{p\\times p}$, $V\\in\\mathbb{R}^{n\\times p}$.

**Eckart–Young–Mirsky.** For any unitarily invariant norm $\\lVert\\cdot\\rVert_{UI}$,
$$
\\min_{\\mathrm{rank}(B)\\le k}\\lVert A-B\\rVert_{UI}=\\lVert A-A_k\\rVert_{UI}=\\begin{cases}\\bigl(\\sum_{i>k}\\sigma_i^2\\bigr)^{1/2},&\\lVert\\cdot\\rVert_F,\\\\ \\sigma_{k+1},&\\lVert\\cdot\\rVert_2.\\end{cases}
$$
**PCA.** With data matrix $X\\in\\mathbb{R}^{n\\times d}$, mean $\\bar x=\\frac1n\\sum_i x_i$, centered $\\tilde X=X-\\mathbf 1\\bar x^\\top$, covariance $C=\\frac1{n-1}\\tilde X^\\top\\tilde X\\in\\mathbb{R}^{d\\times d}$:
$$
C=V\\Lambda V^\\top,\\qquad \\lambda_j=\\sigma_j^2/(n-1),\\qquad Z=\\tilde X V\\ (\\text{scores}).
$$
**Explained variance ratio** of component $j$: $\\lambda_j/\\sum_{i=1}^d\\lambda_i$. Reconstruction from $k$ components: $\\hat X=\\bar x\\mathbf 1^\\top+Z_{:k}V_{:k}^\\top$.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $A\\in\\mathbb{R}^{m\\times n}$ | arbitrary matrix to factor | matrix |
| $U,V$ | left/right singular vectors (orthogonal) | matrices |
| $\\sigma_1\\ge\\cdots\\ge\\sigma_p\\ge0$ | singular values | scalars |
| $u_i,v_i$ | $i$-th left/right singular vector | vectors |
| $A_k=\\sum_{i\\le k}\\sigma_iu_iv_i^\\top$ | best rank-$k$ approximation | matrix |
| $X\\in\\mathbb{R}^{n\\times d}$ | raw data ($n$ samples, $d$ features) | matrix |
| $\\tilde X$ | mean-centered data | matrix |
| $C=\\frac1{n-1}\\tilde X^\\top\\tilde X$ | sample covariance | matrix |
| $V\\Lambda V^\\top$ | eigendecomposition of $C$ | factorization |
| $Z=\\tilde XV$ | principal-component scores | matrix |
| $\\lambda_j=\\sigma_j^2/(n-1)$ | variance along component $j$ | scalar |
| $p=\\min(m,n)$ | maximum possible rank | integer |
| $k$ | target rank / number of components | integer |
| $\\lVert\\cdot\\rVert_F$ | Frobenius norm | norm |
| $\\lVert\\cdot\\rVert_2$ | spectral (operator) norm | norm |
| $\\mathrm{tr}(\\cdot)$ | matrix trace | functional |`,

    derivation: `**Step 1 — construct singular values.** $A^\\top A$ is symmetric PSD, so $A^\\top A=V\\Lambda V^\\top$ with $\\lambda_1\\ge\\cdots\\ge\\lambda_n\\ge0$ and orthonormal columns $v_i$. Set $\\sigma_i=\\sqrt{\\lambda_i}$ and, for $\\sigma_i>0$, $u_i=Av_i/\\sigma_i$. Then $u_i^\\top u_j=\\delta_{ij}$ (see proofs) and $Av_i=\\sigma_iu_i$. Stacking gives $AV=U\\Sigma$, i.e. $A=U\\Sigma V^\\top$.

**Step 2 — best rank-$k$ via the Rayleigh quotient.** For unit $v$,
$$
\\lVert Av\\rVert^2=v^\\top A^\\top Av\\le\\lambda_1,
$$
with equality at $v=v_1$. So $\\sigma_1^2=\\max_{\\lVert v\\rVert=1}\\lVert Av\\rVert^2$; after projecting out $v_1,\\dots,v_{j-1}$, the same argument gives $\\sigma_j^2$ at $v_j$. Thus the singular values are the successive maximal "energy" directions.

**Step 3 — truncation error.** With $U,V$ orthogonal, by orthogonal invariance of $\\lVert\\cdot\\rVert_F$,
$$
\\lVert A-A_k\\rVert_F^2=\\lVert U\\Sigma V^\\top-U\\Sigma_kV^\\top\\rVert_F^2=\\lVert\\Sigma-\\Sigma_k\\rVert_F^2=\\sum_{i>k}\\sigma_i^2 .
$$
Any rank-$k$ matrix cannot do better (proof section): the truncated SVD is globally optimal.

**Step 4 — PCA from SVD.** Center $X$: $\\tilde X$. Then
$$
C=\\frac1{n-1}\\tilde X^\\top\\tilde X=\\frac1{n-1}(U\\Sigma V^\\top)^\\top(U\\Sigma V^\\top)=\\frac1{n-1}V\\Sigma^2V^\\top .
$$
By uniqueness of the eigendecomposition up to signs/rotations in degenerate subspaces, the eigenvectors of $C$ are the right singular vectors of $\\tilde X$ and $\\lambda_j=\\sigma_j^2/(n-1)$. The scores are $Z=\\tilde XV=U\\Sigma$, whose $j$-th column has sample variance $\\sigma_j^2/(n-1)=\\lambda_j$.

**Step 5 — choosing $k$.** Pick smallest $k$ with $\\sum_{i\\le k}\\lambda_i/\\sum_i\\lambda_i\\ge\\tau$ (e.g. $\\tau=0.95$), or use a scree-plot elbow, or cross-validate reconstruction error.`,

    proofs: `**Proposition 1 (existence).** The construction above yields $A=U\\Sigma V^\\top$ with $U,V$ orthogonal.
*Proof.* $u_i^\\top u_j=\\frac{(Av_i)^\\top(Av_j)}{\\sigma_i\\sigma_j}=\\frac{v_i^\\top A^\\top Av_j}{\\sigma_i\\sigma_j}=\\frac{v_i^\\top\\lambda_jv_j}{\\sigma_i\\sigma_j}=\\frac{\\lambda_j}{\\sigma_i\\sigma_j}\\delta_{ij}=\\delta_{ij}$. For zero singular values extend $\\{u_i\\}$ to an orthonormal basis of $\\mathbb{R}^m$. Then $AV=U\\Sigma$ on the span of the $v_i$ and hence $A=U\\Sigma V^\\top$. $\\square$

**Theorem (Eckart–Young–Mirsky, Frobenius case).** $\\min_{\\rank B\\le k}\\lVert A-B\\rVert_F^2=\\sum_{i>k}\\sigma_i^2$.
*Proof.* Let the SVD of $B$ have rank at most $k$, with left/right orthonormal sets $\\{p_a\\}$, $\\{q_a\\}$. Complete them to full orthonormal bases $P,Q$. Orthogonal invariance gives $\\lVert A-B\\rVert_F=\\lVert P^\\top AQ-P^\\top BQ\\rVert_F$. The matrix $C=P^\\top BQ$ has at most $k$ nonzero columns, and $\\lVert C\\rVert_F^2=\\sum_{a\\le k}\\lVert C_{:a}\\rVert^2$. For each column, $\\lVert P^\\top AQ_{:a}\\rVert^2=\\lVert Aq_a\\rVert^2\\le\\sigma_1^2$ — but the sharper bound uses the trace:
$\\lVert A-B\\rVert_F^2=\\lVert A\\rVert_F^2-2\\tr(B^\\top A)+\\lVert B\\rVert_F^2$. By von Neumann's trace inequality $\\tr(B^\\top A)=\\sum_i\\sigma_i(A)\\sigma_i(B)\\le\\sum_{i\\le k}\\sigma_i(A)\\sigma_i(B)$. Optimizing the resulting quadratic over $\\sigma_i(B)$ gives $\\sigma_i(B)=\\sigma_i(A)$ for $i\\le k$ and the value $\\lVert A\\rVert_F^2-\\sum_{i\\le k}\\sigma_i^2=\\sum_{i>k}\\sigma_i^2$, attained by $A_k$. Spectral-norm case: similarly $\\lVert A-A_k\\rVert_2=\\sigma_{k+1}$ and no rank-$k$ matrix can reduce the $(k+1)$-th singular direction. $\\square$

**Proposition 2 (PCA–SVD link).** $\\lambda_j(C)=\\sigma_j^2(\\tilde X)/(n-1)$. *Proof.* Immediate from $C=\\frac1{n-1}V\\Sigma^2V^\\top$ and uniqueness of eigenvalues. $\\square$

**Proof intuition.** Orthogonal changes of basis cannot change lengths, so the whole problem is about the diagonal of $\\Sigma$: keep the $k$ largest energies, discard the rest; von Neumann's inequality says no tilted rank-$k$ subspace can capture more.`,

    geometric_interpretation: `The linear map $x\\mapsto Ax$ sends the unit sphere $\\lVert v\\rVert=1$ to an ellipsoid in $\\mathbb{R}^m$ whose semi-axis lengths are $\\sigma_1\\ge\\cdots\\ge\\sigma_p$ and whose axis directions are $u_i$; the preimages of those axes are $v_i$. So SVD is "the most honest coordinate system" for a linear map: it aligns input and output axes so the action is pure stretching with no rotation between the two bases.

For PCA, the centered data cloud is an ellipsoid in feature space. $v_1$ is its longest axis (maximum variance), $v_2$ the next longest perpendicular axis, and so on. Projecting onto the first $k$ axes gives the best $k$-dimensional shadow of the cloud in the least-squares sense. Reconstruction error equals the squared lengths of the discarded axes: $\\sum_{i>k}\\sigma_i^2$.`,

    visual_explanation: `Three standard views: (i) **ellipsoid plot** — draw the unit circle, its image under $A$, and overlay the $u_i$, $v_i$ axes; (ii) **scree plot** — bar chart of $\\sigma_i^2$ or explained-variance ratio versus component index, with a cumulative line used to pick $k$; (iii) **biplot** — scatter the scores $Z$ and overlay arrows for the original feature loadings $V$, showing which features drive each component. In the interactive lab, vary the target rank $k$ and watch the reconstructed image lose detail as $\\sum_{i>k}\\sigma_i^2$ grows. The singular-value spectrum's decay rate (exponential vs. algebraic) predicts how well compression works.`,

    numerical_example: `**SVD.** Let $A=\\begin{pmatrix}3&1\\\\1&3\\end{pmatrix}$. It is symmetric; $A^\\top A=A^2$ has eigenvalues $4,2$ with eigenvectors $(1,1)/\\sqrt2$, $(1,-1)/\\sqrt2$. Hence
$$
U=V=\\frac1{\\sqrt2}\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix},\\qquad \\Sigma=\\mathrm{diag}(4,2).
$$
Best rank-1 approximation: $A_1=4\\cdot\\frac12\\begin{pmatrix}1&1\\\\1&1\\end{pmatrix}=\\begin{pmatrix}2&2\\\\2&2\\end{pmatrix}$. Error matrix $A-A_1=\\begin{pmatrix}1&-1\\\\-1&1\\end{pmatrix}$, so $\\lVert A-A_1\\rVert_F=2=\\sigma_2$ and $\\lVert A-A_1\\rVert_2=2$ — exactly the Eckart–Young bound.

**PCA.** Four 2D points $x_1=(1,1),x_2=(2,1),x_3=(3,2),x_4=(4,3)$. Mean $(2.5,1.75)$; centered points $(-1.5,-0.75),(-0.5,-0.75),(0.5,0.25),(1.5,1.25)$. Then
$$
\\tilde X^\\top\\tilde X=\\begin{pmatrix}5&3.5\\\\3.5&2.75\\end{pmatrix},\\qquad C=\\tfrac13\\tilde X^\\top\\tilde X .
$$
The eigenvalues of $\\tilde X^\\top\\tilde X$ are $(7.75\\pm\\sqrt{54.0625})/2\\approx7.5517,\\ 0.1983$; dividing by $3$: $\\lambda_1\\approx2.5172$, $\\lambda_2\\approx0.0661$. Explained variance of PC1 $=2.5172/2.5833\\approx97.4\\%$. The top eigenvector solves $(5-7.5517)v_1+3.5v_2=0$, giving $v\\approx(0.808,0.589)$ — a line of slope $\\approx0.73$, matching the cloud's tilt. Scores are $Z=\\tilde Xv$; their sample variance is $\\approx2.5172$.`,

    real_world_analogy: `Imagine shining a light on a three-dimensional object and studying its two-dimensional shadow. Many different 3D shapes cast similar shadows; PCA picks the shadow angle that preserves the most "spread" of the data. An ellipsoid of points (think a tilted cigar) has a long axis and a thin axis: you can describe every point nearly as well by its coordinate along the long axis alone. SVD is the same idea for a linear transformation — it finds the input direction that gets stretched most and the output direction where the stretch lands, like identifying a machine's dominant lever arm and the direction it pushes.`,

    algorithm_pseudocode: `\`\`\`
algorithm PowerIterationSVD(A, k, n_iter):
    # finds leading singular triplets; randomized variant sketches A first
    for i = 1 .. k:
        v <- random unit vector in R^n, orthogonalized against V
        repeat n_iter times:
            u <- A v / ||A v||                # apply A
            v <- A^T u / ||A^T u||             # apply A^T
        sigma <- ||A v||                       # Rayleigh estimate
        store (u, sigma, v); deflate A <- A - sigma u v^T
    return U, Sigma, V

algorithm PCA(X, k):
    mu <- mean of rows of X
    Xc <- X - 1 mu^T                           # centering is mandatory
    U, Sigma, V <- SVD(Xc, thin)               # or eigendecompose Xc^T Xc / (n-1)
    lambda <- Sigma^2 / (n-1)
    Z <- Xc V[:, 1..k]                         # scores
    return mu, V[:, 1..k], lambda[1..k], Z
\`\`\``,

    implementation_scratch: `\`\`\`python
import numpy as np

def pca_from_svd(X, k):
    """PCA via the (thin) SVD of the centered data. Pure NumPy."""
    X = np.asarray(X, dtype=float)
    mu = X.mean(axis=0)
    Xc = X - mu                                  # never skip centering
    U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
    var = s**2 / (X.shape[0] - 1)
    order = np.argsort(-var)[:k]
    return mu, Vt[order].T, var[order], Xc @ Vt[order].T, s[order]

def top_singular_vectors(A, k, n_iter=100, seed=0):
    """Randomized power iteration with deflation, no LAPACK SVD call."""
    rng = np.random.default_rng(seed)
    A = np.asarray(A, dtype=float).copy()
    Us, ss, Vs = [], [], []
    for _ in range(k):
        v = rng.standard_normal(A.shape[1]); v /= np.linalg.norm(v)
        for _ in range(n_iter):
            u = A @ v;  u /= np.linalg.norm(u) + 1e-300
            v = A.T @ u; v /= np.linalg.norm(v) + 1e-300
        sigma = np.linalg.norm(A @ v)
        Us.append(u); ss.append(sigma); Vs.append(v)
        A -= sigma * np.outer(u, v)              # deflate
    return np.array(Us).T, np.array(ss), np.array(Vs).T

X = np.array([[1,1],[2,1],[3,2],[4,3]], float)
mu, V, var, Z, s = pca_from_svd(X, 1)
print(var, var[0]/var.sum(), V.ravel())           # ~2.517, ~0.974, ~[0.808,0.589]
A = np.array([[3.,1.],[1.,3.]])
U, sv, Vt = top_singular_vectors(A, 2)
print(np.round(sv, 6))                            # [4, 2]
\`\`\``,

    implementation_library: `\`\`\`python
import numpy as np
from sklearn.decomposition import PCA
from sklearn.utils.extmath import randomized_svd

# scikit-learn: centering handled internally, stable LAPACKdriver ARPACK/randomized
pca = PCA(n_components=2, svd_solver="full")
Z = pca.fit_transform(X)                          # scores
print(pca.explained_variance_, pca.explained_variance_ratio_, pca.components_)

# NumPy full SVD (Golub–Reinsch via LAPACK)
U, s, Vt = np.linalg.svd(A, full_matrices=True)

# Large matrices: randomized SVD, O(m n k) instead of O(m n^2)
Uk, sk, Vkt = randomized_svd(A, n_components=k, n_iter=5, random_state=0)
\`\`\`
In PyTorch use \`torch.linalg.svd(A, full_matrices=False)\` (or \`torch.svd_lowrank\` for large tensors). Always check \`svd_solver\`: "full" is exact, "randomized" is fast, "arpack" targets a few components but can fail to converge.`,

    code_walkthrough: `**Scratch SVD.** Power iteration alternates $v\\mapsto A^\\top Av/\\lVert\\cdot\\rVert$, which converges to the top eigenvector of $A^\\top A$ at rate $(\\sigma_2/\\sigma_1)^{2t}$ — slow when singular values are close. Deflating $A\\leftarrow A-\\sigma_1u_1v_1^\\top$ removes the leading component so the next iteration finds $\\sigma_2$. The Rayleigh estimate $\\lVert Av\\rVert$ equals $\\sigma$ when $v$ is exactly a right singular vector; monitor its convergence.

**PCA function.** \`mu = X.mean(axis=0)\` then \`Xc = X - mu\` implements centering; forgetting it makes PC1 point toward the mean instead of the variance. \`np.linalg.svd(Xc, full_matrices=False)\` returns $s$ in descending order. \`var = s**2/(n-1)\` is the sample variance along each component (Bessel correction), matching \`sklearn\`'s \`explained_variance_\`. Scores \`Xc @ Vt[:k].T\` are the coordinates in the new basis.

**Library version.** scikit-learn centers internally and exposes \`components_\` (= $V^\\top$), \`explained_variance_ratio_\`, and \`fit_transform\`; \`randomized_svd\` uses a Gaussian sketch plus subspace iteration and is the default for large $k\\ll\\min(m,n)$ with a flat spectrum.`,

    tensor_memory_analysis: `A full SVD stores $U\\in\\mathbb{R}^{m\\times m}$, $\\Sigma\\in\\mathbb{R}^{m\\times n}$, $V^\\top\\in\\mathbb{R}^{n\\times n}$: $m^2+mn+n^2$ floats. In fp32 for $m=n=10{,}000$ that is $3\\times10^8$ floats $\\approx1.2$ GB — plus the $400$ MB input. The **thin** SVD stores only $mk+nk+k\\approx2mk$ floats. For PCA on $n$ samples, $d$ features: if $d\\ll n$ use the covariance path $O(d^2)$ memory; if $n\\ll d$ use the gram matrix $XX^\\top\\in\\mathbb{R}^{n\\times n}$ or direct SVD of $\\tilde X$. Randomized SVD stores a sketch $Q\\in\\mathbb{R}^{m\\times(k+p)}$ and small $B$, i.e. $O((m+n)k)$, the difference between feasible and impossible at scale. The centered matrix $\\tilde X$ itself costs $O(nd)$; if $X$ is sparse, avoid dense centering to preserve sparsity.`,

    time_complexity: `Full SVD of $m\\times n$ ($m\\ge n$): bidiagonalization $O(mn^2)$ plus QR iterations $O(n^2)$ to $O(n^3)$ depending on variants; practical LAPACK is ~$O(mn^2)$. Thin SVD to rank $k$: $O(mnk)$ via randomized SVD with $q$ power iterations, $O(mnkq)$. Covariance PCA: forming $C$ costs $O(nd^2)$ and its eigendecomposition $O(d^3)$; direct SVD of $\\tilde X$ is $O(nd\\min(n,d))$ and more stable. Power iteration needs $O(\\mathrm{nnz}(A)\\cdot q)$ per component for sparse $A$. Choose by aspect ratio: $d\\ll n$ → covariance; $n\\ll d$ → SVD of $\\tilde X$ or gram matrix; huge and low-rank → randomized.`,

    space_complexity: `Full SVD $O(m^2+mn+n^2)$; thin SVD $O((m+n)k)$; randomized SVD $O((m+n)k)$ plus oversampling $p\\approx5\\text{–}10$. Covariance PCA $O(d^2)$ for $C$ plus $O(nd)$ for the centered data (or streaming accumulation of $C$ in $O(d^2)$ only). For a $10^4\\times10^4$ matrix, full factors need ~1.2 GB in fp32 versus ~80 MB for rank-100 thin factors. Workspace for Householder bidiagonalization is $O(mn)$ in practice; blocked algorithms trade extra memory for cache efficiency.`,

    experimental_demonstration: `Take a grayscale image as a matrix $A\\in\\mathbb{R}^{480\\times640}$, compute its SVD, and reconstruct with $k\\in\\{1,5,20,50,100\\}$. Report relative Frobenius error $\\lVert A-A_k\\rVert_F/\\lVert A\\rVert_F=\\sqrt{\\sum_{i>k}\\sigma_i^2/\\sum_i\\sigma_i^2}$ and compression ratio $k(m+n)/(mn)$. Typical natural images reach 90% energy by $k\\approx20$ and look recognizable at $k\\approx50$ with 10–20× compression. Second experiment: on synthetic $X=ZQ^\\top+\\text{noise}$ with known rank-$r$ structure, compare PCA variance explained against the generating signal; recovered subspace angle should shrink as $n$ grows like $O(1/\\sqrt n)$. Third: plot runtime of full vs. randomized SVD for $m=5000,n=2000,k=50$; randomized should be several times faster.`,

    benchmark_results: `On a $5000\\times2000$ dense matrix with numerical rank $\\approx100$, LAPACK full SVD takes on the order of tens of seconds; randomized SVD with $k=100$, $q=2$ typically runs several times faster with relative error within a few percent of optimal. Accuracy benchmarks should report $\\lVert A-A_k\\rVert_F/\\lVert A\\rVert_F$ or subspace angle, not just wall-clock. For PCA, scikit-learn's full solver matches NumPy exactly; ARPACK is faster for a single component but can fail on flat spectra. Caveat: when $\\sigma_k\\approx\\sigma_{k+1}$, randomized methods need more power iterations (or $q$ adaptive), and any rank-$k$ subspace is unstable — no method can produce a reliable basis.`,

    limitations: `- **Linearity**: PCA finds linear directions; nonlinear structure (manifolds) needs kernel PCA, ICA, or autoencoders.
- **Variance ≠ importance**: high-variance directions may be noise or nuisance; low-variance directions can be task-critical.
- **Sign/rotation ambiguity**: $u_i,v_i$ are determined only up to simultaneous sign flips; degenerate singular values allow arbitrary rotations inside the eigenspace.
- **No labeled supervision**: PCA ignores target labels; LDA or supervised metric learning may be better.
- **Scaling sensitivity**: changing feature units changes the covariance; standardize when appropriate.
- **Full SVD cost**: $O(mn^2)$ is prohibitive for very large matrices.
- **Interpretability**: principal components are dense combinations of features, often hard to name.`,

    failure_scenarios: `1. **Forgot to center**: with nonzero mean, PC1 aligns with the offset from origin and "explains" variance that is just location; you must subtract the mean before SVD or eigen-decomposition.
2. **$d\\gg n$**: the covariance $C\\in\\mathbb{R}^{d\\times d}$ is huge and rank-deficient; forming its eigenvectors is wasteful — use SVD of $\\tilde X\\in\\mathbb{R}^{n\\times d}$ or the $n\\times n$ gram matrix.
3. **Outliers**: a single extreme point can dominate the top eigenvector; use robust PCA (principal component pursuit) or trimming.
4. **Repeated singular values**: when $\\sigma_k=\\sigma_{k+1}$, the rank-$k$ subspace and individual vectors are non-unique — columns can rotate between runs; only the captured energy is stable.
5. **Ill-conditioned $A^\\top A$**: forming the normal equations squares the condition number, destroying small singular values; use direct SVD.
6. **Numerical rank threshold**: tiny singular values from floating-point noise should be truncated using a tolerance like $\\sigma_1\\cdot\\max(m,n)\\epsilon_{\\text{mach}}$.`,

    common_misconceptions: `- "PCA and SVD are different algorithms." PCA is SVD of centered data with a covariance interpretation; the factorization is the same.
- "The first principal component is the most informative for prediction." It maximizes variance, not label separation; supervised tasks may need other directions.
- "Components are original features." They are linear combinations; loadings $V$ tell you the mixture.
- "100% explained variance means good low-rank structure." With $d$ components you trivially explain 100%; what matters is the spectrum's decay.
- "Singular vectors are unique." Signs are arbitrary and degenerate subspaces allow rotations.
- "Truncating SVD always denoises." If signal and noise have similar singular-value magnitudes, truncation removes signal too.`,

    alternatives: `- **Randomized SVD**: Gaussian sketch + subspace iteration; $O(mnk)$ for large low-rank matrices.
- **Truncated SVD / Lanczos / ARPACK**: Krylov methods targeting a few extreme singular triplets.
- **CUR / Nyström**: select actual columns/rows for interpretability and sparsity.
- **NMF**: nonnegative factors for parts-based representations.
- **Kernel PCA**: nonlinear features via the kernel trick.
- **ICA / FA**: independent or generative latent factors with different assumptions.
- **Robust PCA**: sparse outliers plus low-rank decomposition via $\\ell_1$ nuclear-norm minimization.
- **Autoencoders**: nonlinear generalization learned by gradient descent.
- **t-SNE / UMAP**: visualization-focused nonlinear embeddings (not linear reconstructions).`,

    related_concepts: `\`Spectral theorem → eigendecomposition → Rayleigh quotient → singular value decomposition → Eckart–Young theorem → matrix norms → covariance matrix → PCA → whitening → randomized SVD → kernel PCA → latent-variable models → least squares.\``,

    research_applications: `- **Recommender systems**: low-rank collaborative filtering; the Netflix Prize popularized SVD-style latent factors.
- **NLP / IR**: latent semantic analysis (LSA) via term–document SVD; embeddings and compression.
- **Computer vision**: eigenfaces, image compression, structure-from-motion (factorization method).
- **Genomics**: population structure via PCA; correcting for stratification in GWAS.
- **Scientific computing**: model reduction (POD), proper orthogonal decomposition for PDEs.
- **Deep learning**: analyzing weight matrices, spectral initialization, compression via low-rank factorization.
- **Differential privacy**: private PCA via noise addition to covariance or output perturbation.`,

    important_papers: `- Pearson K. (1901), *On Lines and Planes of Closest Fit to Systems of Points in Space*, Philosophical Magazine 2(11):559–572 — original PCA.
- Hotelling H. (1933), *Analysis of a complex of statistical variables into principal components*, Journal of Educational Psychology — formal PCA.
- Eckart C., Young G. (1936), *The approximation of one matrix by another of lower rank*, Psychometrika 1:211–218 — optimal low-rank theorem.
- Mirsky L. (1960), *Symmetric gauge functions and unitarily invariant norms*, Quarterly Journal of Mathematics — EYM generalization.
- Golub G. H., Reinsch C. (1970), *Singular value decomposition and least squares solutions*, Numerische Mathematik 14:403–420 — stable algorithm.
- Halko N., Martinsson P.-G., Tropp J. A. (2011), *Finding structure with randomness: probabilistic algorithms for constructing approximate matrix decompositions*, SIAM Review 53(2):217–288.`,

    further_reading: `- Golub & Van Loan, *Matrix Computations* (4th ed., 2013), chapters 2, 5, 8 — the numerical reference.
- Trefethen & Bau, *Numerical Linear Algebra* (1997), lectures 4–6, 31 — SVD and low-rank.
- Jolliffe, *Principal Component Analysis* (2nd ed., 2002) — statistics and caveats.
- Stewart, *Decompositional Methods in Applied Linear Algebra* (1998).
- Halko et al. (2011), SIAM Review — randomized algorithms (free PDF).
- scikit-learn user guide, "Decomposing signals in components (matrix factorization problems)".`,

    practical_exercises: `1. Implement \`pca_from_svd\` from memory and verify the four-point example: $\\lambda\\approx(2.5172,0.0661)$ and $v_1\\approx(0.808,0.589)$.
2. Prove numerically that for $A=\\begin{pmatrix}3&1\\\\1&3\\end{pmatrix}$ the rank-1 truncation error equals $\\sigma_2=2$ in both Frobenius and spectral norms.
3. Generate $X=ZQ^\\top+\\epsilon$ with $Z\\in\\mathbb{R}^{100\\times3}$, $Q$ random orthonormal; recover the subspace and measure the principal angle to $Q$.
4. Compress an image at $k\\in\\{5,20,50,100\\}$; plot relative Frobenius error and compression ratio; find the "knee".
5. Reproduce the failure from skipping centering: show PC1 aligns with the mean on a shifted cloud.
6. Compare full and randomized SVD on a $3000\\times1000$ matrix: runtime and subspace angle.`,

    debugging_challenges: `- PCA component points at the cloud's mean. You forgot to subtract the row means before the SVD.
- Singular vectors flip sign between runs. Expected: signs are arbitrary; fix a convention (e.g. largest absolute loading positive) if needed for reproducibility.
- Tiny singular values not near zero in a rank-deficient matrix. Numerical noise; truncate with a tolerance $\\tau=\\sigma_1\\max(m,n)\\epsilon_{\\text{mach}}$.
- \`randomized_svd\` error much worse than theory. Increase \`n_iter\` / oversampling, or check whether $\\sigma_k\\approx\\sigma_{k+1}$ (flat spectrum).
- Explained variance sums to more than 100%. You divided by $n$ instead of $n-1$ inconsistently, or mixed up components from a different fit.
- SVD of a sparse matrix runs out of memory. Dense factorization; switch to truncated/randomized sparse methods.`,

    advanced_exercises: `1. Prove the spectral-norm case of Eckart–Young–Mirsky using the min–max theorem for $\\sigma_{k+1}$.
2. Derive the convergence rate $O((\\sigma_2/\\sigma_1)^{2t})$ of power iteration and implement block power iteration with QR re-orthogonalization.
3. Show that PCA whitening ($Z\\Lambda^{-1/2}$) decorrelates features and derive its effect on the condition number of a downstream least-squares problem.
4. Implement robust PCA via alternating minimization with nuclear-norm shrinkage; test on a low-rank matrix with 5% gross outliers.
5. Derive the influence function of the top eigenvector and show explicitly how a single outlier can dominate it.
6. Implement randomized SVD with adaptive subspace iteration (choose $q$ from a posterior error estimate).`,

    interview_questions: `- State the full SVD and explain the dimensions of $U,\\Sigma,V$ in both full and thin forms.
- Prove that the Eckart–Young truncation is optimal in Frobenius norm; why does it also work for any unitarily invariant norm?
- Derive the identity $\\lambda_j(C)=\\sigma_j^2/(n-1)$ for PCA and explain the $n-1$.
- Why is forming $A^\\top A$ before SVD numerically dangerous? Quantify with the condition number.
- What happens when $\\sigma_k=\\sigma_{k+1}$? Is the rank-$k$ approximation unique?
- When would you use randomized SVD, and how does its error depend on the spectral gap?
- PCA vs. LDA vs. ICA: state the objective each optimizes.`,

    research_questions: `- How can one choose $k$ with statistical guarantees when the spectrum decays slowly and noise is heteroscedastic?
- What are optimal sketching distributions for randomized SVD on structured (e.g. Toeplitz or graph) matrices?
- Can principal components be made stable under small perturbations by adding sparsity or smoothness constraints?
- How does private PCA trade off $\\epsilon,\\delta$ against the spectral gap in high dimensions?
- What is the right generalization of Eckart–Young for tensors (Tucker/CP rank), and which norms admit optimality?`,

    mastery_assessment: `To pass: (1) state and prove the SVD existence and Eckart–Young optimality without notes; (2) derive the PCA–SVD identity and explain centering; (3) implement both a scratch power-iteration SVD and a library PCA, reproducing the numerical example; (4) explain the failure modes (no centering, $d\\gg n$, outliers, repeated singular values) with examples; (5) answer the interview questions. Complete the linked assessment; a read is not mastery.\``,

    implementation_submission: `Push a repository with \`svd_pca.py\` (scratch power-iteration SVD and PCA from SVD), \`experiments.ipynb\` (the 2×2 example, the four-point PCA, image compression at five ranks, full vs. randomized timing), a \`README.md\` with the derivations and observed error vs. $\\sqrt{\\sum_{i>k}\\sigma_i^2}$, and tests asserting rank-1 error $=2$ on the example and $\\lambda_1\\approx2.5172$ on the four points. Submit the repository URL and the exact reproduction command.\``,

    completion_criteria: `All of: every section read; existence and Eckart–Young proofs reproduced on paper; scratch implementation passing tests; compression experiment with recorded errors and compression ratios; one failure case reproduced and explained; a one-page answer to a research question citing at least one paper. Only then mark the concept \`mastered\`.\`\``,
  },
};
