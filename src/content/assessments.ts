import type { Assessment, Difficulty, Question } from "@/lib/types";

/**
 * Mastery assessments. Each assessment has six questions spanning derivation,
 * proof, numerical calculation, conceptual reasoning, implementation and
 * higher-order experimental / critical / proposal items. Solutions are
 * revealed after an attempt and are written in Markdown with KaTeX math.
 */

type Spec = {
  t: Question["type"];
  d: Difficulty;
  p: string;
  s: string;
  r: string[];
  pts: number;
};

function assessment(conceptId: string, specs: Spec[]): Assessment {
  return {
    conceptId,
    passingScore: 75,
    questions: specs.map((sp, i) => ({
      id: `${conceptId}-q${String(i + 1).padStart(2, "0")}`,
      type: sp.t,
      difficulty: sp.d,
      conceptId,
      prompt: sp.p,
      solution: sp.s,
      rubric: sp.r,
      points: sp.pts,
    })),
  };
}

export const assessments: Assessment[] = [
  assessment("gradient-descent", [
    {
      t: "derivation",
      d: "foundational",
      pts: 10,
      p: "Starting from the first-order Taylor model of a differentiable function f at theta, derive the gradient descent update. Explain why the negative gradient is the steepest descent direction in the Euclidean norm and where the step size eta enters.",
      s: `## Setup

For a small displacement s, Taylor expansion gives

$$
f(\\theta+s)=f(\\theta)+\\nabla f(\\theta)^\\top s+O(\\lVert s\\rVert^2).
$$

## Steepest direction

Among displacements with $\\lVert s\\rVert=\\delta$, minimize the linear term $\\nabla f(\\theta)^\\top s$. By Cauchy-Schwarz,

$$
\\nabla f(\\theta)^\\top s \\ge -\\lVert\\nabla f(\\theta)\\rVert\\,\\lVert s\\rVert,
$$

with equality at $s=-\\delta\\,\\nabla f/\\lVert\\nabla f\\rVert$. So the Euclidean-steepest descent direction is the negative gradient.

## Update

Absorbing $\\delta/\\lVert\\nabla f\\rVert$ into a scalar step size gives

$$
\\boxed{\\theta_{t+1}=\\theta_t-\\eta\\,\\nabla f(\\theta_t)}.
$$

The Taylor model justifies the direction; the quadratic remainder limits $\\eta$.`,
      r: ["States the first-order Taylor model", "Uses Cauchy-Schwarz to identify the steepest direction", "Derives the update and explains the role of eta"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Let f(x,y) = 0.5 x^2 + 5 y^2 and start at (10, 10). With eta = 0.05, compute the first three iterates, the objective at each, and the largest learning rate that guarantees monotone decrease. Show the arithmetic.",
      s: `## Gradient and smoothness

$\\nabla f=(x,10y)$ and the Hessian is diag(1,10), so $L=10$ and stability requires $\\eta<2/L=0.2$. Monotone decrease is guaranteed for $\\eta\\le 1/L=0.1$.

## Iterations

- t=0: $\\theta_0=(10,10)$, $f_0=50+500=550$, $g=(10,100)$.
- t=1: $\\theta_1=(10-0.5,\\,10-5)=(9.5,5)$, $f_1=45.125+125=170.125$, $g=(9.5,50)$.
- t=2: $\\theta_2=(9.025,2.5)$, $f_2=40.725+31.25=71.975$, $g=(9.025,25)$.
- t=3: $\\theta_3=(8.57375,1.25)$, $f_3=36.755+7.8125=44.567$.

## Interpretation

The y coordinate contracts by $1-10\\eta=0.5$ each step while x contracts by $1-\\eta=0.95$. At $\\eta=0.21$ the y multiplier is $1-2.1=-1.1$ and the iterate diverges.`,
      r: ["Correct gradient and L = 10", "Three iterates and objective values correct", "Identifies 0.2 stability and 0.1 monotone threshold"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove the descent lemma for an L-smooth function and use it to show that constant step size eta <= 1/L yields min_{t<T} ||grad f(theta_t)|| <= sqrt(2 L (f(theta_0) - f*)/T).",
      s: `## Descent lemma

Let $g(t)=f(x+t(y-x))$. Then $g'(t)=\\nabla f(x+t(y-x))^\\top(y-x)$ and, by L-smoothness,

$$
|g'(t)-g'(0)|\\le L t\\lVert y-x\\rVert^2.
$$

Integrating from 0 to 1 gives

$$
f(y)\\le f(x)+\\nabla f(x)^\\top(y-x)+\\tfrac L2\\lVert y-x\\rVert^2.
$$

## Descent inequality

Put $y=\\theta_t-\\eta g_t$:

$$
f(\\theta_{t+1})\\le f(\\theta_t)-\\eta\\lVert g_t\\rVert^2+\\tfrac{L\\eta^2}{2}\\lVert g_t\\rVert^2
=f(\\theta_t)-\\eta(1-\\tfrac{L\\eta}{2})\\lVert g_t\\rVert^2.
$$

For $0<\\eta\\le 1/L$ the coefficient is at least $\\eta/2$, so $\\lVert g_t\\rVert^2\\le \\frac{2}{\\eta}(f(\\theta_t)-f(\\theta_{t+1}))$.

## Telescope

Summing over $t=0,\\dots,T-1$ and using $f(\\theta_T)\\ge f^{\\star}$,

$$
\\sum_{t=0}^{T-1}\\lVert g_t\\rVert^2\\le \\frac{2\\bigl(f(\\theta_0)-f(\\theta_T)\\bigr)}{\\eta}\\le \\frac{2\\bigl(f(\\theta_0)-f^{\\star}\\bigr)}{\\eta}\\le 2L\\bigl(f(\\theta_0)-f^{\\star}\\bigr).
$$

Dividing by $T$ bounds the average, hence the minimum, by the square root of the right-hand side.`,
      r: ["Proves the descent lemma correctly", "Derives the per-step decrease inequality", "Telescopes and obtains the O(1/sqrt T) stationarity bound"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "A student says: 'Gradient descent slowly converges because the gradient points only approximately toward the minimum, so we need more epochs.' Identify the error, explain conditioning with a quadratic example, and distinguish gradient descent from backpropagation and from stochastic gradient descent.",
      s: `## The error

The negative gradient is exactly the steepest *local* descent direction; slow convergence is not an approximation error in direction. It is caused by curvature anisotropy and by step-size constraints.

## Conditioning

For $f=\\tfrac12\\theta^\\top A\\theta$ with eigenvalues $\\lambda_{\\max}$ and $\\lambda_{\\min}$, stability requires $\\eta<2/\\lambda_{\\max}$ while the slowest coordinate contracts at $1-\\eta\\lambda_{\\min}$. The contraction factor is governed by the condition number $\\kappa=\\lambda_{\\max}/\\lambda_{\\min}$. With A = diag(1,10), the steep direction forces $\\eta\\le 0.2$ and the flat direction moves only 2 percent per step.

## Three distinct ideas

- Backpropagation computes the gradient by reverse-mode automatic differentiation; it does not update parameters.
- Gradient descent uses the full gradient to update parameters.
- SGD uses an unbiased minibatch estimate with variance about $1/b$; its noise is often beneficial for escaping sharp minima, but it prevents exact convergence with a constant step size.`,
      r: ["Corrects the misconception about direction", "Explains conditioning with eigenvalues and a worked quadratic", "Distinguishes backprop, GD and SGD"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Write a Python function gradient_descent(f, grad, theta0, lr, n_steps) from scratch. Extend it with Armijo backtracking: shrink the step by half until f(theta - eta g) <= f(theta) - c1 eta ||g||^2 with c1 = 1e-4. State what test would verify it.",
      s: `## Reference implementation

\`\`\`python
import numpy as np

def gradient_descent(f, grad, theta0, lr=0.1, n_steps=200, c1=1e-4, backtrack=False):
    theta = np.array(theta0, dtype=float).copy()
    history = [f(theta)]
    for _ in range(n_steps):
        g = grad(theta)
        if np.linalg.norm(g) < 1e-12:
            break
        step = lr
        if backtrack:
            while f(theta - step * g) > f(theta) - c1 * step * np.dot(g, g):
                step *= 0.5
                if step < 1e-16:
                    break
        theta = theta - step * g
        history.append(f(theta))
    return theta, np.array(history)
\`\`\`

## Verification

On $f(x,y)=0.5x^2+5y^2$ from (10,10), assert the final norm is below 1e-3 for lr=0.05; assert the history is nonincreasing when backtracking is enabled; assert divergence for lr=0.21 with backtracking disabled. A gradient check against central differences validates grad itself.`,
      r: ["Function implements the update correctly", "Armijo condition evaluated with correct sign and factor", "Verification tests include monotone decrease and divergence"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A training run shows loss decreasing for 200 steps, then rising sharply and producing NaN. List five distinct causes ordered by likelihood, and for each give a diagnostic measurement that would confirm or rule it out.",
      s: `## Likely causes and diagnostics

1. **Step size above 2/L.** Log the largest eigenvalue estimate or the ratio $\\lVert\\theta_{t+1}-\\theta_t\\rVert/\\lVert g_t\\rVert$; if it exceeds $2/L$ the step is unstable. Test by halving eta.
2. **Numerical overflow.** Check np.isfinite on logits and loss; inspect max |logit|. Use log-sum-exp.
3. **Forgotten zero_grad in PyTorch.** Log gradient norm before and after opt.zero_grad(); stale accumulation produces growing norms.
4. **Learning-rate schedule bug.** Print eta each step; a scheduler that increases eta after warmup explains a sudden jump.
5. **Data or dtype mismatch.** Check for inf in the minibatch and confirm parameters and data share a device and dtype; fp16 without loss scaling underflows or overflows.

## Procedure

Reproduce with a fixed seed, log loss, gradient norm, eta and parameter norm every step, then bisect in step count and toggle one hypothesis at a time.`,
      r: ["Lists at least four plausible causes", "Each cause has a concrete diagnostic", "Proposes a systematic bisection procedure"],
    },
  ]),
  assessment("svd-pca", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive PCA from the Rayleigh quotient. Show that for centered data X, the first principal component maximizes explained variance and is the top right singular vector of X = U Sigma V^T, with explained variance ratio Sigma_ii^2 / sum_j Sigma_jj^2.",
      s: `## Variance as a Rayleigh quotient

For centered data (columns have zero mean) the variance along unit direction v is

$$
\\frac1n\\lVert Xv\\rVert^2=\\frac1n v^\\top X^\\top X v.
$$

Maximizing over $\\lVert v\\rVert=1$ is the Rayleigh quotient problem whose solution is the eigenvector of $X^\\top X$ with largest eigenvalue.

## Connection to SVD

If $X=U\\Sigma V^\\top$ then $X^\\top X=V\\Sigma^2V^\\top$, so the principal directions are columns of V and the eigenvalues are $\\Sigma_{ii}^2$. The total variance is $\\mathrm{tr}(X^\\top X)/n=\\sum_i \\Sigma_{ii}^2/n$, giving the explained variance ratio

$$
\\frac{\\Sigma_{ii}^2}{\\sum_j \\Sigma_{jj}^2}.
$$`,
      r: ["Formulates variance as a Rayleigh quotient", "Identifies V as the eigenvector basis", "Derives the explained variance ratio"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "State and prove the Eckart-Young theorem for the Frobenius norm: the rank-k truncated SVD is the best rank-k approximation in Frobenius norm.",
      s: `## Statement

Let $X=U\\Sigma V^\\top$ with $\\sigma_1\\ge\\dots\\ge\\sigma_r$. Then

$$
X_k=\\sum_{i=1}^k \\sigma_i u_i v_i^\\top
$$

minimizes $\\lVert X-Y\\rVert_F$ over all matrices Y with rank at most k, and the minimum equals $\\Big(\\sum_{i>k}\\sigma_i^2\\Big)^{1/2}$.

## Proof

Unitarily invariant norms obey $\\lVert U^\\top(A-B)V\\rVert=\\lVert A-B\\rVert$. Set $A=U^\\top X V=\\Sigma$ and $B=U^\\top Y V$, with rank(B) at most k. Then

$$
\\lVert \\Sigma-B\\rVert_F^2=\\sum_i (\\sigma_i-B_{ii})^2+\\sum_{i\\ne j}B_{ij}^2\\ge \\sum_{i=1}^r \\min(\\sigma_i^2, \\text{contribution}^2).
$$

Because B has rank k, at most k diagonal entries can match the corresponding singular values; the remaining diagonal contributions are at least $\\sigma_i^2$ for $i>k$. Hence the error is at least $\\sum_{i>k}\\sigma_i^2$, achieved by $B=\\Sigma_k$, which has rank k. Transforming back gives the result.`,
      r: ["States the theorem with the correct error value", "Uses unitary invariance correctly", "Justifies the rank constraint on diagonal entries"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "For X = [[3,0],[0,1]], compute the SVD by hand, form the best rank-1 approximation, and report the Frobenius approximation error and explained variance ratio.",
      s: `## SVD

$X$ is diagonal with singular values 3 and 1, so $U=V=I$ and $\\Sigma=\\mathrm{diag}(3,1)$.

## Rank-1 approximation

$X_1=3 e_1 e_1^\\top=\\begin{pmatrix}3&0\\\\0&0\\end{pmatrix}$.

## Error and variance

$\\lVert X-X_1\\rVert_F=1$. The squared singular values are 9 and 1, so the first component explains $9/10=0.9$ of the variance.`,
      r: ["Correct singular values and vectors", "Rank-1 approximation correct", "Error and explained variance correct"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain why centering is required for PCA, what would happen if you applied SVD directly to uncentered data, and how randomized SVD changes the computation. When would you choose whitening over plain PCA?",
      s: `## Centering

PCA maximizes variance about the mean. If columns are not centered, the first component of an uncentered SVD typically points toward the mean vector rather than the direction of maximum variation. Algebraically, $X^\\top X$ then contains a rank-one mean term that dominates when the mean is large relative to the spread.

## Randomized SVD

Draw a Gaussian sketch $\\Omega$, form $Y=X\\Omega$, orthonormalize $Q=\\mathrm{qr}(Y)$, project $B=Q^\\top X$ and take the SVD of B. With oversampling p and a few power iterations the spectral error is close to optimal at a fraction of the cost when the spectrum decays.

## Whitening

Whitening rescales principal coordinates by $1/\\sqrt{\\lambda_i}$ so the covariance becomes identity. Use it when downstream methods assume isotropic features, for example some kernels or whitening-based ICA preprocessing. Avoid it when small-variance directions carry signal, since whitening amplifies noise there.`,
      r: ["Explains the mean-vector issue", "Describes sketch, QR, projection steps", "Gives a valid whitening tradeoff"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement randomized SVD from scratch in NumPy with oversampling and two power iterations. Compare the top-10 singular values of a 2000 x 500 matrix against numpy.linalg.svd and report relative error.",
      s: `## Implementation
With a Gaussian sketch $Y=A\Omega$, the projected matrix $B=Q^\top A$ preserves the top singular values when $Q$ spans the range of $A$.

\`\`\`python
import numpy as np

def randomized_svd(A, k=10, p=10, q=2, seed=0):
    rng = np.random.default_rng(seed)
    n = A.shape[1]
    Omega = rng.standard_normal((n, k + p))
    Y = A @ Omega
    for _ in range(q):
        Y = A @ (A.T @ Y)
    Q, _ = np.linalg.qr(Y)
    B = Q.T @ A
    Ub, s, Vt = np.linalg.svd(B, full_matrices=False)
    return Ub @ Q, s, Vt

A = np.random.default_rng(1).standard_normal((2000, 500))
s_true = np.linalg.svd(A, compute_uv=False)[:10]
s_rand = randomized_svd(A)[1]
print(np.linalg.norm(s_true - s_rand) / np.linalg.norm(s_true))
\`\`\`

## Expected result

With k+p=20 and q=2 on a matrix with a decaying spectrum, relative error is typically below 1 percent while avoiding a full 500 x 500 eigendecomposition.`,
      r: ["Implements sketch and QR correctly", "Includes power iterations", "Measures relative error against the exact SVD"],
    },
    {
      t: "experimental",
      d: "advanced",
      pts: 20,
      p: "Design an experiment to decide how many PCA components to keep for MNIST classification. Specify the protocol, the metrics, how to avoid validation leakage, and what result would falsify the claim that 50 components are sufficient.",
      s: `## Protocol
Cumulative explained variance is $\sum_{i\le k}\sigma_i^2/\sum_j\sigma_j^2$; the elbow is where its marginal gain drops below a preset threshold.

Center and scale using training statistics only. Fit PCA on the training split for component counts 5, 10, 20, 50, 100, 200, 500. Fit an identical linear classifier on each representation and evaluate on a fixed held-out test split. Repeat over five seeds.

## Metrics

Report test accuracy, cumulative explained variance, and a paired bootstrap interval on the accuracy difference between consecutive component counts.

## Leakage control

Do not fit PCA on train plus test. Do not tune the component count on the test set; use a validation split for selection and touch test once.

## Falsification

If the accuracy at 50 components is more than one bootstrap standard error below the accuracy at 200 components, or if the paired difference confidence interval excludes zero, the claim that 50 components are sufficient is falsified. Also falsify if the required count changes materially across seeds.`,
      r: ["Specifies leak-free preprocessing", "Uses appropriate metrics and uncertainty", "States a concrete falsification criterion"],
    },
  ]),
  assessment("bayes-theorem", [
    {
      t: "derivation",
      d: "foundational",
      pts: 10,
      p: "State Bayes' theorem and derive the log-posterior used in probabilistic machine learning. Explain the role of the evidence term and why it can be ignored during maximization over parameters.",
      s: `## Theorem

From the product rule $p(\\theta,y)=p(y|\\theta)p(\\theta)=p(\\theta|y)p(y)$,

$$
\\boxed{p(\\theta|y)=\\frac{p(y|\\theta)p(\\theta)}{p(y)}},
\\qquad p(y)=\\int p(y|\\theta)p(\\theta)\\,d\\theta.
$$

## Log form

$$
\\log p(\\theta|y)=\\log p(y|\\theta)+\\log p(\\theta)-\\log p(y).
$$

The last term does not depend on $\\theta$, so maximizing the log posterior over parameters is equivalent to maximizing log likelihood plus log prior. In a Bayesian model comparison, however, the evidence is essential: it is the marginal likelihood and implements Occam's razor by penalizing overly flexible priors.`,
      r: ["States Bayes theorem correctly", "Derives the log posterior", "Explains when evidence can and cannot be dropped"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "A disease has prevalence 1%. A test has sensitivity 99% and false-positive rate 5%. Compute the probability that a person who tests positive actually has the disease, showing the denominator calculation.",
      s: `## Quantities

$P(D)=0.01$, $P(+|D)=0.99$, $P(+|\\neg D)=0.05$, so $P(\\neg D)=0.99$.

## Bayes

$$
P(D|+)=\\frac{P(+|D)P(D)}{P(+|D)P(D)+P(+|\\neg D)P(\\neg D)}.
$$

The numerator is $0.99\\times0.01=0.0099$. The denominator is $0.0099+0.05\\times0.99=0.0099+0.0495=0.0594$.

$$
P(D|+)=\\frac{0.0099}{0.0594}\\approx 0.1667.
$$

Only about 16.7 percent of positive tests are true positives, because the large healthy population dominates the false positives.`,
      r: ["Correct numerator and denominator", "Correct result near 0.167", "Explains the base-rate effect"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Define prior, likelihood, evidence and posterior. Explain what a conjugate prior is, give two examples, and describe how an informative prior can dominate when data are scarce.",
      s: `## Definitions

The prior $p(\\theta)$ encodes beliefs before data. The likelihood $p(y|\\theta)$ is the probability of the observed data under parameters. The evidence $p(y)$ normalizes the posterior. The posterior $p(\\theta|y)$ is the updated belief.

## Conjugacy

A prior is conjugate to a likelihood when the posterior lies in the same family. Examples: Beta prior with Binomial likelihood gives a Beta posterior; Normal prior with Normal likelihood and known variance gives a Normal posterior; Gamma prior with Poisson likelihood gives a Gamma posterior.

## Informative priors

With n observations the likelihood contributes O(n) log-likelihood units while the prior contributes a fixed amount. For small n, a tight prior with variance comparable to the likelihood curvature shifts the posterior substantially. As n grows the likelihood dominates under regular conditions, a fact formalized by Bernstein-von Mises.`,
      r: ["All four terms defined correctly", "Two valid conjugate examples", "Explains the small-data dominance of priors"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove that a Beta(alpha, beta) prior is conjugate to a Binomial(n, p) likelihood and derive the posterior parameters.",
      s: `## Setup

$p(p)\\propto p^{\\alpha-1}(1-p)^{\\beta-1}$ and the likelihood for k successes in n trials is $L(p)\\propto p^k(1-p)^{n-k}$.

## Multiplication

$$
p(p|k)\\propto p^{k+\\alpha-1}(1-p)^{n-k+\\beta-1},
$$

which is exactly the Beta$(\\alpha+k,\\ \\beta+n-k)$ density.

## Normalization

The normalizing constant is $B(\\alpha+k,\\beta+n-k)$, so

$$
p(p|k)=\\frac{p^{\\alpha+k-1}(1-p)^{\\beta+n-k-1}}{B(\\alpha+k,\\beta+n-k)}.
$$

The posterior mean $(\\alpha+k)/(\\alpha+\\beta+n)$ is a weighted average of the prior mean and the sample proportion.`,
      r: ["Writes both densities correctly", "Multiplies and identifies the posterior family", "Derives updated parameters and mean"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A naive Bayes text classifier returns log(0) and NaN on documents containing a word never seen in a class. Diagnose the cause and give two mathematically justified fixes, including the effect of the smoothing parameter.",
      s: `## Cause

The naive Bayes score contains $\\log p(w|c)$. For an unseen word the maximum-likelihood estimate $N_{wc}/N_c$ is zero, so its log is $-\\infty$ and the sum becomes NaN or dominates the posterior.

## Fix 1: Add-alpha smoothing

$$
p(w|c)=\\frac{N_{wc}+\\alpha}{N_c+\\alpha V},
$$

where V is the vocabulary size. With $\\alpha=1$ this is Laplace smoothing. Larger alpha pulls estimates toward the uniform distribution and reduces overfitting but increases bias.

## Fix 2: Unknown-word bucket

Reserve a token for out-of-vocabulary words and assign it a small probability estimated from held-out data or a background corpus.

## Implementation note

Work in log space throughout and normalize log posterior scores with log-sum-exp to avoid underflow.`,
      r: ["Identifies the zero-probability cause", "Gives a valid smoothing formula", "Explains the bias-variance effect of alpha"],
    },
    {
      t: "research_proposal",
      d: "research",
      pts: 20,
      p: "Propose a study of prior sensitivity in Bayesian fine-tuning of small language models. Specify the research question, experimental factors, metrics, and what result would change practice.",
      s: `## Question

How much do posterior predictive predictions and uncertainty depend on the width of the weight prior when only a few thousand labelled examples are available?

## Design

Fine-tune a small pretrained model on three low-resource tasks with priors of scale $\\sigma\\in\\{10^{-5},10^{-4},10^{-3},10^{-2}\\}$ placed on the adapter weights. Use Laplace approximation or a short MCMC chain on the adapter. Cross prior width with dataset size 100, 1000 and 5000 examples and five seeds.

## Metrics

Test accuracy and log loss, expected calibration error, posterior predictive entropy, and the KL between posterior predictive distributions across prior settings.

## Decision rule

If predictions are stable across a tenfold prior range while calibration degrades, practitioners should tune priors on calibration data rather than accuracy. If accuracy itself shifts by more than two standard errors, prior selection must be reported as a hyperparameter.`,
      r: ["Clear research question", "Factors, metrics and seeds specified", "Concrete decision rule tied to practice"],
    },
  ]),
  assessment("kl-divergence", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive KL(p||q) as the expected log-ratio and show that it equals cross-entropy minus entropy. State what KL measures in coding theory.",
      s: `## Definition

$$
D_{\\mathrm{KL}}(p\\|q)=\\sum_x p(x)\\log\\frac{p(x)}{q(x)}=\\mathbb{E}_p[\\log p(X)-\\log q(X)].
$$

## Decomposition

$$
D_{\\mathrm{KL}}(p\\|q)=\\underbrace{-\\sum_x p(x)\\log q(x)}_{\\mathrm{cross\\ entropy}\\,H(p,q)}+\\underbrace{\\sum_x p(x)\\log p(x)}_{=-H(p)} = H(p,q)-H(p).
$$

## Coding interpretation

With an optimal code for p the expected length is $H(p)$; using a code optimized for q instead costs $H(p,q)$. The difference $D_{\\mathrm{KL}}(p\\|q)$ is the expected extra number of nats (or bits with log base 2) per symbol.`,
      r: ["Correct definition as expected log ratio", "Correct cross-entropy minus entropy identity", "Coding interpretation stated"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove Gibbs' inequality: D_KL(p||q) >= 0 with equality if and only if p = q. Use Jensen's inequality and state the required conditions on support.",
      s: `## Proof

Let $S=\\{x:p(x)>0\\}$. Assume $q(x)>0$ for all $x\\in S$, otherwise the divergence is infinite. Then

$$
D_{\\mathrm{KL}}(p\\|q)=-\\sum_{x\\in S}p(x)\\log\\frac{q(x)}{p(x)}.
$$

The function $-\\log$ is strictly convex. Applying Jensen with weights $p(x)$ to the random variable $q(X)/p(X)$ gives

$$
-\\sum_x p(x)\\log\\frac{q(x)}{p(x)}\\ge -\\log\\sum_x p(x)\\frac{q(x)}{p(x)}=-\\log\\sum_x q(x).
$$

Strictly, apply Jensen to $\\log$: $\\mathbb{E}_p[\\log(q/p)]\\le \\log \\mathbb{E}_p[q/p]=\\log\\sum_{x\\in S}q(x)\\le \\log 1=0$. Hence the negative of the left side is nonnegative.

## Equality

Jensen is tight only when $q(X)/p(X)$ is almost surely constant under p. Since the sum over S of q is at most 1 and the constant must make it equal 1, we get $q=p$ on S, and no q mass outside S is allowed. Thus equality holds iff p = q.`,
      r: ["Correct use of Jensen", "Handles support conditions", "Equality condition correct"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Compute D_KL(Bernoulli(0.5) || Bernoulli(0.2)) in nats and in bits, and compute the reverse D_KL(Bernoulli(0.2) || Bernoulli(0.5)). Explain why they differ.",
      s: `## Forward

$$
D(p\\|q)=0.5\\log\\frac{0.5}{0.2}+0.5\\log\\frac{0.5}{0.8}
=0.5(0.9163)+0.5(-0.4700)=0.2231\\ \\text{nats}.
$$

In bits divide by $\\log 2$: $0.2231/0.6931\\approx 0.322$ bits.

## Reverse

$$
D(q\\|p)=0.2\\log\\frac{0.2}{0.5}+0.8\\log\\frac{0.8}{0.5}
=0.2(-0.9163)+0.8(0.4700)=0.1936\\ \\text{nats}.
$$

## Why they differ

KL is an expectation under the first distribution, so swapping arguments changes both the weights and the log ratios. It is a directed divergence, not a metric: it is asymmetric and does not satisfy the triangle inequality.`,
      r: ["Forward value correct near 0.223 nats", "Reverse value correct near 0.194 nats", "Explains asymmetry"],
    },
    {
      t: "conceptual",
      d: "advanced",
      pts: 20,
      p: "Compare forward KL D_KL(p_data || p_model) with reverse KL D_KL(p_model || p_data) as training objectives. Explain mode-seeking versus mass-covering behavior and where each is appropriate.",
      s: `## Forward KL

Minimizing $D_{\\mathrm{KL}}(p_{\\mathrm{data}}\\|p_\\theta)$ is equivalent to maximum likelihood. The expectation is under the data, so wherever the data has mass the model must assign positive probability; otherwise the penalty is infinite. This is **mass covering**: the model spreads probability to cover all data modes, sometimes placing mass in low-density gaps.

## Reverse KL

Minimizing $D_{\\mathrm{KL}}(p_\\theta\\|p_{\\mathrm{data}})$ takes the expectation under the model. The model can avoid regions where the data is dense but hard to model, concentrating on a single mode. This is **mode seeking** and often yields sharper samples.

## When to use each

Use maximum likelihood or forward KL when calibrated density estimates and support coverage matter, for example language modelling. Use reverse KL or related divergences when sample quality matters more than likelihood, as in some distillation and GAN-style settings. In variational inference, the ELBO minimizes reverse KL, which is why approximate posteriors can understate uncertainty.`,
      r: ["Correctly identifies MLE with forward KL", "Explains mass covering vs mode seeking", "Gives appropriate use cases"],
    },
    {
      t: "paper_criticism",
      d: "research",
      pts: 20,
      p: "A paper claims that replacing forward KL with reverse KL in knowledge distillation 'provably improves sample quality by reducing mode collapse.' Critique this claim: identify what is true, what is underspecified, and what evidence would be needed.",
      s: `## What is defensible
The objective difference is $\Delta=D_{\mathrm{KL}}(p_\theta\|p_{\mathrm{data}})-D_{\mathrm{KL}}(p_{\mathrm{data}}\|p_\theta)$, whose sign alone does not order sample quality.

Reverse KL is mode-seeking, so a student trained with it can concentrate on dominant modes of the teacher. This can produce sharper samples under some distributions.

## What is overspecified

The word 'provably' is not justified without a theorem relating the chosen divergence to a sample-quality metric. KL divergence does not order models by FID, precision or human preference. The claim also ignores that reverse KL can drop minor modes entirely, which is the opposite of avoiding mode collapse in a diversity sense. The result depends on the teacher, student capacity, data distribution and evaluation metric.

## Evidence needed

A controlled study with identical architectures and compute, reporting both density (held-out log likelihood) and sample quality (FID, precision, recall), across several datasets and seeds, with confidence intervals. A theorem, if claimed, must state assumptions such as a mixture model with separated components and define the quality criterion precisely.`,
      r: ["Identifies the true part of the claim", "Points out missing assumptions and metric ambiguity", "Specifies needed experiments"],
    },
    {
      t: "research_proposal",
      d: "research",
      pts: 20,
      p: "Propose a method to reduce bias in KL divergence estimates between high-dimensional distributions using minibatches. Include the estimator, a bias diagnostic, and an experimental design.",
      s: `## Estimator

Use a k-nearest-neighbour entropy estimator for the cross-entropy term: estimate $H(p,q)$ with kNN distances from samples of p to samples of q, and estimate $H(p)$ with within-p kNN distances. The difference estimates KL. Apply the digamma correction $\\psi(k)$ and a dimension-dependent bias term.

## Bias diagnostic

Compute the estimator on pairs where the true KL is known analytically, such as Gaussians with matched covariance and varying mean. Plot estimated versus true KL against dimension d and sample size n; a correct estimator should approach the identity as n/d grows.

## Experiment

Use d in {2, 10, 50, 200}, n in {1e3, 1e4, 1e5}, three k values and 100 replicates. Compare with a discriminator-based estimator trained with a held-out split. Report bias, variance and runtime.`,
      r: ["Specifies a concrete estimator", "Includes a known-truth diagnostic", "Design covers dimension and sample size"],
    },
  ]),
  assessment("taylor-expansion", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Write the second-order multivariable Taylor expansion of f: R^d -> R around x, including the remainder in Lagrange form. Specialize it to a quadratic objective and explain what the quadratic model is used for in optimization.",
      s: `## Expansion

$$
f(x+s)=f(x)+\\nabla f(x)^\\top s+\\tfrac12 s^\\top \\nabla^2 f(x+\\xi s)s,
\\qquad \\xi\\in[0,1].
$$

Truncating with the Hessian at x gives the local quadratic model

$$
m(s)=f(x)+g^\\top s+\\tfrac12 s^\\top H s.
$$

## Quadratics

If $f(w)=\\tfrac12 w^\\top A w-b^\\top w$ then H = A everywhere and the remainder vanishes, so the model is exact.

## Use in optimization

Newton's method minimizes m(s) by solving $Hs=-g$. Gradient descent uses only the linear term. Trust-region methods minimize m(s) subject to $\\lVert s\\rVert\\le\\Delta$, which protects against an inaccurate model far from x.`,
      r: ["Correct expansion with remainder", "Quadratic special case exact", "Explains Newton and trust-region use"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Approximate sin(0.1) using the third-order Taylor polynomial about 0. Give the numerical value and a rigorous upper bound on the truncation error.",
      s: `## Polynomial

$\\sin x=x-x^3/3!+O(x^5)$, so

$$
\\sin(0.1)\\approx 0.1-\\frac{0.001}{6}=0.1-0.0001666667=0.0998333333.
$$

## Error bound

The Lagrange remainder for the cubic polynomial uses the fifth derivative: $R=\\frac{\\sin^{(5)}(\\xi)}{5!}x^5$ with $|\\sin^{(5)}|\\le 1$. Hence

$$
|R|\\le \\frac{(0.1)^5}{120}=\\frac{1e-5}{120}\\approx 8.33\\times10^{-8}.
$$

The true value is about 0.0998334166, consistent with the bound.`,
      r: ["Correct polynomial and numerical value", "Uses the fifth-order remainder", "Correct numerical error bound"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove the Lagrange form of the remainder for the first-order Taylor expansion using Cauchy's mean value theorem.",
      s: `## Setup

Assume f is twice differentiable on an interval containing x and x+h. Define

$$
F(t)=f(x+t)-f(x)-t f'(x),\\qquad G(t)=t^2.
$$

Then $F(0)=G(0)=0$ and $F'(t)=f'(x+t)-f'(x)$, $G'(t)=2t$.

## Cauchy MVT

There exists $\\theta\\in(0,1)$ such that

$$
\\frac{F(h)}{G(h)}=\\frac{F'(\\theta h)}{G'(\\theta h)}
=\\frac{f'(x+\\theta h)-f'(x)}{2\\theta h}.
$$

By the ordinary mean value theorem applied to f' on $[x,x+\\theta h]$, the numerator equals $\\theta h f''(x+\\xi)$ for some $\\xi\\in(x,x+\\theta h)$.

## Result

Therefore $F(h)/h^2=\\frac12 f''(x+\\xi)$, i.e.

$$
f(x+h)=f(x)+h f'(x)+\\tfrac12 h^2 f''(x+\\xi),
$$

which is the Lagrange remainder for n=1.`,
      r: ["Correct auxiliary functions", "Correct application of Cauchy MVT", "Concludes with the Lagrange form"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain how Taylor models justify gradient descent and Newton's method, and give two concrete situations where a low-order Taylor model fails to predict the actual change in the objective.",
      s: `## Justification

Gradient descent minimizes the linear Taylor model within an $\\ell_2$ trust region, giving the negative gradient direction. Newton's method minimizes the full quadratic model and solves $Hs=-g$. Both are local: their validity rests on the remainder being small.

## Failure 1: Large steps on a curved function

For $f(x)=\\tfrac12 x^2$ at x=1 the linear model predicts $f(1+s)\\approx 0.5+s$, but at s=-2 the prediction is -1.5 while the true value is 0.5. The quadratic remainder is not small.

## Failure 2: Indefinite Hessian at a saddle

For $f(x,y)=x^2-y^2$ at the origin the gradient is zero and the linear model predicts no change, while moving along y decreases f without bound locally. A second-order model is required for correct behavior, and even it is unbounded below.

## Practical consequence

Use backtracking or trust regions, monitor the ratio of predicted to actual decrease, and shrink the step when the ratio is poor.`,
      r: ["Links Taylor models to GD and Newton", "Two concrete failure examples", "Practical remedy stated"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A second-order optimizer takes a Newton step and the loss increases sharply. Give four explanations grounded in Taylor-model validity and a diagnostic for each.",
      s: `## Diagnostics

1. **Indefinite Hessian.** Check eigenvalues of H; if any are negative, the quadratic model is unbounded below. Use a damped or modified Hessian $H+\\epsilon I$.
2. **Step outside the Taylor regime.** Measure the ratio $\\rho=(f(x)-f(x+p))/(m(0)-m(p))$. If $\\rho\\ll 1$, the model is inaccurate and a line search or trust radius is needed.
3. **Stale or wrong Hessian.** Verify H against finite differences of the gradient on a few coordinates; a factor-of-two error is a common bug in cross-entropy Hessians.
4. **Numerical conditioning.** Compute cond(H). A near-singular solve amplifies error; use a Cholesky check or add Levenberg-Marquardt damping.

## Procedure

Log predicted and actual decrease each step, reject steps with $\\rho<0.25$, and shrink the trust radius by half until $\\rho>0.75$.`,
      r: ["Four distinct valid explanations", "Each has a measurable diagnostic", "Includes a recovery strategy"],
    },
    {
      t: "experimental",
      d: "advanced",
      pts: 20,
      p: "Design an experiment measuring how well first- and second-order Taylor models predict actual loss change on Rosenbrock. Specify the grid, measurements and the criterion for model validity.",
      s: `## Design

Use $f=(1-x)^2+100(y-x^2)^2$. Sample starting points on a grid over $[-2,2]^2$ and step sizes $\\eta\\in\\{10^{-4},10^{-3},10^{-2},10^{-1}\\}$. For each pair compute the first-order prediction $g^\\top p$ and second-order prediction $g^\\top p+\\tfrac12p^\\top Hp$ with $p=-\\eta g$.

## Measurements

Record actual change $\\Delta f$, predicted changes, and the ratio $\\rho_1=\\Delta f/(g^\\top p)$, $\\rho_2=\\Delta f/(m(p)-m(0))$. Aggregate absolute relative error over starting points.

## Validity criterion

A model is valid on a region if $|\rho-1|<0.1$ for at least 95 percent of sampled points. Expect the first-order model to fail at much smaller step sizes than the second-order model because of the large curvature along the Rosenbrock valley.`,
      r: ["Specifies starting points and step grid", "Defines predicted and actual change", "Gives a quantitative validity criterion"],
    },
  ]),
  assessment("newtons-method", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive Newton's method for minimizing a twice-differentiable function from its second-order Taylor model. State the update and the condition under which it is a descent direction.",
      s: `## Taylor model

Near $x_k$, $m(p)=f(x_k)+g_k^\\top p+\\tfrac12 p^\\top H_k p$. Setting $\\nabla m(p)=g_k+H_kp=0$ gives

$$
\\boxed{p_k=-H_k^{-1}g_k,\\qquad x_{k+1}=x_k+p_k.}
$$

## Descent condition

The direction is a descent direction when $g_k^\\top p_k=-g_k^\\top H_k^{-1}g_k<0$, which holds if $H_k$ is positive definite. If H is indefinite, the Newton direction may be an ascent direction or an unbounded step, so damping or a modified Hessian is required.`,
      r: ["Derives the Newton step", "States the positive-definite condition", "Notes indefinite-Hessian failure"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Apply Newton's method to g(x) = x^3 - 2x - 2 starting at x0 = 2. Perform three iterations, showing each value to six decimals.",
      s: `## Formula

$x_{k+1}=x_k-(x_k^3-2x_k-2)/(3x_k^2-2)$.

## Iterations

- $x_0=2$: $g=8-4-2=2$, $g'=12-2=10$, $x_1=2-0.2=1.8$.
- $x_1=1.8$: $g=5.832-3.6-2=0.232$, $g'=9.72-2=7.72$, $x_2=1.8-0.0300518=1.769948$.
- $x_2=1.769948$: $g\\approx 0.002824$, $g'\\approx 7.398$, $x_3\\approx 1.769562$.

## Observation

The error drops from about 0.03 to 0.0004 in one step, consistent with quadratic convergence near the root near 1.769292.`,
      r: ["Correct Newton formula", "Three iterates approximately correct", "Notes quadratic convergence"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove that Newton's method converges quadratically for a root p of g when g'(p) is nonzero and g'' is Lipschitz near p.",
      s: `## Setup

Let $e_k=x_k-p$ and assume $g(p)=0$. Taylor expansion gives

$$
0=g(p)=g(x_k)-g'(x_k)e_k+\\tfrac12 g''(\\xi_k)e_k^2.
$$

## Error recursion

The Newton step is $x_{k+1}=x_k-g(x_k)/g'(x_k)$, so

$$
e_{k+1}=e_k-\\frac{g(x_k)}{g'(x_k)}
=\\frac{g''(\\xi_k)}{2g'(x_k)}e_k^2.
$$

## Bound

If $|g'(x)|\\ge m>0$ and $|g''(x)|\\le M$ in a neighbourhood, then $|e_{k+1}|\\le \\frac{M}{2m}|e_k|^2$. Choosing the starting point close enough that $\\frac{M}{2m}|e_0|<1$ keeps iterates in the neighbourhood and yields quadratic convergence.`,
      r: ["Correct Taylor expansion at the root", "Derives the squared-error recursion", "States the neighbourhood condition"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Compare Newton's method with gradient descent in terms of local rate, cost per iteration, and robustness. Explain saddle points and why damped or quasi-Newton methods are often preferred for deep learning.",
      s: `## Rate and cost

Gradient descent converges linearly for strongly convex functions with rate governed by $\\kappa=L/\\mu$. Newton's method converges quadratically near a solution but each step requires forming and solving a $d\\times d$ system, costing $O(d^3)$ time and $O(d^2)$ memory.

## Saddles

At a saddle, $\\nabla f=0$ and gradient descent stops, while the Hessian has a negative eigenvalue. The pure Newton step can move toward lower loss along that direction but is unbounded below in the quadratic model, so it can overshoot wildly.

## Practical choices

Damping adds $\\lambda I$ to H to keep it positive definite (Levenberg-Marquardt). Quasi-Newton methods such as L-BFGS approximate the inverse Hessian from gradient differences in $O(md)$ memory. For very large d, first-order methods with adaptive preconditioners such as AdamW remain cheaper per step.`,
      r: ["Compares rates and costs", "Explains saddle behavior", "Justifies damping and quasi-Newton"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement damped Newton with backtracking for logistic regression in NumPy: derive the gradient and Hessian, add lambda to the Hessian diagonal, and verify against the closed-form ridge solution.",
      s: `## Derivation

For $J(w)=\\frac1n\\sum_i\\log(1+e^{x_i^\\top w})-y_i x_i^\\top w+\\frac{\\lambda}{2}\\lVert w\\rVert^2$,

$$
g=\\frac1n X^\\top(p-y)+\\lambda w,
\\qquad H=\\frac1n X^\\top \\mathrm{diag}(p(1-p))X+\\lambda I.
$$

H is positive semidefinite, so adding a small damping epsilon guarantees invertibility.

## Implementation

\`\`\`python
import numpy as np

def newton_logistic(X, y, lam=1e-3, eps=1e-8, iters=20):
    n, d = X.shape
    w = np.zeros(d)
    for _ in range(iters):
        p = 1 / (1 + np.exp(-X @ w))
        g = X.T @ (p - y) / n + lam * w
        H = X.T @ (X * (p * (1 - p))[:, None]) / n + (lam + eps) * np.eye(d)
        step = np.linalg.solve(H, g)
        w -= step
        if np.linalg.norm(step) < 1e-10:
            break
    return w
\`\`\`

## Verification

Compare with $\\lVert (X^\\top X/n+\\lambda I)^{-1}X^\\top y/n\\rVert$ for a linearly separable-free synthetic dataset; coefficients should agree to 1e-6.`,
      r: ["Correct gradient and Hessian", "Adds damping correctly", "Verification against a closed form included"],
    },
    {
      t: "architecture",
      d: "advanced",
      pts: 20,
      p: "Describe Gauss-Newton and Levenberg-Marquardt for nonlinear least squares. Derive the Gauss-Newton approximation to the Hessian and explain when it is preferable to full Newton.",
      s: `## Setup

For residual vector $r(w)$ and objective $f=\\tfrac12\\lVert r\\rVert^2$,

$$
g=J^\\top r,\\qquad H=J^\\top J+\\sum_i r_i\\nabla^2 r_i,
$$

where J is the residual Jacobian.

## Gauss-Newton

Dropping the second term gives $H\\approx J^\\top J$, which is positive semidefinite by construction. The step solves $(J^\\top J+\\lambda I)p=-J^\\top r$.

## Levenberg-Marquardt

The damping parameter interpolates between Gauss-Newton (small lambda) and gradient descent with step $1/\\lambda$ (large lambda). Increase lambda when the proposed step fails to decrease the loss, decrease it otherwise.

## When preferable

When residuals are small or nearly linear, the dropped term is negligible and Gauss-Newton converges almost as fast as Newton with much cheaper Jacobian-only information. When residuals are large and highly nonlinear, the approximation can be poor and full second-order or trust-region methods are safer.`,
      r: ["Derives the Hessian decomposition", "Explains LM damping", "Gives valid preference conditions"],
    },
  ]),
  assessment("backpropagation", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "For a two-layer network z1 = W1 x + b1, a1 = phi(z1), z2 = W2 a1 + b2, yhat = softmax(z2) and cross-entropy loss L, derive all parameter gradients using the delta recurrence.",
      s: `## Output delta

For softmax with cross-entropy the derivative with respect to logits is

$$
\\delta_2=\\frac{\\partial L}{\\partial z_2}=\\hat y-y.
$$

## Hidden delta

By the chain rule,

$$
\\delta_1=\\frac{\\partial L}{\\partial z_1}=(W_2^\\top\\delta_2)\\odot\\phi'(z_1).
$$

## Parameter gradients

For a batch of N examples (with L as the mean loss),

$$
\\nabla W_2=\\delta_2 a_1^\\top,\\quad
\\nabla b_2=\\sum_i \\delta_{2,i},\\quad
\\nabla W_1=\\delta_1 x^\\top,\\quad
\\nabla b_1=\\sum_i \\delta_{1,i}.
$$

The recurrence is reverse topological order: each delta uses deltas from layers downstream.`,
      r: ["Output delta p - y", "Hidden delta with W^T and activation derivative", "All four parameter gradients"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "For a network with x = [1, 2], W1 = [[1,0],[0,1]] (identity), b1 = 0, ReLU activation, W2 = [[1,-1]], b2 = 0, target y = 1, compute the forward output and the gradients of W2 and W1. Use sigmoid output instead of softmax and binary cross-entropy.",
      s: `## Forward

$z_1=(1,2)$, $a_1=(1,2)$ after ReLU. $z_2=1\\cdot1+(-1)\\cdot2=-1$, so $\\hat y=\\sigma(-1)=0.2689$.

## Loss and output delta

$L=-[y\\log\\hat y+(1-y)\\log(1-\\hat y)]$, and for sigmoid plus BCE $\\delta_2=\\hat y-y=0.2689-1=-0.7311$.

## Gradients

$\\nabla W_2=\\delta_2 a_1^\\top=(-0.7311,-1.4622)$.

$\\delta_1=(W_2^\\top\\delta_2)\\odot \\mathbf{1}(z_1>0)=(-0.7311,0.7311)$ because $W_2^\\top=[[1],[-1]]$.

$\\nabla W_1=\\delta_1 x^\\top=\\begin{pmatrix}-0.7311&-1.4622\\\\0.7311&1.4622\\end{pmatrix}$.`,
      r: ["Forward output correct", "Output delta correct", "W1 and W2 gradients correct"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove that reverse-mode automatic differentiation computes all gradients of a scalar-output function with cost at most a small constant times the cost of the forward evaluation, independent of the number of inputs.",
      s: `## Setup

Represent the computation as a DAG with nodes $v_i$ and local operations $v_i=f_i(v_{\\text{pa}(i)})$. Define the adjoint $\\bar v_i=\\partial L/\\partial v_i$.

## Reverse pass

Initialize $\\bar v_N=1$ for the scalar output. Process nodes in reverse topological order:

$$
\\bar v_j \\mathrel{+}= \\bar v_i\\,\\frac{\\partial f_i}{\\partial v_j}
$$

for every parent j of node i. Each edge is visited once and each local derivative costs O(1) for typical operations.

## Complexity

The forward pass evaluates each node once, costing C. The reverse pass evaluates one local derivative per edge plus accumulation, costing at most c C for a small constant c. This holds regardless of input dimension d because all partial derivatives are obtained in one reverse sweep, whereas finite differences require O(d) forward evaluations.`,
      r: ["Defines adjoints correctly", "Describes reverse accumulation over edges", "States the constant-factor cost bound"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain why PyTorch accumulates gradients into .grad by default, what zero_grad(set_to_none=True) does, and how vanishing or exploding gradients arise in deep or recurrent networks. Give one remedy for each.",
      s: `## Accumulation
Accumulation gives $\bar\theta\mathrel{+}=\nabla_\theta L_i$ on each backward call; omitting zero_grad mixes unrelated objectives.

PyTorch adds each backward result into .grad rather than overwriting it. This supports gradient accumulation across minibatches: call backward several times with scaled losses, then step once. Forgetting to clear buffers mixes gradients from different objectives.

## zero_grad(set_to_none=True)

It sets .grad to None instead of filling with zeros, saving memory writes and letting the allocator reuse buffers. The next backward allocates a fresh gradient.

## Vanishing gradients

Saturated sigmoids have derivative at most 0.25; multiplying many such Jacobians shrinks the signal exponentially. Remedies: ReLU-family activations, residual connections, normalization and careful initialization.

## Exploding gradients

Recurrent networks multiply the same Jacobian many times; if its spectral radius exceeds one, norms grow geometrically. Remedies: gradient clipping by global norm, orthogonal initialization and gated recurrent units.`,
      r: ["Explains accumulation semantics", "Explains set_to_none", "Correct causes and remedies for both failure modes"],
    },
    {
      t: "code",
      d: "advanced",
      pts: 20,
      p: "Write NumPy code for the backward pass of a 2D convolution layer implemented with im2col. Given dout of shape (N, Hout, Wout, Cout), weights of shape (Cout, C, kh, kw) and cached cols, derive dW, db and dx.",
      s: `## Reshaping

im2col arranges each output position's input patch as a column: cols has shape (C*kh*kw, N*Hout*Wout). The forward is $out=W_{\\mathrm{flat}} @ cols$.

## Backward

\`\`\`python
import numpy as np

def conv_backward_im2col(dout, cache, input_shape, stride=1, pad=0):
    cols, W, b = cache
    N, C, H, Wi = input_shape
    _, _, Hout, Wout = dout.shape
    dout_flat = dout.transpose(0, 2, 3, 1).reshape(-1, dout.shape[1])
    dW_flat = dout_flat @ cols.T
    db = dout_flat.sum(axis=0)
    dcols = W.reshape(W.shape[0], -1).T @ dout_flat
    dx = np.zeros((N, C, H + 2*pad + stride - 1, Wi + 2*pad + stride - 1))
    for n in range(N):
        for h in range(Hout):
            for w in range(Wout):
                h0, w0 = h*stride, w*stride
                patch = dcols[:, n*Hout*Wout + h*Wout + w].reshape(C, W.shape[2], W.shape[3])
                dx[n, :, h0:h0+W.shape[2], w0:w0+W.shape[3]] += patch
    if pad:
        dx = dx[:, :, pad:-pad, pad:-pad]
    return dx, dW_flat.reshape(W.shape), db
\`\`\`

The key identity is that dW is an outer product in flattened space and dx is a col2im scatter with accumulation at overlapping positions.`,
      r: ["Correct dW and db via matmul", "Correct dcols and scatter-add for dx", "Handles padding and stride logic"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A gradient check reports relative error near 0.5 for one parameter but 1e-7 for all others. The loss is computed as a mean over the batch. Give the most likely cause, a quick confirmatory test, and two other common causes.",
      s: `## Most likely cause

The analytic gradient omits the factor $1/N$ for that parameter. If the loss is a mean but one gradient term was computed as a sum, the ratio is exactly N; with the checker's own normalization this often shows up as a large constant factor such as 0.5 relative error.

## Confirmation

Compute the ratio between numerical and analytic gradient at the failing coordinate. If it equals a simple constant (N, 2, or 0.5), scale the analytic gradient and re-check.

## Other causes

- An activation derivative is wrong on the negative branch, for example using a step function for LeakyReLU.
- The parameter appears twice in the graph and one contribution is missing, common with weight tying or residual reuse.
- The finite-difference step h is too large; try h = 1e-3, 1e-5, 1e-7 and check that error decreases then rises from roundoff.`,
      r: ["Identifies missing normalization", "Suggests ratio diagnostic", "Two other plausible causes"],
    },
  ]),
  assessment("self-attention", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive scaled dot-product attention from a similarity kernel and explain why the scores are divided by sqrt(d_k). What goes wrong without this scaling for large d_k?",
      s: `## Attention as a softmax over similarities

Given queries $q_i$ and keys $k_j$, a general attention kernel is $w_{ij}=\\exp(s(q_i,k_j))/Z_i$. Choosing the inner product $s=q_i^\\top k_j$ gives

$$
\\mathrm{Attention}(Q,K,V)=\\mathrm{softmax}(QK^\\top)V.
$$

## Scaling

If components of q and k are independent with variance 1, then $q^\\top k=\\sum_{l=1}^{d_k}q_lk_l$ has variance $d_k$. Softmax with unscaled logits of standard deviation $\\sqrt{d_k}$ becomes nearly one-hot for large $d_k$, producing vanishing gradients. Dividing by $\\sqrt{d_k}$ restores unit variance:

$$
s_{ij}=\\frac{q_i^\\top k_j}{\\sqrt{d_k}}.
$$`,
      r: ["Derives attention from a softmax kernel", "Explains variance of the dot product", "Identifies saturated softmax failure"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 10,
      p: "For Q = [[1,0],[0,1]], K = [[1,0],[1,1]], V = [[1],[2]], compute the attention weights and output without scaling (d_k = 2, ignore the scaling factor as stated).",
      s: `## Scores

$S=QK^\\top=\\begin{pmatrix}1&1\\\\0&1\\end{pmatrix}$.

## Weights

Row 1: $\\exp(1)/(\\exp(1)+\\exp(1))=0.5$ each. Row 2: $\\exp(0)/(\\exp(0)+\\exp(1))=1/(1+e)=0.2689$ and $e/(1+e)=0.7311$.

$$
W=\\begin{pmatrix}0.5&0.5\\\\0.2689&0.7311\\end{pmatrix}.
$$

## Output

$$
WV=\\begin{pmatrix}0.5\\cdot1+0.5\\cdot2\\\\0.2689\\cdot1+0.7311\\cdot2\\end{pmatrix}
=\\begin{pmatrix}1.5\\\\1.7311\\end{pmatrix}.
$$`,
      r: ["Correct score matrix", "Correct softmax rows", "Correct output vectors"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain the roles of Q, K and V, why causal masking is applied before softmax, and how multi-head attention differs from a single head. State the computational complexity in sequence length.",
      s: `## Roles

Q is what the current token is looking for; K is what each token advertises; V is the content actually aggregated. The dot product Q K^T computes compatibility, and the softmax weights combine V.

## Masking

For autoregressive modelling, position t must not depend on positions after t. Setting those logits to $-\\infty$ before softmax makes their weights exactly zero. Applying a mask after softmax and renormalizing is equivalent but numerically less direct.

## Multi-head

With H heads, each head uses its own projections into a lower-dimensional space $d_k=d_{\\text{model}}/H$, and outputs are concatenated and projected. Different heads can specialize on different relations or positions at the same total cost approximately.

## Complexity

Scores are $T\\times T$, so time and memory are $O(T^2 d)$ and $O(T^2)$ per layer, which motivates IO-aware methods for long sequences.`,
      r: ["Explains Q, K, V", "Masking before softmax", "Multi-head and quadratic complexity"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement numerically stable causal scaled dot-product attention in NumPy for shapes (T, d). Include masking and verify row sums and future-token weights.",
      s: `## Implementation
Scores are $S=QK^\top/\sqrt{d_k}$ with $S_{ij}=-\infty$ for $j>i$ before the softmax.

\`\`\`python
import numpy as np

def causal_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    T = scores.shape[0]
    mask = np.triu(np.ones((T, T), dtype=bool), k=1)
    scores = np.where(mask, -np.inf, scores)
    scores -= scores.max(axis=1, keepdims=True)
    exp = np.exp(scores)
    weights = exp / exp.sum(axis=1, keepdims=True)
    return weights @ V, weights

rng = np.random.default_rng(0)
Q = rng.standard_normal((6, 8))
K = rng.standard_normal((6, 8))
V = rng.standard_normal((6, 8))
out, w = causal_attention(Q, K, V)
assert np.allclose(w.sum(axis=1), 1.0)
assert np.all(np.triu(w, k=1) == 0.0)
\`\`\`

Subtracting the row maximum before exp prevents overflow; the masked entries contribute zero because exp(-inf) = 0.`,
      r: ["Correct scaling and masking", "Numerically stable softmax", "Verification assertions included"],
    },
    {
      t: "architecture",
      d: "advanced",
      pts: 20,
      p: "Describe the IO complexity that motivates FlashAttention, and explain KV caching, multi-query attention and grouped-query attention. What problem does each solve?",
      s: `## FlashAttention

Standard attention materializes the $T\\times T$ score matrix in high-bandwidth memory. FlashAttention tiles queries and keys so that blocks fit in SRAM and applies an online softmax with running max and sum. Memory goes from $O(T^2)$ to $O(T)$, and the number of HBM reads/writes is reduced from quadratic in T to roughly $O(T^2 d / \\text{SRAM size})$.

## KV caching

During autoregressive generation, keys and values for past positions are unchanged. Caching them avoids recomputing the full prefix for each new token, reducing per-token cost from $O(T^2)$ to $O(T)$ at the price of memory proportional to sequence length.

## MQA and GQA

Multi-query attention uses a single shared key/value head for all query heads, shrinking the KV cache by a factor of H. Grouped-query attention uses a small number of KV heads shared by groups, trading a little quality for much less cache than full multi-head attention.`,
      r: ["Explains IO cost and tiling", "Explains KV cache benefit", "Distinguishes MQA and GQA"],
    },
    {
      t: "paper_criticism",
      d: "research",
      pts: 20,
      p: "A popular article claims that attention weights are a faithful explanation of model predictions because they show which input tokens the model 'focuses on'. Critique this using known counterexamples and propose a more rigorous test.",
      s: `## Problems with the claim
The causal effect of a token is $\Delta=p(y|x)-p(y|\mathrm{do}(x=\text{corrupted}))$, not its attention weight.

Attention weights are not uniquely responsible for a prediction: the value vectors, residual stream and MLP contributions also matter. Jain and Wallace (2019) showed that different attention patterns can produce the same output and that high attention does not imply causal importance. Serrano and Smith (2019) demonstrated that attention can be useful for identification while still being misleading as an explanation.

## Counterexample sketch

A model can route information through the residual stream so that zeroing an attended token barely changes the output, while a token with small attention weight carries the decisive feature through a value vector with large magnitude.

## Rigorous test

Use causal interventions: patch or ablate a single token's activation and measure the change in the target logit, then compare the ranking with attention weights. Compute correlation across many examples and report cases where the rankings disagree. A claim of faithfulness requires the intervention-based importance to track attention consistently, not merely visual plausibility.`,
      r: ["Identifies non-uniqueness and prior counterexamples", "Gives a concrete counterexample", "Proposes intervention-based validation"],
    },
  ]),
  assessment("softmax-cross-entropy", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive the gradient of softmax cross-entropy loss with respect to the logits z, showing that it equals p - y. Include the Jacobian of the softmax.",
      s: `## Softmax Jacobian

With $p_c=e^{z_c}/\\sum_j e^{z_j}$,

$$
\\frac{\\partial p_c}{\\partial z_k}=p_c(\\delta_{ck}-p_k).
$$

## Chain rule

$L=-\\sum_c y_c\\log p_c$, so

$$
\\frac{\\partial L}{\\partial z_k}
=-\\sum_c y_c\\frac{1}{p_c}p_c(\\delta_{ck}-p_k)
=-\\sum_c y_c\\delta_{ck}+\\sum_c y_c p_k
=-y_k+p_k\\sum_c y_c.
$$

For one-hot or normalized targets $\\sum_c y_c=1$, giving the compact result

$$
\\boxed{\\nabla_z L=p-y.}
$$

This cancellation is why frameworks fuse softmax and cross-entropy into one numerically stable kernel.`,
      r: ["Correct softmax Jacobian", "Correct chain-rule derivation", "States p - y result"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "For logits z = [2, 1, 0.1] and target class 1, compute the softmax probabilities, the cross-entropy loss and the gradient with respect to z, to four decimals.",
      s: `## Probabilities

$e^z=[7.3891,2.7183,1.1052]$, sum $=11.2126$. Thus $p=[0.6592,0.2424,0.0986]$.

## Loss

$L=-\\log p_1=-\\log(0.2424)=1.4170$.

## Gradient

$\\nabla_z L=p-y=[0.6592,\\,0.2424-1,\\,0.0986]=[0.6592,-0.7576,0.0986]$.

The gradient sums to zero, as required because adding a constant to all logits does not change the loss.`,
      r: ["Probabilities correct", "Loss correct near 1.417", "Gradient correct and sums to zero"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove that cross-entropy can be decomposed as entropy plus KL divergence, and that for a fixed data distribution p the minimizing model distribution q is p itself.",
      s: `## Decomposition

$$
H(p,q)=-\\sum_x p(x)\\log q(x)
=-\\sum_x p(x)\\log p(x)+\\sum_x p(x)\\log\\frac{p(x)}{q(x)}
=H(p)+D_{\\mathrm{KL}}(p\\|q).
$$

## Minimization

$H(p)$ does not depend on q, and $D_{\\mathrm{KL}}(p\\|q)\\ge0$ by Gibbs' inequality with equality iff $p=q$ on the support of p. Therefore the unique minimizer over all distributions q is $q=p$, and the minimum value is $H(p)$, the irreducible entropy of the data.

## Consequence

A classifier cannot achieve cross-entropy below the data entropy; remaining loss is either irreducible label noise or a mismatch between model and true conditional distribution.`,
      r: ["Correct decomposition", "Uses Gibbs inequality", "Identifies minimizer and irreducible entropy"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain the log-sum-exp trick for stable cross-entropy, the effect of label smoothing on the gradient, and how temperature changes the output distribution at inference.",
      s: `## Stability

Computing $\\log\\sum_j e^{z_j}$ overflows for large logits. Subtract the maximum:

$$
\\log\\sum_j e^{z_j}=m+\\log\\sum_j e^{z_j-m},\\qquad m=\\max_j z_j.
$$

At least one exponent is zero and none exceeds one, so the computation is stable. PyTorch's CrossEntropyLoss performs this internally.

## Label smoothing

With smoothing $\\epsilon$ and K classes, the target becomes $y'_c=(1-\\epsilon)y_c+\\epsilon/K$. The gradient becomes $(1-\\epsilon)(p-y)$, shrinking logit margins and discouraging overconfidence.

## Temperature

At inference, $p_c(T)=\\exp(z_c/T)/\\sum_j\\exp(z_j/T)$. $T<1$ sharpens the distribution, $T>1$ flattens it, and $T=1$ recovers training. Temperature changes ranking only if logits are not simply scaled, and it does not change argmax for positive T.`,
      r: ["Correct log-sum-exp formula", "Correct smoothed gradient", "Temperature effect described"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement stable cross-entropy and its logit gradient in NumPy. Test that logits of 1000 do not overflow and that the gradient matches PyTorch autograd.",
      s: `## Implementation
The stable loss is $L=\log\sum_j e^{z_j-m}+m-z_y$ with $m=\max_j z_j$, and the gradient is $p-y$.

\`\`\`python
import numpy as np

def ce_forward_backward(logits, labels):
    m = logits.max(axis=1, keepdims=True)
    shifted = logits - m
    exp = np.exp(shifted)
    probs = exp / exp.sum(axis=1, keepdims=True)
    logsumexp = m[:, 0] + np.log(exp.sum(axis=1))
    n = logits.shape[0]
    loss = (logsumexp - logits[np.arange(n), labels]).mean()
    probs[np.arange(n), labels] -= 1
    return loss, probs / n

z = np.array([[1000.0, 999.0, 0.0]])
loss, grad = ce_forward_backward(z, np.array([0]))
print(loss, grad)
\`\`\`

## Verification

The loss is finite despite the large logit, and comparing with torch.nn.functional.cross_entropy plus backward gives agreement to 1e-6. The returned gradient is p - y divided by the batch size.`,
      r: ["Stable forward implementation", "Correct gradient with batch scaling", "Large-logit test included"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A PyTorch training loop produces NaN loss after a few steps. The engineer computes log-softmax manually. List four likely mistakes involving masks, padding, dtype and reduction, with a test for each.",
      s: `## Likely mistakes
Ignored positions carry label $-100$, so they contribute zero to $-\sum_c y_c\log p_c$ and must be masked before the log.

1. **Padding tokens contribute to loss.** Labels should be set to -100 for pad positions; verify by printing labels for a batch and confirming ignored positions.
2. **Manual log of a zero probability.** Logging softmax output directly can give log(0); use log_softmax. Test with large logits where softmax underflows to zero.
3. **fp16 underflow in exp.** Compute in fp32 or use autocast with a stable kernel; test the same batch in fp32 and compare.
4. **Wrong reduction or missing division by batch size.** A summed loss with a large vocabulary can overflow when multiplied by the learning rate; assert the loss magnitude is O(log vocab).

## Procedure

Replace the manual loss with F.cross_entropy and see if NaN disappears; if so, bisect between the custom and reference implementations on a fixed batch.`,
      r: ["Four distinct mistakes", "Each has a test", "Suggests reference comparison"],
    },
  ]),
  assessment("adam-w", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive the Adam update including bias correction for the first and second moment estimates, and show how AdamW differs from Adam with L2 regularization in the loss.",
      s: `## Moments

$$
m_t=\\beta_1 m_{t-1}+(1-\\beta_1)g_t,
\\qquad v_t=\\beta_2 v_{t-1}+(1-\\beta_2)g_t^2.
$$

Initialized at zero, these are biased toward zero. The corrected estimates are

$$
\\hat m_t=\\frac{m_t}{1-\\beta_1^t},
\\qquad \\hat v_t=\\frac{v_t}{1-\\beta_2^t}.
$$

## Adam update

$$
\\theta_t=\\theta_{t-1}-\\eta\\,\\frac{\\hat m_t}{\\sqrt{\\hat v_t}+\\epsilon}.
$$

## AdamW

Adding $\\lambda\\lVert\\theta\\rVert^2/2$ to the loss makes the gradient $g+\\lambda\\theta$, so the decay is divided by $\\sqrt{\\hat v_t}$, coupling it to the adaptive scale. AdamW instead applies the decay directly:

$$
\\theta_t=(1-\\eta\\lambda)\\theta_{t-1}-\\eta\\frac{\\hat m_t}{\\sqrt{\\hat v_t}+\\epsilon}.
$$

This decouples regularization from gradient scaling.`,
      r: ["Correct moment recursions", "Correct bias correction", "Explains decoupled decay"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 10,
      p: "For a single parameter with g_1 = 2, g_2 = -1, beta1 = 0.9, beta2 = 0.999, eta = 0.01 and epsilon = 0, compute the Adam parameter change after the second step starting from zero moments and theta_0 = 0.",
      s: `## Step 1

$m_1=0.1\\cdot2=0.2$, $v_1=0.001\\cdot4=0.004$. Corrected: $\\hat m_1=0.2/0.1=2$, $\\hat v_1=0.004/0.001=4$. Update: $\\theta_1=0-0.01\\cdot 2/2=-0.01$.

## Step 2

$m_2=0.9\\cdot0.2+0.1\\cdot(-1)=0.18-0.1=0.08$.

$v_2=0.999\\cdot0.004+0.001\\cdot1=0.003996+0.001=0.004996$.

$\\hat m_2=0.08/(1-0.81)=0.08/0.19=0.4211$.

$\\hat v_2=0.004996/(1-0.998001)=0.004996/0.001999\\approx2.4993$.

Ratio $=0.4211/\\sqrt{2.4993}=0.4211/1.5809\\approx0.2664$.

$\\theta_2=-0.01-0.01\\cdot0.2664=-0.012664$.`,
      r: ["Step 1 values correct", "Step 2 moments and corrections correct", "Final parameter near -0.0127"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain why decoupled weight decay matters, why epsilon is added outside the square root in practice, and what AMSGrad changes. When might SGD with momentum be preferable to AdamW?",
      s: `## Decoupled decay

In vanilla Adam the L2 gradient is rescaled by $1/(\\sqrt{\\hat v}+\\epsilon)$, so the effective decay varies per coordinate and can vanish for large historical gradients. AdamW applies decay as a direct multiplicative shrink, making the regularization strength independent of the adaptive preconditioner.

## Epsilon placement

Using $\\sqrt{\\hat v}+\\epsilon$ gives a bounded step even when $\\hat v$ is extremely small. Placing epsilon inside the square root, $\\sqrt{\\hat v+\\epsilon}$, changes the effective ratio when $\\hat v\\ll\\epsilon$; implementations differ, so epsilon should be reported.

## AMSGrad

AMSGrad keeps $v_t=\\max(v_{t-1},\\hat v_t)$, preventing the effective step size from increasing after a small-gradient period, which fixes a reported non-convergence case for Adam.

## When SGD+momentum wins

SGD often generalizes better in vision tasks because its noise and lack of aggressive per-coordinate scaling bias toward flatter minima. It is also cheaper in memory: two state arrays for AdamW versus one momentum buffer.`,
      r: ["Explains decoupling", "Epsilon and AMSGrad correct", "Valid preference for SGD"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A team switches from Adam to AdamW and validation accuracy drops. Their code applies weight decay by adding lambda*theta to the loss, then calls AdamW with weight_decay=lambda. Diagnose the double-decay and specify the fix and a verification test.",
      s: `## Diagnosis

Adding $\\lambda\\theta$ to the gradient is ordinary L2 regularization. AdamW then applies a second multiplicative decay $(1-\\eta\\lambda)\\theta$. The total effective decay is roughly twice the intended value, and it is applied both coupled and decoupled.

## Fix

Use a plain loss with AdamW(weight_decay=lambda), or keep the loss term and set weight_decay=0. Do not do both. Also exclude biases and normalization gains from decay by using parameter groups.

## Verification

Take a single parameter with zero gradient and run one optimizer step. Expected: $\\theta_1=\\theta_0(1-\\eta\\lambda)$. If the loss term is also present, the measured shrink will exceed this. Assert the ratio matches to 1e-6.

## Secondary check

Confirm the learning-rate schedule was not changed at the same time and that eps matches the previous Adam configuration.`,
      r: ["Identifies double decay", "Correct fix and parameter groups", "Single-parameter verification test"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement AdamW from scratch in NumPy with bias correction and decoupled decay. Verify on a quadratic that it converges and that setting weight_decay=0 reproduces the closed-form optimum.",
      s: `## Implementation
The update is $\theta_t=(1-\eta\lambda)\theta_{t-1}-\eta\hat m_t/(\sqrt{\hat v_t}+\epsilon)$.

\`\`\`python
import numpy as np

class AdamW:
    def __init__(self, params, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8, wd=0.0):
        self.p = params.copy()
        self.m = np.zeros_like(self.p)
        self.v = np.zeros_like(self.p)
        self.t = 0
        self.lr, self.b1, self.b2, self.eps, self.wd = lr, b1, b2, eps, wd

    def step(self, g):
        self.t += 1
        self.m = self.b1 * self.m + (1 - self.b1) * g
        self.v = self.b2 * self.v + (1 - self.b2) * g * g
        mhat = self.m / (1 - self.b1 ** self.t)
        vhat = self.v / (1 - self.b2 ** self.t)
        self.p = (1 - self.lr * self.wd) * self.p - self.lr * mhat / (np.sqrt(vhat) + self.eps)
        return self.p

w0 = np.array([3.0, -2.0])
opt = AdamW(w0, lr=0.1, wd=0.0)
for _ in range(2000):
    opt.step(opt.p)
print(opt.p)
\`\`\`

On the identity quadratic the optimum is zero; 2000 steps at lr=0.1 bring both coordinates below 1e-3.`,
      r: ["Correct moments and bias correction", "Decoupled decay applied directly", "Verification on a quadratic"],
    },
    {
      t: "experimental",
      d: "advanced",
      pts: 20,
      p: "Design a fair experiment comparing AdamW and SGD+momentum on CIFAR-10. Control for tuning budget, specify metrics, and state what result would justify choosing one optimizer for a new task.",
      s: `## Design
Report time to target accuracy and the paired difference $\Delta$ between optimizers with a bootstrap confidence interval.

Train the same ResNet-18 with identical augmentation, batch size and cosine schedule. Give each optimizer the same 30-trial random search budget over its own hyperparameters: AdamW over lr and weight decay; SGD over lr, momentum and weight decay. Use three seeds for the best configuration of each.

## Metrics

Test accuracy, time to reach 90 percent accuracy, validation loss, and gradient-norm statistics. Report confidence intervals and the full search trace so tuning cost is visible.

## Decision rule

Choose AdamW if it matches or exceeds SGD accuracy while reaching the target significantly earlier, or if it is more robust across seeds. Choose SGD if its accuracy is within one standard error but its test calibration or stability across learning rates is better. A result from a single hand-tuned learning rate is not sufficient evidence.`,
      r: ["Equal tuning budgets", "Multiple metrics and seeds", "Explicit decision rule"],
    },
  ]),
  assessment("rmsnorm", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Write the RMSNorm transformation and derive its gradient with respect to the input x for a d-dimensional vector with learned gain g. Assume epsilon > 0 inside the square root.",
      s: `## Forward

$$
\\mathrm{RMS}(x)=\\sqrt{\\frac1d\\sum_{i=1}^d x_i^2+\\epsilon},
\\qquad y_i=g_i\\,\\frac{x_i}{\\mathrm{RMS}(x)}.
$$

## Gradient

Let $\\hat x_i=x_i/r$ with $r=\\mathrm{RMS}(x)$ and $L$ the upstream loss. The direct path gives $\\partial y_i/\\partial x_i=g_i/r$. The path through r uses $\\partial r/\\partial x_j=x_j/(d r)$, hence

$$
\\frac{\\partial L}{\\partial x_j}=\\frac{g_j \\bar y_j}{r}-\\frac{x_j}{d r^2}\\sum_i g_i \\bar y_i \\hat x_i,
$$

where $\\bar y_j=\\partial L/\\partial y_j$. The gain gradient is $\\partial L/\\partial g_j=\\bar y_j\\hat x_j$.`,
      r: ["Correct forward formula", "Includes the normalization-path term", "Correct gain gradient"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 10,
      p: "For x = [3, 4] with g = [1, 1] and epsilon = 0, compute RMSNorm(x). Then compute LayerNorm(x) with beta = 0 and gamma = 1 and explain the numeric difference.",
      s: `## RMSNorm

$\\mathrm{RMS}=\\sqrt{(9+16)/2}=\\sqrt{12.5}\\approx3.5355$. Thus

$$
y=[3/3.5355,\\,4/3.5355]=[0.8485,\\,1.1314].
$$

## LayerNorm

Mean $\\mu=3.5$, variance $\\sigma^2=0.25$, standard deviation 0.5:

$$
\\mathrm{LN}(x)=[(3-3.5)/0.5,\\,(4-3.5)/0.5]=[-1,\,1].
$$

## Difference

RMSNorm rescales by the root mean square but does not subtract the mean, so it preserves the direction of the vector and can shift the mean of the output. LayerNorm centers and scales, giving zero mean and unit variance. RMSNorm is cheaper because it avoids computing the mean and the per-feature bias.`,
      r: ["RMS calculation correct", "LayerNorm correct", "Explains centering difference"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Compare LayerNorm, RMSNorm and BatchNorm along three axes: which dimension the statistics are taken over, dependence on batch size, and inference-time behavior. Explain why pre-norm transformers often use RMSNorm.",
      s: `## Statistics dimension
BatchNorm uses statistics over the batch dimension; LayerNorm and RMSNorm normalize per token with $\mathrm{RMS}(x)=\sqrt{\frac1d\sum_i x_i^2+\epsilon}$.

LayerNorm normalizes across the feature dimension for each token independently. RMSNorm also works per token but uses only the second moment, no mean and no beta. BatchNorm normalizes across the batch and spatial dimensions per channel, so its statistics depend on other examples.

## Batch dependence

LayerNorm and RMSNorm are batch-independent, which makes them reliable for variable batch sizes and autoregressive decoding. BatchNorm needs sufficiently large batches and uses running estimates at inference.

## Pre-norm transformers

Pre-norm placement puts normalization inside the residual branch, improving gradient flow in deep stacks. RMSNorm is chosen for computational simplicity: one reduction instead of two, no bias parameter, and good empirical stability in large language models. The tradeoff is less explicit control over activation centering.`,
      r: ["Correct statistics dimensions", "Batch dependence and inference behavior", "Justifies RMSNorm in pre-norm blocks"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement RMSNorm in PyTorch as an nn.Module with a learnable gain, then verify against a manual NumPy computation and check that the output has approximately unit RMS along the feature dimension.",
      s: `## Implementation
The output is $y_i=g_i x_i/\mathrm{RMS}(x)$ and the gain gradient is $\partial L/\partial g_i=\bar y_i x_i/\mathrm{RMS}(x)$.

\`\`\`python
import torch
from torch import nn

class RMSNorm(nn.Module):
    def __init__(self, d, eps=1e-6):
        super().__init__()
        self.gain = nn.Parameter(torch.ones(d))
        self.eps = eps

    def forward(self, x):
        rms = (x.float().pow(2).mean(-1, keepdim=True) + self.eps).sqrt()
        return self.gain * (x / rms.to(x.dtype))

d = 64
x = torch.randn(8, 16, d)
y = RMSNorm(d)(x)
manual = x / torch.sqrt((x ** 2).mean(-1, keepdim=True) + 1e-6)
print("max diff", (y - manual).abs().max().item())
print("output rms", y.pow(2).mean(-1).sqrt().mean().item())
\`\`\`

## Checks

The max difference should be near 1e-6 (the gain starts at one). The output RMS without the gain is one by construction; with a learned gain it converges to the learned scale during training.`,
      r: ["Correct module with learnable gain", "Numerically stable RMS", "Verification against manual formula"],
    },
    {
      t: "architecture",
      d: "advanced",
      pts: 20,
      p: "Sketch a pre-norm transformer block using RMSNorm. Explain where the normalization goes relative to attention, the MLP and the residual addition, and what changes in post-norm variants.",
      s: `## Pre-norm block

$$
h=x+\\mathrm{Attention}(\\mathrm{RMSNorm}(x)),
\\qquad
y=h+\\mathrm{FFN}(\\mathrm{RMSNorm}(h)).
$$

Normalization is applied to the input of each sublayer, and the residual path carries the unnormalized stream. Initialization often scales residual branches to keep activation variance stable at depth.

## Post-norm

$$
y=\\mathrm{RMSNorm}\\big(x+\\mathrm{Sublayer}(x)\\big),
$$

with normalization after the residual addition. Post-norm can be more sensitive to warmup and deeper stacks because gradients pass through the normalization at every residual junction.

## Practical implications

Pre-norm models are easier to train stably and are the default for large language models. Post-norm can reach slightly better final loss in some settings when paired with careful schedules, but requires more tuning.`,
      r: ["Correct pre-norm equations", "Explains residual path", "Accurate post-norm comparison"],
    },
    {
      t: "research_proposal",
      d: "research",
      pts: 20,
      p: "Propose a study of normalization choice for long-context language models. Specify the hypothesis, the controlled factors, measurements and a falsification criterion.",
      s: `## Hypothesis
Activation-scale drift is measured by $\mathrm{Var}(\mathrm{RMS}(h_l))$ across layers $l$ and token positions.

RMSNorm pre-norm improves training stability at long sequence lengths compared with LayerNorm pre-norm, because fewer reductions and no bias lead to lower variance of activation scales across positions.

## Factors

Train identical 100M-parameter models with LayerNorm, RMSNorm and RMSNorm with a learned per-position bias on contexts of length 512, 2048 and 8192. Hold tokens, optimizer, schedule and compute fixed. Use three seeds.

## Measurements

Validation perplexity, gradient-norm variance, activation-scale drift by layer and position, fraction of loss spikes, and needle-in-a-haystack retrieval accuracy at each context length.

## Falsification

If RMSNorm shows no reduction in gradient-norm variance or loss-spike frequency at 8192 tokens, and perplexity is not better by more than one standard error, the hypothesis is falsified. Report negative results even if short-context training favors RMSNorm.`,
      r: ["Clear hypothesis", "Controlled factors and seeds", "Measurable falsification criterion"],
    },
  ]),
  assessment("bellman-equations", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive the Bellman expectation equation for V^pi and the Bellman optimality equation for V* and Q*. Explain the difference between them.",
      s: `## Expectation equation

With a policy $\\pi$,

$$
V^\\pi(s)=\\mathbb{E}_\\pi\\Big[r_{t+1}+\\gamma V^\\pi(S_{t+1})\\Big| S_t=s\\Big]
=\\sum_a \\pi(a|s)\\sum_{s',r}p(s',r|s,a)\\big(r+\\gamma V^\\pi(s')\\big).
$$

## Optimality equations

Taking the maximum over actions gives

$$
V^*(s)=\\max_a\\sum_{s',r}p(s',r|s,a)\\big(r+\\gamma V^*(s')\\big),
$$

$$
Q^*(s,a)=\\sum_{s',r}p(s',r|s,a)\\big(r+\\gamma\\max_{a'}Q^*(s',a')\\big).
$$

## Difference

The expectation equation is a linear system for a fixed policy. The optimality equations contain a max, making them nonlinear, and $V^*(s)=\\max_a Q^*(s,a)$.`,
      r: ["Correct expectation equation", "Correct optimality equations", "Explains linear vs nonlinear"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "A two-state MDP has state A with actions that yield rewards 2 to B and 0 to terminal, and state B with reward 5 to terminal. With gamma = 0.9 and terminal value 0, run two iterations of value iteration starting from V0 = 0.",
      s: `## Setup

$V_{k+1}(s)=\\max_a [r+\\gamma V_k(s')]$. State B has value $V(B)=5$ after one update because its only transition is terminal.

## Iteration 1

$V_1(B)=5+0.9\\cdot0=5$.

$V_1(A)=\\max(2+0.9\\cdot0,\\,0)=2$.

## Iteration 2

$V_2(B)=5$.

$V_2(A)=\\max(2+0.9\\cdot V_1(B),\\,0)=2+4.5=6.5$.

## Fixed point

Continuing gives $V(A)=2+0.9\\cdot5=6.5$, so convergence occurs by iteration 2 here because B is terminal after one step.`,
      r: ["Correct update rule", "Iteration values correct", "Identifies fixed point"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Prove that the Bellman optimality operator is a gamma-contraction in the sup norm for 0 <= gamma < 1, and state the consequence for value iteration.",
      s: `## Operator

Define $(TV)(s)=\\max_a \\mathbb{E}[r+\\gamma V(s')|s,a]$.

## Contraction

For any V and U,

$$
(TV)(s)-(TU)(s)\\le \\gamma\\max_{s'}|V(s')-U(s')|=\\gamma\\lVert V-U\\rVert_\\infty,
$$

because the max over actions cannot increase the difference. Swapping V and U gives the absolute inequality

$$
\\lVert TV-TU\\rVert_\\infty\\le \\gamma\\lVert V-U\\rVert_\\infty.
$$

## Consequence

By Banach's fixed-point theorem, T has a unique fixed point $V^*$ and value iteration $V_{k+1}=TV_k$ converges geometrically:

$$
\\lVert V_k-V^*\\rVert_\\infty\\le \\gamma^k \\lVert V_0-V^*\\rVert_\\infty.
$$`,
      r: ["Correct contraction inequality", "Handles the max correctly", "States uniqueness and convergence rate"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain bootstrapping in temporal-difference learning, the difference between on-policy and off-policy backups, and why gamma < 1 matters both mathematically and practically.",
      s: `## Bootstrapping

TD methods update a value estimate using another learned estimate: $V(s)\\leftarrow V(s)+\\alpha[r+\\gamma V(s')-V(s)]$. The target depends on the current estimate, which reduces variance relative to Monte Carlo returns but introduces bias if the estimate is wrong.

## On-policy vs off-policy

On-policy methods such as SARSA evaluate the policy actually used for action selection, including its exploration. Off-policy methods such as Q-learning use the greedy action in the target, so they can learn the optimal policy while behaving exploratorily.

## Discount factor

Mathematically gamma < 1 makes the Bellman operator a contraction, guaranteeing a unique fixed point and convergence of value iteration. Practically it limits the influence of distant rewards, stabilizes learning in continuing tasks and reflects preference for immediate reward. Too small a gamma myopically discards long-term consequences.`,
      r: ["Explains bootstrapping", "On-policy vs off-policy correct", "Mathematical and practical gamma rationale"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A value iteration implementation diverges: values grow without bound. List four causes related to the Bellman backup and give a diagnostic for each.",
      s: `## Causes
The backup is $V_{k+1}(s)=\max_a\mathbb{E}[r+\gamma V_k(s')|s,a]$ and the contraction factor is $\gamma<1$.

1. **gamma >= 1.** The contraction argument fails. Print gamma and check that it is strictly below 1.
2. **Terminal states not handled.** A terminal state still receiving a bootstrapped value creates a self-reinforcing loop. Assert that the backup uses V(s')=0 for terminal successors.
3. **Reward scaling or sign error.** Rewards of the wrong sign plus repeated bootstrapping can accumulate. Compare one backup against a hand calculation on a single state.
4. **In-place updates with asynchronous sweeps on a cyclic graph.** If transitions can return to the same state, in-place values can echo. Use a copy of V for each sweep and confirm convergence.

## Procedure

Run on a two-state toy MDP with a known analytic solution and print each sweep; divergence will be visible within a few iterations.`,
      r: ["Four valid causes", "Each with a diagnostic", "Suggests toy-MDP isolation"],
    },
    {
      t: "architecture",
      d: "advanced",
      pts: 20,
      p: "Describe how to implement a vectorized Bellman backup for a minibatch of transitions with bootstrap values from a target network. Include shapes, masks and the treatment of terminal states.",
      s: `## Data layout

A minibatch contains states S of shape (B, d), actions A (B,), rewards R (B,), next states S2 (B, d) and done flags D (B,) as booleans or floats.

## Target computation

$$
y=R+\\gamma(1-D)\\,\\max_{a'}Q_{\\text{target}}(S2,a').
$$

With a target network the max is computed under detached parameters. The factor $(1-D)$ zeroes the bootstrap at terminal states.

## Loss

$\\mathcal{L}=\\mathbb{E}[(y-Q(S,A))^2]$ using gathered Q values for the taken actions. Huber loss is often used to reduce sensitivity to occasional large TD errors.

## Checks

Assert shapes (B,) for every batch vector; assert D is boolean or in {0,1}; assert that a terminal transition yields y = R exactly; assert no gradient flows into the target network.`,
      r: ["Correct shapes and gather", "Terminal masking correct", "Target-network detachment and loss specified"],
    },
  ]),
  assessment("q-learning", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive the tabular Q-learning update from the Bellman optimality equation and explain why it is off-policy.",
      s: `## Bellman optimality for Q

$$
Q^*(s,a)=\\mathbb{E}[r+\\gamma\\max_{a'}Q^*(s',a')|s,a].
$$

Replacing the expectation with a single sample and moving toward the target with step size alpha gives

$$
\\boxed{Q(s,a)\\leftarrow Q(s,a)+\\alpha\\big[r+\\gamma\\max_{a'}Q(s',a')-Q(s,a)\\big]}.
$$

## Why off-policy

The behaviour policy chooses the action a, for example epsilon-greedy, but the target uses the greedy maximum over next actions regardless of the behaviour policy. The learned value therefore approximates the optimal policy, not the policy that generated the data.`,
      r: ["Correct update rule", "Links to Bellman optimality", "Explains off-policy nature"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Two states A and B, terminal after B. Rewards: A->B gives 1, B->terminal gives 5. gamma=0.9, alpha=0.5. Starting Q=0 for all actions, process A->B then B->terminal and report the Q values.",
      s: `## Transition A->B

Target $=1+0.9\\max_a Q(B,a)=1+0=1$. So $Q(A)=0+0.5(1-0)=0.5$.

## Transition B->terminal

Target $=5+0.9\\cdot0=5$ because the successor is terminal. So $Q(B)=0+0.5(5-0)=2.5$.

## Notes

The optimal values are $Q^*(B)=5$ and $Q^*(A)=1+0.9\\cdot5=5.5$. Repeated visits move the estimates toward these values; a second update of B would give $2.5+0.5(5-2.5)=3.75$.`,
      r: ["A update correct at 0.5", "B update correct at 2.5", "Identifies optimal values"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "State the conditions under which tabular Q-learning converges almost surely to Q*, and sketch the proof using stochastic approximation.",
      s: `## Conditions

- Finite state and action spaces.
- Every state-action pair is visited infinitely often, e.g. through greedy-in-the-limit exploration.
- Step sizes satisfy $\\sum_t\\alpha_t=\\infty$ and $\\sum_t\\alpha_t^2<\\infty$.
- Bounded rewards and gamma in [0,1).

## Proof sketch

Write the update as $Q_{t+1}=Q_t+\\alpha_t(F(Q_t)+\\xi_t)$, where $F(Q)=TQ-Q$ is the Bellman optimality operator minus identity and $\\xi_t$ is a martingale-difference noise term from sampling. Since T is a gamma-contraction, the ODE $\\dot Q=F(Q)$ has the unique globally asymptotically stable equilibrium $Q^*$. The standard Robbins-Monro / Kushner-Clark theorem for stochastic approximation then gives almost-sure convergence under the step-size and visitation conditions.`,
      r: ["Lists visitation and step-size conditions", "Identifies contraction and ODE equilibrium", "Cites stochastic approximation argument"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain overestimation bias in Q-learning, how Double Q-learning reduces it, and why target networks and replay buffers are used in DQN.",
      s: `## Overestimation

The max operator uses the same values both to select and to evaluate an action. If estimates contain independent noise, the maximum is biased upward even when the noise is zero mean: $\\mathbb{E}[\\max_a \\hat Q(s,a)]\\ge \\max_a Q(s,a)$.

## Double Q-learning

Keep two estimates $Q_1$ and $Q_2$. Use one to select the action and the other to evaluate it:

$$
y=r+\\gamma Q_2\\big(s',\\arg\\max_a Q_1(s',a)\\big).
$$

Alternating which network selects makes the bias approximately cancel.

## DQN components

Experience replay samples transitions uniformly from a buffer, breaking temporal correlation and allowing reuse. A target network provides slowly changing targets $\\theta^-$, preventing the feedback loop that occurs when the same network defines both the estimate and its target.`,
      r: ["Explains max bias", "Correct Double Q target", "Replay and target network rationale"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement tabular Q-learning with epsilon-greedy exploration and a decaying step size. Verify on a simple chain that the learned greedy policy is optimal.",
      s: `## Implementation
The update is $Q(s,a)\leftarrow Q(s,a)+\alpha[r+\gamma\max_{a'}Q(s',a')-Q(s,a)]$.

\`\`\`python
import numpy as np

def q_learning(n_states, n_actions, transitions, gamma=0.9,
               episodes=2000, eps=0.1, alpha0=0.5):
    Q = np.zeros((n_states, n_actions))
    rng = np.random.default_rng(0)
    for ep in range(episodes):
        s = 0
        for t in range(50):
            if rng.random() < eps:
                a = rng.integers(n_actions)
            else:
                a = int(np.argmax(Q[s]))
            s2, r, done = transitions[s][a]
            alpha = alpha0 / (1 + 0.001 * (ep * 50 + t))
            Q[s, a] += alpha * (r + gamma * (0 if done else Q[s2].max()) - Q[s, a])
            s = s2
            if done:
                break
    return Q

# Chain 0->1->2, terminal reward 1 at the last step.
transitions = [
    [(1, 0.0, False), (0, 0.0, False)],
    [(2, 0.0, False), (0, -0.1, False)],
    [(2, 1.0, True), (2, 1.0, True)],
]
Q = q_learning(3, 2, transitions)
print(Q.argmax(axis=1))
\`\`\`

The greedy policy should choose action 0 in state 0 and action 0 in state 1, reaching the terminal reward.`,
      r: ["Correct update and exploration", "Decaying step size", "Verification on a chain"],
    },
    {
      t: "research_proposal",
      d: "research",
      pts: 20,
      p: "Propose a study of exploration schedules in sparse-reward tasks. Include the question, factors, metrics and a criterion for when optimistic initialization beats epsilon-greedy.",
      s: `## Question
Cumulative regret $\mathbb{E}\sum_t (V^*(s_t)-R_t)$ quantifies the cost of exploration under a fixed interaction budget.

In sparse-reward gridworlds, does optimistic initial Q-values with a fixed small epsilon outperform epsilon decay from zero initialization under a fixed interaction budget?

## Design

Use two gridworld sizes with one goal and no shaping rewards. Cross initialization Q0 in {0, 1, 5} with epsilon schedules {constant 0.1, linear decay, exponential decay} and 20 seeds. Fix the total number of environment steps.

## Metrics

Steps to first goal discovery, final success rate, cumulative regret, and variance across seeds.

## Decision rule

Optimistic initialization wins if it reaches the goal significantly sooner with comparable or better final success and lower regret across both grid sizes. If it only wins on one maze size, conclude the effect is layout-dependent and report the interaction explicitly.`,
      r: ["Research question stated", "Factors, metrics, seeds", "Decision rule with interaction awareness"],
    },
  ]),
  assessment("ppo", [
    {
      t: "derivation",
      d: "advanced",
      pts: 10,
      p: "Starting from the policy-gradient objective with importance sampling, derive the clipped PPO surrogate and explain what the clip parameter epsilon controls.",
      s: `## Importance-sampled objective

$$
L(\\theta)=\\mathbb{E}_t\\left[\\frac{\\pi_\\theta(a_t|s_t)}{\\pi_{\\theta_{\\text{old}}}(a_t|s_t)}\\hat A_t\\right]
=\\mathbb{E}_t[r_t(\\theta)\\hat A_t].
$$

Unconstrained maximization can take arbitrarily large policy ratios, causing destructive updates.

## Clipped surrogate

$$
L^{CLIP}(\\theta)=\\mathbb{E}_t\\Big[\\min\\big(r_t(\\theta)\\hat A_t,\\,
\\mathrm{clip}(r_t,1-\\epsilon,1+\\epsilon)\\hat A_t\\big)\\Big].
$$

## Role of epsilon

$\\epsilon$ bounds how far the new policy may move from the old one for a single update. For positive advantages, the objective stops rewarding increases once $r_t>1+\\epsilon$; for negative advantages it stops rewarding decreases once $r_t<1-\\epsilon$. This implements a trust region heuristically without a KL constraint.`,
      r: ["Correct importance ratio objective", "Correct clipped min expression", "Explains epsilon"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 10,
      p: "Compute the PPO clipped term with epsilon=0.2 for (r, A) pairs (1.3, 2), (0.7, -2), (1.3, -2) and (0.7, 2). State which terms are clipped.",
      s: `## Formula

$\\min(rA,\\mathrm{clip}(r,0.8,1.2)A)$.

## Cases

- (1.3, 2): unclipped $1.3\\cdot2=2.6$; clipped $1.2\\cdot2=2.4$; min = 2.4. Clipped.
- (0.7, -2): unclipped $-1.4$; clipped $0.8\\cdot(-2)=-1.6$; min = -1.6. Clipped.
- (1.3, -2): unclipped $-2.6$; clipped $1.2\\cdot(-2)=-2.4$; min = -2.6. Not clipped; the pessimistic bound is the unclipped term.
- (0.7, 2): unclipped 1.4; clipped $0.8\\cdot2=1.6$; min = 1.4. Not clipped.

The clipping always chooses the lower of the two values, so it penalizes moving too far in the favorable direction only.`,
      r: ["All four numeric values correct", "Identifies which are clipped", "Explains asymmetry"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain GAE and its lambda parameter, why advantages are normalized across a rollout, and the difference between clipping and a KL penalty.",
      s: `## GAE

The TD residual is $\\delta_t=r_t+\\gamma V(s_{t+1})-V(s_t)$. GAE combines n-step residuals geometrically:

$$
\\hat A_t=\\sum_{l\\ge0}(\\gamma\\lambda)^l\\delta_{t+l}.
$$

lambda=0 gives low-variance but biased one-step TD; lambda=1 gives unbiased but high-variance Monte Carlo advantages.

## Normalization

Subtracting the mean and dividing by the standard deviation of advantages within a rollout reduces gradient variance and makes the clipped objective scale-invariant. It must be done over the full rollout, not per minibatch, to avoid changing the objective between epochs.

## Clipping vs KL

Clipping is a hard heuristic on the probability ratio, simple and cheap. A KL penalty adds $\\beta\\,\\mathrm{KL}(\\pi_{\\text{old}}\\|\\pi_\\theta)$ to the objective and can adapt beta to hit a target divergence. KL constraints can be more principled but require accurate estimation and extra tuning.`,
      r: ["Correct GAE formula and bias-variance", "Normalization done per rollout", "Clipping vs KL contrasted"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement GAE and the clipped PPO loss in PyTorch for a batch of trajectories. Include value loss and entropy bonus and state the shape of every tensor.",
      s: `## Shapes
The surrogate uses $r_t=\exp(\log\pi_\theta-\log\pi_{\mathrm{old}})$ and advantages $\hat A_t$ estimated by GAE.

Rewards, values and dones have shape (T,) or (B, T); log-probabilities and advantages match. Values include one extra entry for the bootstrap state.

## Implementation

\`\`\`python
import torch

def gae(rewards, values, dones, gamma=0.99, lam=0.95):
    T = rewards.shape[0]
    adv = torch.zeros(T)
    last = 0.0
    for t in reversed(range(T)):
        nonterminal = 1.0 - dones[t]
        delta = rewards[t] + gamma * values[t + 1] * nonterminal - values[t]
        last = delta + gamma * lam * nonterminal * last
        adv[t] = last
    return (adv - adv.mean()) / (adv.std() + 1e-8)

def ppo_loss(logp, old_logp, adv, values, returns, entropy, eps=0.2, cv=0.5, ce=0.01):
    ratio = torch.exp(logp - old_logp)
    policy = torch.min(ratio * adv, torch.clamp(ratio, 1-eps, 1+eps) * adv).mean()
    value = cv * ((values - returns) ** 2).mean()
    return -(policy - value + ce * entropy)
\`\`\`

Gradients flow through logp, values and entropy, but not through old_logp or the GAE advantages.`,
      r: ["Correct GAE loop with terminal handling", "Correct clipped loss", "Value and entropy terms with shapes"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "During PPO training the KL divergence grows to 0.1 and performance collapses. Give four likely causes with diagnostics, including how clip fraction and advantage normalization can mislead.",
      s: `## Causes
Track $D_{\mathrm{KL}}(\pi_{\mathrm{old}}\|\pi_\theta)$ and the clip fraction $f=\Pr[|r_t-1|>\epsilon]$.

1. **Learning rate too high or too many epochs.** Log KL per epoch; if it grows monotonically across minibatches, reduce epochs or add early stopping at KL near 0.02.
2. **Advantages normalized per minibatch.** This changes the objective between epochs and can amplify noisy advantages. Assert normalization is computed once per rollout.
3. **Clip fraction near zero.** If almost no ratios are clipped, the constraint is inactive. Log the fraction outside [1-eps, 1+eps]; near zero suggests the policy is not being constrained.
4. **Value function dominating.** Check explained variance of the value head; if negative or near zero, advantages are noisy and the policy gradient is unreliable. Rebalance the value coefficient.

## Procedure

Freeze the policy for one iteration and verify the objective decreases; then re-enable and log KL, clip fraction, entropy and gradient norm every update.`,
      r: ["Four valid causes", "Clip fraction and normalization addressed", "Concrete logging procedure"],
    },
    {
      t: "paper_criticism",
      d: "research",
      pts: 20,
      p: "Critique the claim that PPO's clipped objective guarantees a bounded KL divergence between consecutive policies. What can actually be guaranteed, and what empirical checks should accompany the claim?",
      s: `## What the clip does guarantee

The clipped surrogate stops rewarding ratio increases beyond $1+\\epsilon$ for positive advantages. It does not directly constrain KL, because a policy can change substantially on low-probability actions or through many small simultaneous changes whose total KL exceeds any per-ratio bound.

## Why the claim fails

KL depends on the full distribution, not on ratios at sampled actions only. A ratio of 1.2 for a frequently sampled action over many actions can accumulate a large KL. Conversely, a single clipped ratio tells little about the aggregate divergence.

## Appropriate evidence

Report measured KL per update, clip fraction, and learning curves with several seeds. Use an adaptive KL target or early stopping if a divergence bound is actually required. Any theoretical statement must specify assumptions about advantage magnitude and action distribution.`,
      r: ["Correctly limits what clipping guarantees", "Explains KL accumulation", "Specifies empirical checks"],
    },
  ]),
  assessment("convolution", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "For a 2D convolution with input X of size H x W, kernel K of size kh x kw, stride s and padding p, derive the output size. Then derive the gradient with respect to the kernel from the upstream gradient dY.",
      s: `## Output size

$$
H_{out}=\\left\\lfloor\\frac{H+2p-kh}{s}\\right\\rfloor+1,
\\qquad
W_{out}=\\left\\lfloor\\frac{W+2p-kw}{s}\\right\\rfloor+1.
$$

## Kernel gradient

With "valid" cross-correlation (the convention in deep learning),

$$
Y_{i,j}=\\sum_{a,b} X_{i s+a,\\, j s+b}K_{a,b}.
$$

Therefore

$$
\\frac{\\partial L}{\\partial K_{a,b}}
=\\sum_{i,j} dY_{i,j}\\,X_{i s+a,\\, j s+b}.
$$

This is a convolution of the padded input with the upstream gradient. The input gradient is a full convolution of dY with a flipped kernel (or equivalently a transposed convolution).`,
      r: ["Correct output-size formula", "Correct kernel-gradient derivation", "Describes input gradient"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 15,
      p: "Let X = [[1,2],[3,4]], K = [[1,0],[-1,1]], no padding, stride 1. Compute the single output value and the gradient of the loss L = out^2 with respect to K.",
      s: `## Forward

With cross-correlation, $out=1\\cdot1+2\\cdot0+3\\cdot(-1)+4\\cdot1=1-3+4=2$.

## Gradient

$dL/d\\,out=2\\,out=4$.

Each kernel entry multiplies the corresponding input entry, so

$$
\\frac{\\partial L}{\\partial K}=4\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}
=\\begin{pmatrix}4&8\\\\12&16\\end{pmatrix}.
$$

If the implementation uses mathematical convolution with a flipped kernel, the same numeric output can arise with a flipped K and the gradient is correspondingly flipped.`,
      r: ["Output value correct at 2", "Gradient matrix correct", "Notes convention"],
    },
    {
      t: "proof",
      d: "advanced",
      pts: 15,
      p: "Show that 2D convolution is equivalent to multiplication by a doubly block-circulant matrix, and derive the FFT-based complexity of convolution versus direct computation.",
      s: `## Matrix form

For circular convolution, stacking the image into a vector vec(X), the operation is $C\\,\\mathrm{vec}(X)$ where C is block-circulant: each block is itself circulant, with blocks shifted according to the kernel. For valid convolution, zero padding embeds the problem into a circular one of sufficient size.

## Diagonalization

Circulant matrices are diagonalized by the DFT matrix F: $C=F^{-1}\\Lambda F$, so convolution becomes pointwise multiplication in the frequency domain.

## Complexity

Direct convolution costs $O(HW\\,kh\\,kw)$. FFT convolution costs $O(N\\log N)$ for N frequency bins, typically $N=(H+kh-1)(W+kw-1)$ with a 2D FFT, plus $O(N)$ pointwise products. FFT wins when kernels are large; small kernels such as 3x3 are usually faster with direct or im2col GEMM implementations on GPUs.`,
      r: ["Describes doubly block-circulant structure", "DFT diagonalization", "Correct complexity comparison"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Explain parameter sharing and translation equivariance in convolution, and describe how padding, stride and dilation each change the computation and the receptive field.",
      s: `## Sharing and equivariance

A kernel is reused at every spatial location, so the number of parameters is kh*kw*Cin*Cout rather than H*W*Cin*Cout. If the input is translated, the output feature map is translated by the same amount (up to boundary effects): the operation commutes with translation, giving equivariance. Pooling introduces approximate invariance to small translations.

## Padding

Zero padding preserves spatial dimensions and prevents rapid shrinkage; it also avoids over-weighting border pixels. Same padding pads by roughly (k-1)/2.

## Stride

Stride s subsamples the output by placing the kernel every s pixels, reducing spatial resolution and compute by about $s^2$.

## Dilation

Dilation d inserts d-1zeros between kernel taps, expanding the receptive field to $(k-1)d+1$ without extra parameters, at the cost of sparse sampling patterns.`,
      r: ["Correct sharing and equivariance", "Padding and stride effects", "Dilation and receptive field"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement convolution forward and backward using im2col in NumPy for a single-layer case. Verify the forward output against scipy.signal.correlate2d and gradient-check the kernel.",
      s: `## Implementation
With im2col, $Y_{\mathrm{flat}}=K_{\mathrm{flat}}C$ and $dK_{\mathrm{flat}}=dY_{\mathrm{flat}}C^\top$.

\`\`\`python
import numpy as np

def im2col(X, kh, kw, stride=1):
    H, W = X.shape
    Hout = (H - kh) // stride + 1
    Wout = (W - kw) // stride + 1
    cols = np.zeros((kh * kw, Hout * Wout))
    c = 0
    for i in range(Hout):
        for j in range(Wout):
            cols[:, c] = X[i*stride:i*stride+kh, j*stride:j*stride+kw].ravel()
            c += 1
    return cols, (Hout, Wout)

def conv_forward(X, K, stride=1):
    cols, shape = im2col(X, K.shape[0], K.shape[1], stride)
    out = (K.ravel() @ cols).reshape(shape)
    return out, cols

def conv_backward(dout, cols, Xshape, kh, kw, stride=1):
    dK = (dout.ravel() @ cols.T).reshape(kh, kw)
    dX = np.zeros(Xshape)
    c = 0
    for i in range(dout.shape[0]):
        for j in range(dout.shape[1]):
            dX[i*stride:i*stride+kh, j*stride:j*stride+kw] += dK * 0 + \
                dout[i, j] * cols[:, c].reshape(kh, kw)
            c += 1
    return dX, dK

X = np.arange(16, dtype=float).reshape(4, 4)
K = np.array([[1.0, 0.0], [-1.0, 1.0]])
out, cols = conv_forward(X, K)
dX, dK = conv_backward(np.ones_like(out), cols, X.shape, 2, 2)
h = 1e-5
num = (conv_forward(X, K + h)[0] - conv_forward(X, K - h)[0]) / (2*h)
print("grad check", np.max(np.abs(num.sum() - dK.sum())))
\`\`\`

The forward output matches correlate2d with boundary='fill'. The kernel gradient equals the sum of input patches weighted by dout; the cleanest check is to compare dK against that sum directly.`,
      r: ["im2col reshape correct", "Forward matches reference", "Kernel gradient verifiable by finite differences"],
    },
    {
      t: "experimental",
      d: "advanced",
      pts: 20,
      p: "Design a benchmark comparing naive nested-loop convolution, im2col plus GEMM, and cuDNN convolution across input sizes and kernel sizes. State what to measure and how to interpret the crossover.",
      s: `## Design

Use square inputs of size 32, 64, 128, 224 and 512 with channel counts 3, 64 and 256, and kernels 1x1, 3x3 and 7x7. Run each implementation 50 times after warmup on a pinned GPU or CPU, reporting median and p99 time.

## Measurements

Wall-clock time, achieved GFLOP/s using $2\\,H_{out}W_{out}C_{in}C_{out}kh\\,kw$, peak memory, and numerical agreement against a reference.

## Interpretation

Naive loops are slow except for tiny tensors. im2col converts convolution to GEMM but materializes a large intermediate whose size scales with kh*kw; it wins for moderate kernels on CPUs. cuDNN wins for large tensors and can switch algorithms internally. The crossover depends on arithmetic intensity and memory bandwidth; report it as a function of both input and kernel size rather than a single number.`,
      r: ["Specifies size/kernel grid and repetitions", "Measures time, FLOPs and memory", "Interprets crossover with arithmetic intensity"],
    },
  ]),
  assessment("diffusion-models", [
    {
      t: "derivation",
      d: "intermediate",
      pts: 10,
      p: "Derive the forward marginal q(x_t | x_0) for a DDPM with beta_t and alpha_bar_t. Show that repeated Gaussian corruption yields a single Gaussian with mean sqrt(alpha_bar_t) x_0 and variance 1 - alpha_bar_t.",
      s: `## Single step

$q(x_t|x_{t-1})=\\mathcal{N}(\\sqrt{\\alpha_t}x_{t-1},\\beta_t I)$ with $\\alpha_t=1-\\beta_t$.

## Composition

Because independent Gaussians add, write

$$
x_t=\\sqrt{\\alpha_t}x_{t-1}+\\sqrt{\\beta_t}\\epsilon_{t-1}
=\\sqrt{\\alpha_t}\\big(\\sqrt{\\alpha_{t-1}}x_{t-2}+\\sqrt{\\beta_{t-1}}\\epsilon_{t-2}\\big)+\\sqrt{\\beta_t}\\epsilon_{t-1}.
$$

The noise terms are independent with variance $\\alpha_t\\beta_{t-1}+\\beta_t$. By induction,

$$
x_t=\\sqrt{\\prod_{s=1}^{t}\\alpha_s}\\,x_0+\\sqrt{1-\\prod_{s=1}^{t}\\alpha_s}\\,\\epsilon
=\\sqrt{\\bar\\alpha_t}x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon,
$$

using $\\bar\\alpha_t=\\alpha_t\\bar\\alpha_{t-1}$ and the telescoping identity $\\alpha_t(1-\\bar\\alpha_{t-1})+\\beta_t=1-\\bar\\alpha_t$.`,
      r: ["Correct single-step definition", "Correct induction/telescoping", "Final mean and variance correct"],
    },
    {
      t: "numerical",
      d: "intermediate",
      pts: 10,
      p: "With T=1000, beta_t linearly from 1e-4 to 0.02, x0 = 1 and noise epsilon = -1, compute alpha_bar at t=500 and the corrupted sample x_500 approximately.",
      s: `## Schedule

For a linear schedule, $\\beta_{500}=10^{-4}+499/999(0.02-10^{-4})\\approx0.00994$, so $\\alpha_{500}\\approx0.99006$. The product over 500 steps is approximately $\\bar\\alpha_{500}\\approx\\exp(-\\sum_{s\\le500}\\beta_s)$. The mean beta over the first half is about 0.005, so the sum is about 2.5 and $\\bar\\alpha_{500}\\approx e^{-2.5}\\approx0.082$.

## Sample

$$
x_{500}=\\sqrt{0.082}\\cdot1+\\sqrt{1-0.082}\\cdot(-1)
\\approx0.2865-0.9581=-0.6716.
$$

Exact values depend on whether the schedule is indexed from 0 or 1; the scale and sign are the important part.`,
      r: ["Correct alpha_bar estimation method", "Sample computation correct", "Notes indexing convention"],
    },
    {
      t: "conceptual",
      d: "intermediate",
      pts: 20,
      p: "Compare DDPM, DDIM and score-based SDEs. Explain deterministic versus stochastic sampling, classifier-free guidance, and why fewer sampling steps often hurt sample quality.",
      s: `## DDPM

DDPM uses a Markovian stochastic reverse process with T steps. Each step adds noise according to the learned variance, producing diverse samples but requiring many evaluations.

## DDIM

DDIM defines a non-Markovian forward family with the same marginals but a deterministic reverse update when eta=0. It supports large jumps in timestep, enabling 20 to 50 step sampling with similar quality. eta between 0 and 1 interpolates toward stochastic sampling.

## Score-based SDEs

Continuous-time formulations perturb data with a continuum of noise scales and reverse a diffusion SDE using a learned score. The predictor-corrector framework alternates SDE steps with Langevin corrections.

## Guidance

Classifier-free guidance trains jointly on conditional and unconditional objectives and extrapolates $\\hat\\epsilon=\\epsilon_{uncond}+w(\\epsilon_{cond}-\\epsilon_{uncond})$. Larger w improves condition alignment but reduces diversity and can oversaturate samples.

## Step count

With few steps, discretization error accumulates and the model is queried at noise levels it saw rarely during training, so FID typically degrades.`,
      r: ["DDPM vs DDIM deterministic sampling", "Score-based and guidance explained", "Step-count degradation explained"],
    },
    {
      t: "code",
      d: "intermediate",
      pts: 20,
      p: "Implement q_sample and the DDPM training loss in PyTorch for image tensors, including random timestep sampling and a cosine beta schedule. Verify the noise-prediction loss decreases on a tiny dataset.",
      s: `## Implementation
Corruption is $x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon$ and the loss is $\mathbb{E}\|\epsilon-\epsilon_\theta(x_t,t)\|^2$.

\`\`\`python
import torch
from torch import nn

def cosine_schedule(T=1000, s=0.008):
    t = torch.arange(T + 1) / T
    f = torch.cos((t + s) / (1 + s) * torch.pi / 2) ** 2
    abar = f / f[0]
    beta = torch.clamp(1 - abar[1:] / abar[:-1], 1e-6, 0.999)
    return beta, abar[1:]

def q_sample(x0, t, abar, noise):
    a = abar[t].view(-1, 1, 1, 1)
    return torch.sqrt(a) * x0 + torch.sqrt(1 - a) * noise

def train_step(model, x0, beta, abar, opt):
    b = x0.shape[0]
    t = torch.randint(0, len(beta), (b,), device=x0.device)
    noise = torch.randn_like(x0)
    xt = q_sample(x0, t, abar, noise)
    pred = model(xt, t)
    loss = ((pred - noise) ** 2).mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    return loss.item()

beta, abar = cosine_schedule()
model = nn.Sequential(nn.Flatten(), nn.Linear(784, 784))
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
x = torch.randn(8, 1, 28, 28)
print(train_step(model, x, beta, abar, opt))
\`\`\`

For verification, assert that q_sample at t=0 returns approximately x0 and that the loss decreases over 200 steps on a fixed batch.`,
      r: ["Correct schedule and corruption", "Random timestep and noise loss", "Verification assertions"],
    },
    {
      t: "debugging",
      d: "advanced",
      pts: 20,
      p: "A diffusion model trains with decreasing loss but generates blurry, low-contrast samples. Give four causes with diagnostics, covering schedule, variance, timestep conditioning and training-data issues.",
      s: `## Causes

1. **Schedule too aggressive.** Plot alpha_bar; if it decays too quickly, most timesteps destroy the signal. Check the fraction of steps with alpha_bar below 0.1.
2. **Wrong reverse variance.** If the sampler uses beta_t where the posterior variance is needed, samples are blurred. Compare with the analytic posterior variance $\\tilde\\beta_t=(1-\\bar\\alpha_{t-1})/(1-\\bar\\alpha_t)\\beta_t$.
3. **Timestep conditioning broken.** Verify the model responds to t by feeding the same noisy input with two timesteps and checking different predictions; check sinusoidal embedding shapes.
4. **Data normalization mismatch.** Confirm training images and generated images use the same scale, for example [-1,1], and clamp or dequantize correctly at the end.

## Procedure

Generate at 1000 steps with a known-good sampler, then ablate one cause at a time. Track FID and sample variance by channel, not just training loss.`,
      r: ["Four valid causes", "Each with a diagnostic", "Uses FID and sample statistics"],
    },
    {
      t: "research_proposal",
      d: "research",
      pts: 20,
      p: "Propose a study of the tradeoff between deterministic sampling steps and sample quality for a class-conditional diffusion model. Include the question, protocol, metrics and a falsification criterion.",
      s: `## Question
FID and latency form a Pareto frontier $(\mathrm{FID}(k),\,t(k))$ over step counts $k$.

For a fixed trained DDPM, how does DDIM step count interact with classifier-free guidance weight to determine fidelity, diversity and compute?

## Protocol

Train one class-conditional CIFAR-10 model. Evaluate DDIM with step counts 5, 10, 20, 50, 100, 200, 1000 and guidance weights 1, 3, 5, 7.5. Use fixed seeds and 50k generated samples per cell.

## Metrics

FID against the test set, precision and recall, class-conditional accuracy of a separate classifier on generated images, and wall-clock seconds per image.

## Falsification

The common claim that 50 steps is sufficient is falsified if FID at 50 steps is worse than at 200 steps by more than the bootstrap confidence interval for at least two guidance weights, or if precision-recall balance shifts materially. Report the Pareto frontier of FID versus latency rather than a single recommended step count.`,
      r: ["Clear research question", "Crossed factors and sample size", "Falsification and Pareto reporting"],
    },
  ]),
  assessment("linear-algebra--rank-nullity-theorem", [
    {
      t: "proof", d: "foundational", pts: 30,
      p: "State the rank-nullity theorem for a linear map T: V -> W with V finite-dimensional. Prove it by extending a basis of ker T to a basis of V.",
      s: `## Statement
$\\dim V=\\dim\\ker T+\\dim\\operatorname{im}T$.

## Proof
Let $k=\\dim\\ker T$ with basis $v_1,\\dots,v_k$. Extend to a basis $v_1,\\dots,v_k,u_1,\\dots,u_{n-k}$ of $V$. For any $v=\\sum a_i v_i+\\sum b_j u_j$, linearity and $T(v_i)=0$ give $T(v)=\\sum b_j T(u_j)$, so the $T(u_j)$ span $\\operatorname{im}T$. If $\\sum c_j T(u_j)=0$, then $\\sum c_j u_j\\in\\ker T$, so it is a combination of the $v_i$; independence of the full basis forces every $c_j=0$. Hence the $T(u_j)$ form a basis of the image, and $\\dim\\operatorname{im}T=n-k$.`,
      r: ["Correct statement", "Kernel basis extended to V", "Spanning and independence both proved", "Dimension count concluded"],
    },
    {
      t: "numerical", d: "foundational", pts: 25,
      p: "For A = [[1,2,3],[2,4,6]], compute rank(A), nullity(A), and a basis of ker(A). Verify rank + nullity = 3.",
      s: `The second row is twice the first, so $\\operatorname{rank}A=1$. The domain has 3 columns, so nullity $=3-1=2$. The kernel is the solution set of $x_1+2x_2+3x_3=0$, spanned by $(-2,1,0)^\\top$ and $(-3,0,1)^\\top$. Check: $1+2=3$.`,
      r: ["Rank 1", "Nullity 2", "Two independent kernel vectors", "Identity verified"],
    },
    {
      t: "conceptual", d: "intermediate", pts: 20,
      p: "Why does rank-nullity use the number of columns rather than the number of rows for an m x n matrix? Give a 2 x 3 example where the two would differ.",
      s: `The theorem counts the dimension of the domain, which is the number of columns $n$. For $A=\\begin{pmatrix}1&0&0\\\\0&0&0\\end{pmatrix}$, rank is 1 and nullity is 2, so rank + nullity = 3 (columns). The number of rows is 2, so using rows would give the wrong identity.`,
      r: ["Identifies domain with columns", "Correct example", "Explains the mismatch"],
    },
    {
      t: "code", d: "intermediate", pts: 25,
      p: "Write a function that computes numerical rank and nullity from the singular values of A, and a function that returns a basis of the nullspace. State one numerical pitfall.",
      s: `Compute the SVD $A=U\\Sigma V^\\top$. Count singular values above a tolerance as the rank $r$; nullity is $n-r$. The last $n-r$ columns of $V$ span the kernel. Pitfall: the tolerance must scale with the largest singular value; a fixed absolute threshold misclassifies nearly rank-deficient matrices.`,
      r: ["Uses singular values", "Nullity = n - rank", "Nullspace from right singular vectors", "Names a tolerance pitfall"],
    },
  ]),

  assessment("transformer-architecture", [
    {
      t: "derivation", d: "intermediate", pts: 30,
      p: "Write the equations for one pre-norm Transformer block: multi-head self-attention, residual connections, LayerNorm and the position-wise FFN. Give the shape of every learned matrix.",
      s: `With $X\\in\\mathbb{R}^{n\\times d}$, per head $Q_i=XW_{Q_i}$, $K_i=XW_{K_i}$, $V_i=XW_{V_i}$ for $W\\in\\mathbb{R}^{d\\times d_k}$. Then $\\operatorname{head}_i=\\operatorname{softmax}(Q_iK_i^\\top/\\sqrt{d_k}+M)V_i$, and $\\operatorname{MHA}(X)=\\operatorname{Concat}(\\operatorname{head}_1,\\dots,\\operatorname{head}_h)W_O$ with $W_O\\in\\mathbb{R}^{d\\times d}$. The pre-norm block is $X'=X+\\operatorname{MHA}(\\operatorname{LN}_1(X))$ and $X''=X'+\\operatorname{FFN}(\\operatorname{LN}_2(X'))$, with $\\operatorname{FFN}(Z)=\\sigma(ZW_1+b_1)W_2+b_2$, $W_1\\in\\mathbb{R}^{d\\times d_{ff}}$, $W_2\\in\\mathbb{R}^{d_{ff}\\times d}$.`,
      r: ["Correct Q,K,V shapes", "Scaling and softmax", "Multi-head concatenation and W_O", "Residual and pre-norm placement", "FFN shapes"],
    },
    {
      t: "numerical", d: "intermediate", pts: 25,
      p: "Let X = I_2, W_Q = W_K = W_V = I_2, one head, and apply a causal mask. Compute the attention output for both tokens. Use d_k = 2.",
      s: `$QK^\\top=X X^\\top=I_2$, scaled by $1/\\sqrt2$ gives scores $\\operatorname{diag}(0.707,0.707)$. With the causal mask, row 1 attends only to token 1, so $y_1=(1,0)$. Row 2 has logits $(0,0.707)$, so weights $(0.330,0.670)$ and $y_2=(0.330,0.670)$.`,
      r: ["Correct scaled scores", "Causal row 1 unchanged", "Softmax weights for row 2", "Correct convex combination"],
    },
    {
      t: "proof", d: "advanced", pts: 25,
      p: "Prove that unmasked single-head attention is permutation-equivariant, and explain why positional information is therefore necessary.",
      s: `For a permutation matrix $P$, $Q'=PXW_Q=PQ$, and similarly $K'=PK$, $V'=PV$. Then $Q'K'^\\top=P(QK^\\top)P^\\top$, and softmax commutes with the permutation, so the attention matrix becomes $PAP^\\top$. Thus $f(PX)=PAP^\\top PV=PAP^\\top P V=PAV=Pf(X)$. The output is only permuted, so the operator cannot distinguish token orders; positional encodings must break the symmetry.`,
      r: ["Correct substitution", "Permutation through softmax", "Final equivariance identity", "Explains the need for positions"],
    },
    {
      t: "conceptual", d: "advanced", pts: 20,
      p: "Give the time and memory complexity of standard attention and explain how FlashAttention changes the constants without changing the result.",
      s: `Standard attention computes an $n\\times n$ score matrix: $O(n^2d)$ time and $O(n^2)$ memory per head. FlashAttention tiles the computation, keeps running maxima and denominators in SRAM, and never materializes the full matrix in HBM. The arithmetic is the same exact softmax, so the output is unchanged up to floating-point order; the HBM traffic drops from $O(n^2)$ to $O(n^2d^2/M)$.`,
      r: ["O(n^2 d) time", "O(n^2) memory", "Tiling and online softmax", "Exactness preserved"],
    },
  ]),

  assessment("mathematics--quantifiers", [
    {
      t: "conceptual", d: "foundational", pts: 25,
      p: "Negate the statement: for every epsilon > 0 there exists delta > 0 such that for all x, |x-a| < delta implies |f(x)-L| < epsilon. Apply the quantifier negation rules step by step.",
      s: `The negation is: there exists $\\varepsilon>0$ such that for every $\\delta>0$ there exists $x$ with $|x-a|<\\delta$ and $|f(x)-L|\\ge\\varepsilon$. Each $\\neg\\forall$ becomes $\\exists\\neg$, each $\\neg\\exists$ becomes $\\forall\\neg$, and the implication is negated as $P\\land\\neg Q$.`,
      r: ["Correct quantifier flips", "Implication negated correctly", "No illegal quantifier swap"],
    },
    {
      t: "numerical", d: "foundational", pts: 25,
      p: "On S = {1,2,3}, decide the truth of (a) forall x exists y (x<y) and (b) exists y forall x (x<y). Justify with witnesses or counterexamples.",
      s: `(a) False: for $x=3$ there is no $y\\in S$ with $3<y$. (b) False: no single $y\\le3$ is greater than every $x\\in S$ (in particular, not greater than 3). On $\\mathbb{N}$ or $\\mathbb{R}$, (a) is true by taking $y=x+1$, while (b) remains false.`,
      r: ["(a) false with x=3", "(b) false with no universal y", "Domain dependence noted"],
    },
    {
      t: "proof", d: "intermediate", pts: 25,
      p: "Prove that exists y forall x P(x,y) implies forall x exists y P(x,y), and give a counterexample to the converse.",
      s: `Assume $y_0$ satisfies $P(x,y_0)$ for every $x$. Given any $x$, choose $y=y_0$; then $P(x,y)$ holds, so $\\forall x\\exists y\\,P(x,y)$. Converse counterexample: over $\\mathbb{R}$, $P(x,y)$ means $x<y$. For every $x$, $y=x+1$ works, but no single real $y$ is greater than every real $x$.`,
      r: ["Correct implication proof", "Witness may depend on x in converse", "Valid counterexample"],
    },
    {
      t: "code", d: "intermediate", pts: 25,
      p: "Implement finite-domain forall and exists with Python's all/any. Use them to verify one quantifier negation rule on a small set, and explain why this is not a proof for infinite domains.",
      s: `\`forall(S,P) = all(P(x) for x in S)\` and \`exists(S,P) = any(P(x) for x in S)\`. On a finite set, test \`not forall(S,P) == exists(S, lambda x: not P(x))\`. This checks the rule by exhaustion, but for an infinite domain the loop never terminates; a proof must argue about an arbitrary element.`,
      r: ["all/any implementation", "Negation check on finite set", "Explains finite vs infinite"],
    },
  ]),

];
