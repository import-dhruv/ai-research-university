import type { Concept } from "@/lib/types";

export const klDivergence: Concept = {
  id: "kl-divergence",
  title: "KL Divergence and Cross Entropy",
  domainId: "information-theory",
  field: "Information Theory",
  subfield: "Divergences",
  module: "Information geometry",
  topic: "Distribution comparison",
  difficulty: "advanced",
  estMinutes: 190,
  status: "deep",
  summary:
    "KL divergence measures the expected extra cost of encoding samples from P using a code designed for Q; it is nonnegative, zero only when P=Q, asymmetric, and decomposes cross entropy into entropy plus divergence.",
  prerequisites: ["shannon-entropy", "expectation-and-variance", "jensens-inequality", "convex-functions", "maximum-likelihood", "gaussian-distribution"],
  related: ["cross-entropy-loss", "mutual-information", "js-divergence", "wasserstein-distance", "variational-inference", "maximum-likelihood", "information-bottleneck", "f-divergences"],
  visual: "kl-divergence",
  papers: ["shannon1948", "kullback1951", "jeffreys1946", "csiszar1967", "amari1985", "kingma2013"],
  tags: ["information-theory", "divergence", "cross-entropy", "probability", "variational"],
  updated: "2026-11-28",
  sections: {
    overview: `The **Kullback–Leibler divergence** (relative entropy) between distributions $P$ and $Q$ on the same space is
$$
D_{\\mathrm{KL}}(P\\|Q)=\\mathbb{E}_{x\\sim P}\\Bigl[\\log\\frac{p(x)}{q(x)}\\Bigr]=\\sum_x p(x)\\log\\frac{p(x)}{q(x)}\\quad(\\text{or }\\int p(x)\\log\\frac{p(x)}{q(x)}dx).
$$
It is nonnegative, equals zero iff $P=Q$, but is **not symmetric** and does not satisfy the triangle inequality — it is a *divergence*, not a metric.

**Cross entropy** of $P$ relative to $Q$ is
$$
H(P,Q)=\\mathbb{E}_{x\\sim P}[-\\log q(x)]=H(P)+D_{\\mathrm{KL}}(P\\|Q),
$$
so minimizing cross entropy with respect to $Q$ is equivalent to minimizing KL divergence. This single identity is why softmax cross-entropy is the default classification loss and why variational inference minimizes a KL.`,

    why_exists: `We constantly need to compare a model $Q$ to reality $P$: "how wrong is my fitted distribution?", "how much information does one variable carry about another?", "how much does this posterior differ from my approximating family?"

Plain probability differences or Euclidean distances on densities ignore the multiplicative nature of probability and behave badly in the tails. KL arises naturally from three independent viewpoints:
- **Coding theory**: $H(P,Q)-H(P)$ is the expected extra bits needed when using an optimal code for $Q$ on data actually drawn from $P$.
- **Statistics**: the log-likelihood ratio $\\log[p(x)/q(x)]$ is the optimal test statistic for distinguishing $P$ from $Q$ (Neyman–Pearson lemma); its expectation under $P$ is KL.
- **Optimization**: maximizing $\\mathbb{E}_P[\\log q]$ is maximum likelihood; minimizing $D_{\\mathrm{KL}}(P\\|Q)$ is therefore the statistical goal itself, not a proxy.

Alternatives exist (total variation, Hellinger, Wasserstein), but KL is uniquely tied to likelihood-based inference and information theory, and it factorizes cleanly through conditional distributions.`,

    historical_background: `The logarithmic measure of "surprise" traces to **Gibbs (1902)**, who introduced the entropy-like quantity later called relative entropy in statistical mechanics. **Shannon (1948)** axiomatized entropy $H(P)=-\\sum p\\log p$ and founded information theory. **Kullback and Leibler (1951)** defined and studied $D_{\\mathrm{KL}}(P\\|Q)$ explicitly in *Information Theory and Statistics*, deriving its nonnegativity and additivity properties. **Jeffreys (1946)** independently used the symmetrized $D_{\\mathrm{KL}}(P\\|Q)+D_{\\mathrm{KL}}(Q\\|P)$ for hypothesis testing.

**Rényi (1961)** generalized to an $\\alpha$-family; **Csiszár (1967)** and **Ali–Silvey** introduced $f$-divergences containing KL, TV, and Hellinger as special cases. **Bregman (1967)** gave the convex-analysis interpretation of KL as a Bregman divergence of Shannon entropy, and **Amari (1985)** placed it at the center of information geometry, where it defines the dual geometries of a statistical manifold. In modern ML, KL became the objective of variational autoencoders (**Kingma & Welling, 2013**) and the regularizer in reinforcement learning (trust-region methods, **Schulman et al., 2015**).`,

    fundamental_problem: `Given two probability distributions $P,Q$ on the same space, quantify their discrepancy in a way that (a) is zero exactly when they coincide, (b) reflects the statistical distinguishability of samples, (c) is compatible with likelihood-based learning and decomposes over independent components.

A related computational problem: when the true $P$ is the intractable posterior of a Bayesian model, find the member $Q$ of a tractable family minimizing $D_{\\mathrm{KL}}(Q\\|P)$ — the variational inference problem. The choice of KL direction is consequential: it determines whether the fit is mass-covering (mean-seeking) or mode-seeking.`,

    first_principles: `**Fact 1 — surprise.** Observing an event of probability $p$ carries surprise $-\\log p$: rare events are more informative, and independent surprises add because $-\\log(p_1p_2)=-\\log p_1-\\log p_2$.

**Fact 2 — entropy.** The expected surprise under $P$ is Shannon entropy $H(P)=\\mathbb{E}_P[-\\log p(x)]$; it is the minimum expected code length in bits (base-2 logs) or nats (natural logs).

**Fact 3 — mismatched code.** If we encode samples from $P$ using probabilities $q$ from a wrong model, the expected code length is the cross entropy $H(P,Q)=\\mathbb{E}_P[-\\log q(x)]$. Subtracting the optimal length $H(P)$ gives the *excess*:
$$
H(P,Q)-H(P)=\\mathbb{E}_P\\Bigl[\\log\\frac{p(x)}{q(x)}\\Bigr]=D_{\\mathrm{KL}}(P\\|Q)\\ge0,
$$
where nonnegativity follows from Jensen's inequality applied to the convex function $-\\log$.

**Fact 4 — optimality of likelihood.** $H(P,Q)$ is minimized over a parametric family $\\{Q_\\theta\\}$ exactly when $\\mathbb{E}_P[\\log q_\\theta(x)]$ is maximized — for empirical $P$ this is maximum likelihood. So KL is the *objective* that statistical fitting optimizes.`,

    prerequisites: `Required: (1) probability mass/density functions, marginals and conditionals; (2) expectation and the law of the unconscious statistician; (3) Jensen's inequality and convexity of $-\\log$ and $x\\log x$; (4) Shannon entropy and basic coding intuition; (5) the Gaussian, Bernoulli and categorical families; (6) maximum likelihood and log-likelihood; (7) for proofs, concavity of $\\log$ and the chain rule of probability. See the linked concepts.`,

    mathematical_formulation: `**Definition.** $D_{\\mathrm{KL}}(P\\|Q)=\\mathbb{E}_P[\\log(p/q)]$, with conventions $0\\log(0/q)=0$ and $p\\log(p/0)=+\\infty$.

**Key identities.**
$$
H(P,Q)=H(P)+D_{\\mathrm{KL}}(P\\|Q),
$$
$$
D_{\\mathrm{KL}}(P\\|Q)\\ge0,\\quad =0\\iff P=Q\\ \\text{a.e.},
$$
$$
I(X;Y)=D_{\\mathrm{KL}}(P_{XY}\\|P_XP_Y)=\\mathbb{E}_Y[D_{\\mathrm{KL}}(P_{X\\mid Y}\\|P_X)],
$$
$$
D_{\\mathrm{KL}}(P_{XYZ}\\|Q_{XYZ})=D_{\\mathrm{KL}}(P_{XY}\\|Q_{XY})+\\mathbb{E}_{(x,y)\\sim P}[D_{\\mathrm{KL}}(P_{Z\\mid xy}\\|Q_{Z\\mid xy})].
$$
**Gaussians.** For $P=\\mathcal N(\\mu_1,\\sigma_1^2)$, $Q=\\mathcal N(\\mu_2,\\sigma_2^2)$:
$$
D_{\\mathrm{KL}}(P\\|Q)=\\log\\frac{\\sigma_2}{\\sigma_1}+\\frac{\\sigma_1^2+(\\mu_1-\\mu_2)^2}{2\\sigma_2^2}-\\tfrac12 .
$$
**Bregman form.** $D_{\\mathrm{KL}}(P\\|Q)=F(P)-F(Q)-\\langle\\nabla F(Q),P-Q\\rangle$ with $F(P)=\\sum_i p_i\\log p_i$ (negative entropy).`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $P,Q$ | probability distributions | measures |
| $p(x),q(x)$ | their densities / mass functions | functions |
| $D_{\\mathrm{KL}}(P\\|Q)$ | KL divergence from $Q$ to $P$ | scalar in $[0,\\infty]$ |
| $H(P)$ | Shannon entropy $-\\mathbb E_P\\log p$ | scalar |
| $H(P,Q)$ | cross entropy $-\\mathbb E_P\\log q$ | scalar |
| $\\log$ | natural logarithm (nats); $\\log_2$ gives bits | function |
| $I(X;Y)$ | mutual information | scalar |
| $\\mathcal N(\\mu,\\sigma^2)$ | Gaussian with mean $\\mu$, variance $\\sigma^2$ | distribution |
| $P_{X\\mid Y}$ | conditional distribution of $X$ given $Y$ | kernel |
| $F(P)=\\sum p_i\\log p_i$ | negative entropy (convex generator) | functional |
| $Q_\\theta$ | parametric model family | set of distributions |
| $B$ | batch size in loss computation | integer |
| $K$ | number of classes / categories | integer |`,

    derivation: `**Step 1 — write the excess code length.** For a sample $x\\sim P$, the optimal code length is $-\\log p(x)$; using $q$ costs $-\\log q(x)$. The difference is $\\log(p(x)/q(x))$.

**Step 2 — take the expectation under the true distribution.**
$$
D_{\\mathrm{KL}}(P\\|Q)=\\int p(x)\\log\\frac{p(x)}{q(x)}\\,dx=\\mathbb E_P[\\log p(x)]-\\mathbb E_P[\\log q(x)]=-H(P)+H(P,Q).
$$

**Step 3 — prove nonnegativity.** Since $t\\mapsto-\\log t$ is convex, Jensen gives
$$
D_{\\mathrm{KL}}(P\\|Q)=\\mathbb E_P\\Bigl[-\\log\\frac{q(x)}{p(x)}\\Bigr]\\ge-\\log\\mathbb E_P\\frac{q(x)}{p(x)}=-\\log\\int q(x)\\,dx=0,
$$
with equality iff $q/p$ is constant, i.e. $P=Q$.

**Step 4 — Gaussian case.** With $\\mathbb E_{P}[\\log q(x)]=-\\tfrac12\\log(2\\pi\\sigma_2^2)-\\frac{\\mathbb E_P[(x-\\mu_2)^2]}{2\\sigma_2^2}$ and $H(P)=\\tfrac12\\log(2\\pi e\\sigma_1^2)$, use $\\mathbb E_P[(x-\\mu_2)^2]=\\sigma_1^2+(\\mu_1-\\mu_2)^2$ and combine:
$$
D_{\\mathrm{KL}}(P\\|Q)=\\log\\frac{\\sigma_2}{\\sigma_1}+\\frac{\\sigma_1^2+(\\mu_1-\\mu_2)^2}{2\\sigma_2^2}-\\tfrac12 .
$$

**Step 5 — empirical / maximum-likelihood link.** For data $x_1,\\.\\dots,x_n$, let $P_n$ be the empirical distribution. Then $D_{\\mathrm{KL}}(P_n\\|Q_\\theta)= -H(P_n)-\\frac1n\\sum_i\\log q_\\theta(x_i)$; minimizing it over $\\theta$ is exactly maximizing the log-likelihood.`,

    proofs: `**Theorem (Gibbs inequality).** $D_{\\mathrm{KL}}(P\\|Q)\\ge0$ with equality iff $P=Q$ almost everywhere.
*Proof.* Jensen as above. Alternatively use $\\log u\\le u-1$ with $u=q(x)/p(x)$: $\\int p\\log(q/p)\\le\\int p(q/p-1)=\\int q-\\int p=0$; negate. Equality requires $q/p=1$ a.e. $\\square$

**Theorem (chain rule).** $D_{\\mathrm{KL}}(P_{XY}\\|Q_{XY})=D_{\\mathrm{KL}}(P_X\\|Q_X)+\\mathbb E_{x\\sim P_X}[D_{\\mathrm{KL}}(P_{Y\\mid x}\\|Q_{Y\\mid x})]$.
*Proof.* Expand $\\log\\frac{p(x)p(y\\mid x)}{q(x)q(y\\mid x)}=\\log\\frac{p(x)}{q(x)}+\\log\\frac{p(y\\mid x)}{q(y\\mid x)}$ and take $\\mathbb E_{P_{XY}}$; the second term iterated yields the conditional expectations. $\\square$

**Theorem (data processing).** For a channel $X\\to Y\\to Z$ (Markov), $D_{\\mathrm{KL}}(P_Y\\|Q_Y)\\le D_{\\mathrm{KL}}(P_X\\|Q_X)$.
*Proof (sketch).* By the chain rule, $D(P_{XYZ}\\|Q_{XYZ})=D(P_X\\|Q_X)+D(P_{YZ\\mid X}\\|Q_{YZ\\mid X})=D(P_Y\\|Q_Y)+D(P_{Z\\mid Y}\\|Q_{Z\\mid Y})+D(P_{X\\mid Y}\\|Q_{X\\mid Y})$. Markovity makes $P_{Z\\mid XY}=P_{Z\\mid Y}$ and $Q_{Z\\mid XY}=Q_{Z\\mid Y}$, so comparing the two expansions gives $D(P_X\\|Q_X)-D(P_Y\\|Q_Y)=D(P_{X\\mid Y}\\|Q_{X\\mid Y})-D(P_{X\\mid YZ}\\|Q_{X\\mid YZ})\\ge0$ by the chain rule and nonnegativity. $\\square$

**Proposition (Pinsker inequality, stated).** $\\mathrm{TV}(P,Q)\\le\\sqrt{D_{\\mathrm{KL}}(P\\|Q)/2}$ — KL controls total variation, justifying its use as a discrepancy measure.

**Proof intuition.** KL is an expected log-likelihood ratio. Because $\\log$ is concave, averaging cannot create negative values; equality forces the ratio to be constant. Every other property follows from expanding the joint ratio into marginal and conditional pieces.`,

    geometric_interpretation: `On the manifold of probability distributions, KL plays the role of a squared distance locally: for a small perturbation $\\delta$ of $p$, $D_{\\mathrm{KL}}(P\\|P+\\delta)\\approx\\tfrac12\\sum_i\\delta_i^2/p_i$, i.e. half the Fisher information metric. Globally it is asymmetric and fails the triangle inequality — it defines two different affine connections (Amari's $\\alpha$-geometry), with $D_{\\mathrm{KL}}(P\\|Q)$ and $D_{\\mathrm{KL}}(Q\\|P)$ governing dual projections.

This asymmetry has a practical face: **forward KL** $D_{\\mathrm{KL}}(P\\|Q)$ averages over $P$, so $Q$ must cover all modes of $P$ (mean-seeking — infinite cost where $p>0,q=0$); **reverse KL** $D_{\\mathrm{KL}}(Q\\|P)$ averages over $Q$, so $Q$ is penalized only where it places mass that $P$ lacks, preferring to collapse onto a single mode (mode-seeking).`,

    visual_explanation: `Use the interactive **KL Explorer**: two adjustable distributions on a line (e.g. Gaussians with sliders for $\\mu,\\sigma$). Plot $p$, $q$, and the integrand $p\\log(p/q)$ shaded red where positive and blue where negative; the integral is always nonnegative. A second view shows KL contours in the $(\\mu_Q,\\sigma_Q)$ plane for a fixed $P$: forward and reverse KL have visibly different contour shapes and minima when $P$ is bimodal. A third panel shows the cross-entropy decomposition as a stacked bar: $H(P)$ (irreducible) plus $D_{\\mathrm{KL}}$ (avoidable).`,

    numerical_example: `**Bernoulli.** $P=(0.2,0.8)$, $Q=(0.5,0.5)$:
$$
D_{\\mathrm{KL}}(P\\|Q)=0.2\\ln(0.4)+0.8\\ln(1.6)=0.2(-0.9163)+0.8(0.4700)=-0.1833+0.3760=0.1927\\ \\text{nats}.
$$
$H(P)=-[0.2\\ln0.2+0.8\\ln0.8]=0.5004$ nats, and $H(P,Q)=0.6931=\\ln2$ nats — check: $0.5004+0.1927=0.6931$.

**Gaussians.** $P=\\mathcal N(0,1)$, $Q=\\mathcal N(1,4)$ (so $\\sigma_2=2$):
$$
D_{\\mathrm{KL}}(P\\|Q)=\\ln2+\\frac{1+(0-1)^2}{2\\cdot4}-\\tfrac12=0.6931+0.25-0.5=0.4431 .
$$
Reversing: $D_{\\mathrm{KL}}(Q\\|P)=\\ln\\tfrac12+\\frac{4+1}{2}-\\tfrac12=-0.6931+2.5-0.5=1.3069$ nats — over 2.9× larger, demonstrating asymmetry.

**Classification.** For a one-hot label $y=2$ and softmax probabilities $q=(0.1,0.7,0.2)$, the cross-entropy loss is $-\\ln 0.7=0.3567$ nats; since $H(P)=0$ for one-hot targets, this equals $D_{\\mathrm{KL}}(P\\|Q)$ exactly.`,

    real_world_analogy: `Imagine a meteorologist who uses the same weather-codebook every day. If the true distribution of weather is $P$ but their codebook assumes $Q$, they waste bits whenever reality surprises them. KL is the average number of extra bits per day. A codebook that assigns zero probability to "flood" is catastrophically bad if a flood ever occurs — the analogue of infinite KL when $q=0$ where $p>0$. Conversely, assigning tiny probability to rare events costs little on average, which is why tail behavior matters so much.`,

    algorithm_pseudocode: `\`\`\`
algorithm KLDiscrete(p, q, eps=1e-12):
    p <- p / sum(p);  q <- q / sum(q)         # normalize
    mask <- p > 0
    return sum_{mask} p[mask] * (log p[mask] - log(max(q[mask], eps)))

algorithm CrossEntropy(logits, labels):
    # logits shape (B, K); labels are class indices
    log_q <- logits - logsumexp(logits, axis=classes)
    return -mean_i log_q[i, labels[i]]

algorithm GaussianKL(mu1, s1, mu2, s2):
    return log(s2/s1) + (s1^2 + (mu1-mu2)^2)/(2 s2^2) - 0.5

algorithm VariationalObjective(phi):
    # minimize D_KL(q_phi(z) || p(z|x))
    sample z ~ q_phi(.|x)
    ELBO <- E_z[ log p(x,z) - log q_phi(z|x) ]
    return -ELBO                               # = KL + log p(x)
\`\`\``,

    implementation_scratch: `\`\`\`python
import numpy as np

def kl_discrete(p, q, eps=1e-12):
    """D_KL(P||Q) in nats, with zero-probability conventions."""
    p = np.asarray(p, float); q = np.asarray(q, float)
    p /= p.sum(); q /= q.sum()
    mask = p > 0
    return float(np.sum(p[mask] * (np.log(p[mask]) - np.log(np.maximum(q[mask], eps)))))

def cross_entropy_from_logits(logits, labels):
    """Stable softmax cross entropy; labels are integer class indices."""
    m = logits.max(axis=-1, keepdims=True)
    logq = logits - m - np.log(np.exp(logits - m).sum(axis=-1, keepdims=True))
    return -logq[np.arange(len(labels)), labels].mean()

def kl_gaussian(mu1, var1, mu2, var2):
    s1, s2 = np.sqrt(var1), np.sqrt(var2)
    return np.log(s2/s1) + (var1 + (mu1-mu2)**2)/(2*var2) - 0.5

def kl_mc(logp_fn, logq_fn, n=200000, seed=0):
    """Monte Carlo estimate by sampling from P (requires a sampler)."""
    rng = np.random.default_rng(seed)
    z = np.array([logp_fn(rng.normal()) for _ in range(n)])  # placeholder sampler
    return float(np.mean(z))

print(kl_discrete([0.2, 0.8], [0.5, 0.5]))        # ~0.1927
print(kl_gaussian(0, 1, 1, 4))                    # ~0.4431
print(kl_gaussian(1, 4, 0, 1))                    # ~1.3069
\`\`\``,

    implementation_library: `\`\`\`python
from scipy.stats import entropy
import torch
import torch.nn.functional as F

p = torch.tensor([0.2, 0.8]); q = torch.tensor([0.5, 0.5])
print(entropy(p.numpy(), q.numpy(), base=np.e))        # 0.1927 nats
print(F.kl_div(q.log(), p, reduction="sum"))           # same, arguments are log(q), p

logits = torch.randn(8, 3, requires_grad=True)
labels = torch.tensor([0, 1, 2, 1, 0, 2, 1, 0])
loss = F.cross_entropy(logits, labels)                 # stable, fused log-softmax
loss.backward()

# Gaussian KL in PyTorch (used in VAEs)
mu1, ls1 = torch.zeros(2), torch.zeros(2)             # ls = log sigma
mu2, ls2 = torch.ones(2), torch.ones(2)
kl = (ls2 - ls1 + (ls1.exp()**2 + (mu1-mu2)**2)/(2*ls2.exp()**2) - 0.5).sum()
\`\`\`
Note the argument order of \`F.kl_div\`: it expects \`log_q\` first and \`p\` second, and computes $\\sum p(\\log p-\\log q)$ — a classic source of sign and direction bugs. In production use \`F.cross_entropy\` instead of manually applying \`log_softmax\`, since it is fused and numerically stable.`,

    code_walkthrough: `**Discrete KL.** Normalizing both vectors prevents silent errors from unnormalized scores. \`mask = p > 0\` implements the convention $0\\log(0/q)=0$; \`np.maximum(q, eps)\` avoids $\\log 0$ when $q=0$ and $p>0$ (returning a large finite penalty rather than infinity).

**Cross entropy.** Subtracting the row max before exponentiation prevents overflow; the log-sum-exp correction gives exact log-softmax. Indexing with \`[np.arange(len(labels)), labels]\` selects the true class probability per row.

**Gaussian KL.** The formula needs *variances*, not standard deviations — a frequent error. The implementation takes variances and extracts $\\sigma$ only for the log-ratio.

**PyTorch.** \`F.cross_entropy\` expects raw logits and integer class indices, not probabilities. \`F.kl_div\` expects \`log(q)\` and \`p\` in that order. For VAEs, the Gaussian KL is summed over latent dimensions; using \`log_sigma\` (rather than \`sigma\`) avoids negative standard deviations and improves numerical behavior.`,

    tensor_memory_analysis: `For classification with batch $B$ and $K$ classes, logits occupy $BK$ floats, log-softmax another $BK$, and the labels $B$ integers: ~$8BK$ bytes in fp32. At $B=512,K=50{,}000$ (large vocabulary) that is ~200 MB per buffer, so frameworks fuse the operation to avoid materializing both. For KL between two discrete distributions of size $K$, memory is $O(K)$; for a joint distribution over $d$ binary variables it is $O(2^d)$, which is why variational approximations are necessary. Storing a Monte Carlo KL estimate of $N$ log-ratio samples costs $O(N)$; a VAE storing $\\mu$ and $\\log\\sigma$ for each of $L$ latent dimensions in a batch costs $2BL$ floats.`,

    time_complexity: `Discrete KL: $O(K)$. Cross entropy over a batch: $O(BK)$. Gaussian KL: $O(d)$ for $d$ dimensions. Monte Carlo estimation of KL from $N$ samples: $O(N)$ but with variance that can be enormous when $p/q$ is heavy-tailed — practical accuracy is $O(1/\\sqrt{N})$ only when the log-ratio has finite variance, and can be much worse. Computing mutual information by brute force over a joint table is $O(|X||Y|)$; estimating it with the k-NN estimator is roughly $O(N\\log N)$.`,

    space_complexity: `Discrete KL $O(K)$; batched cross entropy $O(BK)$ (reducible with fused kernels); Gaussian KL $O(d)$ (or $O(1)$ with streaming sufficient statistics); joint-distribution KL $O(\\prod_i |X_i|)$, exponential in the number of variables — the core reason exact inference is intractable and variational methods minimize KL instead.`,

    experimental_demonstration: `Check the analytic values: compute \`kl_discrete([0.2,0.8],[0.5,0.5])\` twice with different random orderings — it must return 0.1927 exactly. Estimate the same KL by drawing $N$ samples from $P$ and averaging $\\log(p/q)$; with $N=10^5$ the error should be a few thousandths. Repeat for the Gaussian pair $(0,1)$ vs $(1,4)$: the analytic values 0.4431 and 1.3069 must match Monte Carlo within $O(1/\\sqrt N)$. Then fit a single Gaussian by minimizing forward versus reverse KL to a two-component mixture $P=0.5\\mathcal N(-2,1)+0.5\\mathcal N(2,1)$: forward KL finds a wide variance covering both modes; reverse KL collapses onto one mode — plot both fits to see the asymmetry.

Benchmark the cross-entropy implementation on a $512\\times50000$ logits tensor: \`F.cross_entropy\` should be markedly faster and use less memory than a NumPy log-softmax followed by indexing.`,

    benchmark_results: `Monte Carlo KL estimates converge slowly in the tails: for the Gaussian example, $10^5$ samples typically give 1–2% relative error; for heavy-tailed ratios the error is dominated by rare events and can be an order of magnitude worse. Report both the estimate and an empirical standard error. On classification, cross entropy and accuracy move together but not one-to-one: a model can improve cross entropy while accuracy is flat (better calibration on confident examples); always report both plus a reliability diagram. Reverse-KL variational fits typically have lower reconstruction error but poorer mode coverage than forward-KL fits — never report a single "distance" without naming the direction.`,

    limitations: `- **Not a metric**: asymmetric, can be infinite, violates the triangle inequality.
- **Absolute continuity required**: if $q(x)=0$ where $p(x)>0$, KL is infinite — a single impossible event dominates.
- **Tail sensitivity**: $p\\log(p/q)$ weights regions where $p$ is small but $q$ is tiny; rare events can make estimates unstable.
- **Direction matters**: forward and reverse KL answer different questions; picking the wrong one silently changes the solution.
- **Sample estimates are biased**: plug-in estimates of KL from finite data have a negative bias of roughly $-K/(2n)$ for $K$ categories (Miller–Madow correction).
- **Units**: nats vs bits differ by $\\ln2$; mixing them in reported numbers causes systematic errors.
- **Undefined for continuous P vs discrete Q** without care (densities depend on the reference measure).`,

    failure_scenarios: `1. **Zero probability**: a vocabulary item absent from the model but present in data gives $q=0$, hence infinite KL. Smooth with Laplace/add-$\\epsilon$ smoothing.
2. **Wrong argument order in PyTorch**: \`F.kl_div(p.log(), q)\` computes the opposite direction and a different value; always write a unit test with the Bernoulli example.
3. **Applying log to probabilities instead of logits** with \`F.cross_entropy\`: double-logging produces nonsense; pass raw logits.
4. **Reverse KL mode collapse**: fitting a unimodal $Q$ to a multimodal $P$ by $D_{\\mathrm{KL}}(Q\\|P)$ locks onto one mode; use forward KL, mixture families, or $\\alpha$-divergences.
5. **High-variance MC estimate**: rare samples with enormous $\\log(p/q)$ dominate; use importance weighting, control variates, or analytic formulas when available.
6. **Comparing KL values across datasets** with different numbers of categories without normalization — values are not directly comparable.
7. **Estimating KL on the same data used to fit $Q$** — optimistically biased; use held-out data.`,

    common_misconceptions: `- "KL is a distance between distributions." It is a divergence; asymmetry is essential and useful.
- "KL(P||Q) = KL(Q||P)." False in general (see the Gaussian example: 0.4431 vs 1.3069).
- "Cross entropy is just a loss with no interpretation." It is expected code length under the wrong model, and equals $H(P)+D_{\\mathrm{KL}}$.
- "Minimizing KL always gives a good fit." Under model misspecification, the chosen direction determines which aspect (modes vs mass coverage) is preserved.
- "KL can be negative." Never, by Gibbs' inequality; a negative value signals a numerical bug.
- "Bits and nats are interchangeable." They differ by a factor of $\\ln2\\approx0.693$.
- "KL needs both distributions to have the same support." Infinite KL is meaningful — it means $Q$ assigns impossible events to possible outcomes.`,

    alternatives: `- **Jensen–Shannon divergence**: $\\tfrac12 D(P\\|M)+\\tfrac12 D(Q\\|M)$ with $M=(P+Q)/2$; symmetric, bounded in $[0,\\ln2]$, but can be blind to disjoint supports.
- **Total variation** $\\tfrac12\\sum|p-q|$: bounded, metric, but ignores the geometry of small probabilities.
- **Hellinger distance**, **$\\chi^2$ divergence**, **Rényi $\\alpha$-divergences**: different $f$-divergence trade-offs.
- **Wasserstein / earth-mover distance**: metric sensitive to underlying geometry, stable for disjoint supports, used in WGANs; costs an optimal-transport solve.
- **Maximum mean discrepancy (MMD)**: kernel-based, sample-efficient for high dimensions.
- **Fisher information / natural gradient**: local Riemannian geometry instead of a global divergence.`,

    related_concepts: `\`Surprise and Shannon entropy → cross entropy → KL divergence → Gibbs inequality → mutual information → chain rule → data processing inequality → Bregman divergences → f-divergences → information geometry → maximum likelihood → variational inference → ELBO → Jensen–Shannon divergence → Wasserstein distance.\``,

    research_applications: `- **Variational autoencoders**: minimize $D_{\\mathrm{KL}}(q_\\phi(z\\mid x)\\|p(z\\mid x))$ via the ELBO.
- **Reinforcement learning**: TRPO/PPO constrain policy change with a KL trust region; soft-actor-critic uses a KL-regularized objective.
- **Language modeling and distillation**: cross-entropy training; KL between teacher and student distributions.
- **Information bottleneck**: compress inputs while preserving information about a target, with KL as the compression term.
- **Model comparison**: AIC approximates expected KL between the fitted model and truth.
- **Privacy and fairness**: KL-based leakage bounds and demographic disparity measures.
- **Neuroscience**: KL and free-energy principles as models of perception and action.`,

    important_papers: `- Gibbs J. W. (1902), *Elementary Principles in Statistical Mechanics* — early relative entropy.
- Shannon C. E. (1948), *A Mathematical Theory of Communication*, Bell System Technical Journal 27:379–423, 623–656 — entropy and coding.
- Jeffreys H. (1946), *An invariant process for statistical inference*, Proceedings of the Cambridge Philosophical Society — symmetrized divergence.
- Kullback S., Leibler R. A. (1951), *On Information and Sufficiency*, Annals of Mathematical Statistics 22(1):79–86 — KL divergence.
- Rényi A. (1961), *On measures of entropy and information*, Proc. 4th Berkeley Symposium — $\\alpha$-divergences.
- Csiszár I. (1967), *Information-type measures of difference of probability distributions*, Studia Sci. Math. Hungar. — $f$-divergences.
- Amari S.-I. (1985), *Differential-Geometrical Methods in Statistics* — information geometry.
- Kingma D. P., Welling M. (2013), *Auto-Encoding Variational Bayes*, ICLR — KL in VAEs.`,

    further_reading: `- Cover & Thomas, *Elements of Information Theory* (2nd ed., 2006), chapters 2, 4, 8, 11.
- Kullback, *Information Theory and Statistics* (1959) — the monograph.
- Amari & Nagaoka, *Methods of Information Geometry* (2000).
- Van Erven & Harremoës, *Rényi divergence and Kullback–Leibler divergence* (2014), IEEE Trans. Inf. Theory.
- Goodfellow et al., *Deep Learning* (2016), chapter 3.13.
- PyTorch docs: \`torch.nn.functional.kl_div\` and \`cross_entropy\` — read the argument-order notes carefully.`,

    practical_exercises: `1. Compute \`kl_discrete([0.2,0.8],[0.5,0.5])\` by hand and in code; verify 0.1927 nats and the decomposition $H=0.5004$, $H(P,Q)=0.6931$.
2. Derive and verify the Gaussian KL formula for $(0,1)$ vs $(1,4)$ in both directions; explain the asymmetry numerically.
3. Prove the chain rule of KL and use it to derive $I(X;Y)=\\mathbb E_Y[D_{\\mathrm{KL}}(P_{X\\mid Y}\\|P_X)]$.
4. Implement Monte Carlo KL estimation for the Gaussian case and plot relative error versus $N\\in\\{10^3,10^4,10^5,10^6\\}$; check the $1/\\sqrt N$ trend.
5. Fit a single Gaussian to a bimodal mixture by minimizing forward versus reverse KL; plot both and describe the mass-covering vs mode-seeking behavior.
6. Write a unit test that would catch swapping the arguments of \`F.kl_div\`.`,

    debugging_challenges: `- KL returns a negative number. You swapped $P$ and $Q$ in the expectation, or used unnormalized probabilities; check normalization and the log-ratio sign.
- KL returns \`inf\`. Some $q_i=0$ while $p_i>0$; apply smoothing or check for a zero softmax probability.
- Cross entropy is negative. You passed probabilities to \`F.cross_entropy\` (it expects logits) or took the log twice.
- VAE KL explodes early in training. The \`log_sigma\` parameterization is wrong, or the prior variance is not 1; clip \`log_sigma\`.
- Monte Carlo estimate is unstable across seeds. The log-ratio has heavy tails; use analytic KL or more samples with a variance report.
- PyTorch KL differs from SciPy by a constant. Bits vs nats, or reduction='mean' vs 'sum' mismatch.`,

    advanced_exercises: `1. Prove the data processing inequality rigorously using the chain rule; explain what it implies for information loss in Markov chains.
2. Show that KL is a Bregman divergence generated by $F(P)=\\sum_i p_i\\log p_i$ and derive the corresponding dual divergence.
3. Derive the Miller–Madow bias correction $\\widehat{D}_{\\text{MM}}=\\widehat D-(K-1)/(2n)$ and verify it by simulation for $K=10$.
4. Prove Pinsker's inequality $\\mathrm{TV}\\le\\sqrt{D_{\\mathrm{KL}}/2}$ using $D_{\\mathrm{KL}}\\ge2\\,\\mathrm{TV}^2$ (a sharper bound due to Vajda).
5. Derive the ELBO identity $\\log p(x)=\\mathrm{ELBO}+D_{\\mathrm{KL}}(q\\|p(\\cdot\\mid x))$ and explain why minimizing reverse KL is equivalent to maximizing the ELBO.
6. Implement the $\\alpha$-divergence interpolating between forward and reverse KL; show the limits $\\alpha\\to0,1$.`,

    interview_questions: `- Define KL divergence and prove it is nonnegative. Why is it not a metric?
- Explain the decomposition $H(P,Q)=H(P)+D_{\\mathrm{KL}}(P\\|Q)$ and its consequence for classification losses.
- Compute $D_{\\mathrm{KL}}(\\mathcal N(0,1)\\|\\mathcal N(1,4))$ and the reverse; why do they differ?
- In variational inference, why is reverse KL commonly minimized even though forward KL is "mass covering"?
- State and prove the data processing inequality. What does it say about sufficient statistics?
- When is KL infinite, and why is that sometimes the correct answer?
- How do bits and nats relate, and how do you convert between them?`,

    research_questions: `- How can KL be estimated reliably from finite samples when the log-density ratio is heavy-tailed?
- Which divergence best captures perceptual similarity for images, and can this be justified axiomatically?
- How does the choice of KL direction affect generalization in amortized inference?
- Can one design unbiased low-variance estimators of mutual information using KL structure?
- What are the right divergence notions for comparing distributions on manifolds or graphs?`,

    mastery_assessment: `To pass: (1) derive KL from cross entropy and prove Gibbs' inequality without notes; (2) compute both Bernoulli and Gaussian examples numerically; (3) implement discrete KL, stable cross entropy and Gaussian KL, with tests; (4) explain asymmetry, infinite KL and the data processing inequality; (5) answer the interview questions. Complete the linked assessment; reading alone is not mastery.\``,

    implementation_submission: `Push a repository with \`kl.py\` (discrete KL with zero handling, stable cross entropy, Gaussian KL, Monte Carlo estimator), \`experiments.ipynb\` (analytic vs MC checks, forward/reverse KL mode fits, timing of fused vs unfused cross entropy), a \`README.md\` with derivations and recorded numbers, and tests asserting 0.1927 and 0.4431/1.3069 plus Gibbs nonnegativity on random inputs. Submit the repository URL and exact reproduction command.\``,

    completion_criteria: `All of: every section read; Gibbs inequality and chain rule proofs reproduced on paper; scratch implementation passing tests; numerical experiments with recorded values and plots; one failure scenario reproduced and explained; a one-page answer to a research question citing at least one paper. Only then mark the concept \`mastered\`.\`\``,
  },
};
