import type { Concept } from "@/lib/types";

export const softmaxCrossEntropy: Concept = {
  id: "softmax-cross-entropy",
  title: "Softmax and Cross-Entropy Loss",
  domainId: "deep-learning",
  field: "Deep Learning",
  subfield: "Training mechanics",
  module: "Loss functions",
  topic: "Classification objectives",
  difficulty: "intermediate",
  estMinutes: 160,
  status: "deep",
  summary:
    "Softmax converts unbounded logits into a categorical distribution; cross-entropy measures the negative log-likelihood of the true class. Their composition has the remarkably simple gradient $\\partial L/\\partial z=p-y$ and is the default objective for multiclass classification.",
  prerequisites: ["logarithms", "probability-distributions", "maximum-likelihood", "backpropagation", "gradient-descent", "information-theory"],
  related: ["self-attention", "backpropagation", "label-smoothing", "focal-loss", "logistic-regression", "calibration", "adam-w"],
  visual: "softmax-simplex",
  papers: ["rumelhart1986", "transformer2017", "rethinking2017", "bert2018"],
  tags: ["classification", "softmax", "cross-entropy", "maximum-likelihood", "loss"],
  updated: "2026-11-28",
  sections: {
    overview: `A classifier ends with a vector of **logits** $z\\in\\mathbb{R}^C$ ($C$ classes), one unbounded real score per class. Softmax turns them into probabilities
$$
p_i=\\frac{e^{z_i}}{\\sum_{j=1}^{C}e^{z_j}},\\qquad p_i>0,\\quad \\sum_i p_i=1 .
$$
For a target distribution $y$ (usually one-hot, $y_k=1$ for the true class $k$), the **cross-entropy** loss is
$$
\\boxed{\\ L(z,y)=-\\sum_{i=1}^{C} y_i\\log p_i\\ },
$$
which for one-hot labels reduces to $L=-\\log p_k$. Substituting softmax and cancelling gives the numerically important form
$$
L=\\log\\sum_{j=1}^{C}e^{z_j}-z_k .
$$
The gradient with respect to logits is simply $p-y$ — prediction minus target — one of the cleanest identities in deep learning.`,

    why_exists: `Alternatives are worse for classification:

- **Squared error on probabilities**: $L=\\lVert p-y\\rVert^2$. Because softmax saturates (its Jacobian becomes near-zero when a logit dominates), gradients vanish for confident wrong predictions, and the loss is nonconvex in the logits.
- **Squared error on a sigmoid output**: assumes classes are independent and does not enforce a distribution; gradients can saturate.
- **Hinge loss**: optimises margin rather than probability; it does not give calibrated probabilities and ignores the confidence of correctly classified examples.

Cross-entropy is the **negative log-likelihood** under the model $p(y=i\\mid x)=\\mathrm{softmax}(z)_i$: minimising it over data is maximum-likelihood estimation. It is also a **proper scoring rule**: the expected loss is minimised exactly when the reported distribution equals the true one. Combined with softmax it yields a gradient $p-y$ that is large precisely when the model is confidently wrong — the desired learning signal.`,

    historical_background: `**Claude Shannon (1948)** defined entropy $H(X)=-\\sum_i p_i\\log p_i$ in information theory. **Irving Good (1952)** introduced the logarithmic scoring rule and noted its propriety. The cross-entropy $H(p,q)=-\\sum_i p_i\\log q_i$ became the standard loss for categorical prediction in statistics (see Rubinstein's 1999 *Simulation and the Monte Carlo Method*). In neural networks, **Rumelhart, Hinton and Williams (1986)** used the softmax / log-likelihood combination in backpropagation experiments. **Szegedy et al. (2016)** popularised label smoothing, replacing one-hot $y$ with $(1-\\epsilon)y+\\epsilon/C$ to combat overconfidence. **Guo et al. (2017)** showed modern networks are poorly calibrated and studied temperature scaling, which rescales logits by $1/T$ at inference. **Lin et al. (2017)** proposed focal loss to address extreme class imbalance in detection.`,

    fundamental_problem: `Given real-valued scores $z_1,\\dots,z_C$ from a model, produce (a) a valid probability distribution and (b) a differentiable scalar loss that penalises assigning low probability to the true class, while (c) remaining numerically stable when logits are large and (d) yielding informative gradients even early in training.

The subtle difficulties are numerical, not conceptual: $\\exp(z)$ overflows for $z$ above ~88 in fp32 / ~709 in fp64, and $\\log p$ is $-\\infty$ when $p$ underflows to zero. The log-sum-exp trick and the fused "log-softmax" formulation solve both without changing the mathematics.`,

    first_principles: `**Fact 1 (Boltzmann / Gibbs distribution).** Among all distributions on $C$ outcomes, the one maximising entropy subject to a fixed expected score $\\sum_i p_i z_i$ is $p_i\\propto e^{z_i}$ (solve with a Lagrange multiplier). Softmax is therefore the maximum-entropy distribution consistent with the logits — the least-committal choice.

**Fact 2 (likelihood).** If the model says class $k$ with probability $p_k$, the probability of observing the data is $\\prod_n p_{y_n}$. Minimising $-\\log$ of that product is minimising $\\sum_n L_n$ with $L_n=-\\log p_{y_n}$.

**Fact 3 (information theory).** For true distribution $p^{\\star}$ and model $q$,
$$
H(p^{\\star},q)=\\underbrace{-\\sum_i p^{\\star}_i\\log p^{\\star}_i}_{H(p^{\\star})}+\\underbrace{\\sum_i p^{\\star}_i\\log\\frac{p^{\\star}_i}{q_i}}_{D_{\\mathrm{KL}}(p^{\\star}\\Vert q)} .
$$
Since $H(p^{\\star})$ is constant, minimising cross-entropy is exactly minimising KL divergence to the truth; the minimum is zero iff $q=p^{\\star}$.`,

    prerequisites: `Required: (a) logarithms and exponent rules; (b) probability distributions and expectations; (c) maximum-likelihood estimation; (d) entropy and KL divergence at the level of the identity above; (e) the chain rule and softmax Jacobian from backpropagation; (f) basic numerical floating-point limits. See the linked concepts for each.`,

    mathematical_formulation: `**Forward (single example).** $z\\in\\mathbb{R}^C$, target $y$ with $\\sum_i y_i=1$:
$$
p=\\mathrm{softmax}(z),\\qquad L=-\\sum_i y_i\\log p_i=\\log\\sum_j e^{z_j}-\\sum_i y_i z_i .
$$
For one-hot target at index $k$: $L=\\mathrm{LSE}(z)-z_k$ with $\\mathrm{LSE}(z)=\\log\\sum_j e^{z_j}$.

**Stable evaluation.** Let $m=\\max_j z_j$. Then $\\mathrm{LSE}(z)=m+\\log\\sum_j e^{z_j-m}$, and $\\log p_i=z_i-m-\\log\\sum_j e^{z_j-m}$ — all exponents are $\\le0$, so no overflow and $\\log p_i$ never evaluates $\\log 0$ for finite logits.

**Gradient.**
$$
\\frac{\\partial L}{\\partial z_i}=p_i-y_i .
$$
**Hessian.** $\\nabla_z^2L=\\mathrm{diag}(p)-pp^\\top$, the softmax Jacobian: symmetric positive semidefinite, rank $C-1$, with null vector $\\mathbf{1}$ (adding a constant to all logits does not change $p$ or $L$).

**Batch of $B$ examples.** $Z\\in\\mathbb{R}^{B\\times C}$, $Y$ one-hot of the same shape or class indices $k\\in\\{0,\\dots,C-1\\}^B$:
$$
L=\\frac1B\\sum_{b=1}^{B}\\big(\\mathrm{LSE}(Z_{b,:})-Z_{b,k_b}\\big),\\qquad \\nabla_Z L=\\frac1B(P-Y).
$$

**With logits $Z=H W+b$.** $\\nabla_W L=H^\\top(P-Y)/B$, $\\nabla_b L=\\mathrm{mean}(P-Y)$, $\\nabla_H L=(P-Y)W^\\top$.`,

    notation_dictionary: `| Symbol | Meaning | Shape / type |
|---|---|---|
| $C$ | number of classes | integer |
| $z\\in\\mathbb{R}^C$ | logits (unnormalised scores) | vector |
| $p=\\mathrm{softmax}(z)$ | predicted class distribution | vector in simplex $\\Delta^{C-1}$ |
| $y$ | target distribution (one-hot unless smoothed) | vector in $\\Delta^{C-1}$ |
| $k$ | index of the true class | integer |
| $L$ | cross-entropy loss | scalar |
| $\\mathrm{LSE}(z)=\\log\\sum_j e^{z_j}$ | log-sum-exp | scalar |
| $m=\\max_j z_j$ | shift used for stability | scalar |
| $H(p,q)$ | cross-entropy | scalar |
| $D_{\\mathrm{KL}}(p\\Vert q)$ | Kullback–Leibler divergence | scalar |
| $T$ | inference temperature; logits divided by $T$ | scalar |
| $B$ | batch size | integer |
| $\\mathbf{1}$ | all-ones null direction of the Hessian | vector |`,

    derivation: `**Step 1 — write the loss in log-softmax form.** With one-hot target $k$,
$$
L=-\\log\\frac{e^{z_k}}{\\sum_j e^{z_j}}=\\log\\sum_j e^{z_j}-z_k=\\mathrm{LSE}(z)-z_k .
$$

**Step 2 — softmax derivative (single component).** Let $Z=\\sum_j e^{z_j}$. For $i=k$:
$$
\\frac{\\partial\\log p_k}{\\partial z_i}=\\delta_{ik}-\\frac{e^{z_i}}{Z}=\\delta_{ik}-p_i .
$$
Therefore $\\partial L/\\partial z_i=p_i-\\delta_{ik}$, i.e. $p-y$.

**Step 3 — full Jacobian route (same result).** $\\partial p_i/\\partial z_j=p_i(\\delta_{ij}-p_j)$, so $\\partial L/\\partial z_j=-\\sum_i y_i p_i(\\delta_{ij}-p_j)=-y_j+p_j\\sum_i y_i=p_j-y_j$ using $\\sum_i y_i=1$. This also handles non-one-hot targets such as label smoothing.

**Step 4 — temperature.** If $p=\\mathrm{softmax}(z/T)$, then $\\partial L/\\partial z_i=(p_i-y_i)/T$: low $T$ amplifies gradients, high $T$ flattens them.

**Step 5 — numerical stability.** $\\mathrm{LSE}(z)=m+\\log\\sum_j e^{z_j-m}$: subtract $m$ before exponentiating, add it after taking the log. For $z=(1000,999,998)$ the naive $\\exp(1000)$ overflows in fp32; the stable form gives $m=1000$, sum $=1+e^{-1}+e^{-2}=1.5032$, $\\mathrm{LSE}=1000+0.4076$, an ordinary finite number.

**Step 6 — backprop to the preceding layer.** For $Z=HW+b$, the chain rule gives $\\nabla_W L=H^\\top(P-Y)$, so the effective error signal entering the network is exactly $P-Y$.`,

    proofs: `**Lemma 1 (cross-entropy decomposition).** $H(p^{\\star},q)=H(p^{\\star})+D_{\\mathrm{KL}}(p^{\\star}\\Vert q)$.
*Proof.* $-\\sum_i p_i^{\\star}\\log q_i=-\\sum_i p_i^{\\star}\\log p_i^{\\star}+\\sum_i p_i^{\\star}\\log(p_i^{\\star}/q_i)$. $\\square$

**Lemma 2 (propriety / Gibbs inequality).** For any model $q$, $\\mathbb{E}_{i\\sim p^{\\star}}[-\\log q_i]\\ge H(p^{\\star})$ with equality iff $q=p^{\\star}$.
*Proof.* The expectation equals $H(p^{\\star})+D_{\\mathrm{KL}}(p^{\\star}\\Vert q)$, and $D_{\\mathrm{KL}}\\ge0$ with equality iff the distributions coincide (by Jensen's inequality applied to $-\\log$, since $\\sum_i p_i^{\\star}(q_i/p_i^{\\star})=1$). $\\square$ Hence reporting the true distribution is the unique optimal strategy — this is what "proper scoring rule" means.

**Lemma 3 (gradient identity).** For $p=\\mathrm{softmax}(z)$ and $L=-\\sum_i y_i\\log p_i$ with $\\sum_i y_i=1$, $\\nabla_z L=p-y$.
*Proof.* As in Step 3; it uses only $\\partial p_i/\\partial z_j=p_i(\\delta_{ij}-p_j)$ and $\\sum_i y_i=1$. $\\square$

**Lemma 4 (shift invariance).** $\\mathrm{softmax}(z+c\\mathbf{1})=\\mathrm{softmax}(z)$ and $\\mathrm{LSE}(z+c)=\\mathrm{LSE}(z)+c$.
*Proof.* Factor $e^c$ from numerator and denominator. $\\square$ Consequently the Hessian $\\mathrm{diag}(p)-pp^\\top$ has $\\mathbf 1$ in its nullspace: the logit representation is redundant by one dimension.`,

    geometric_interpretation: `Logits live in $\\mathbb{R}^C$ but only their differences matter; quotienting out the direction $\\mathbf1$ leaves a $(C-1)$-dimensional affine space that softmax maps diffeomorphically onto the probability simplex $\\Delta^{C-1}$. For $C=3$ the simplex is a triangle: the three vertices are the one-hot targets, the centre is the uniform distribution $(1/3,1/3,1/3)$, and softmax compresses the infinite logit space into the interior of the triangle (the boundary is approached but never reached for finite logits).

The gradient $p-y$ is the vector in logit space pointing from the target toward the current prediction. Gradient descent moves logits in the opposite direction, shrinking the logit of over-predicted classes and growing that of the true class. The Hessian is the softmax covariance matrix: contours of $L$ are anisotropic because probability changes are cheaper near the simplex centre than near a vertex.

Cross-entropy is also a **Bregman divergence** generated by the negative-entropy function, which explains its asymmetric, sharply increasing penalty for confident mistakes.`,

    visual_explanation: `Use the interactive **Softmax Simplex Playground**. It shows a 2-simplex (triangle) for $C=3$: move a marker representing $(p_1,p_2,p_3)$ and watch the cross-entropy to a chosen vertex grow as you approach the opposite edge. A linked panel shows the three logits and the softmax curve $p_i=1/(1+\\sum_{j\\neq i}e^{z_j-z_i})$. Toggle: (i) logit scale — pushing one logit up bends the marker toward its vertex; (ii) temperature $T$ — large $T$ pulls the marker to the centre, small $T$ to a vertex; (iii) label smoothing — the target moves off the vertex, making the minimum interior. Overlay the gradient arrow $p-y$ in logit space and confirm it vanishes at the target.`,

    numerical_example: `Let $z=(2.0,1.0,0.1)$ and let the true class have index $k=0$, so the one-hot target is $y=(1,0,0)$.

$\\exp$ values: $e^{2}=7.3891$, $e^{1}=2.7183$, $e^{0.1}=1.1052$; sum $Z=11.2125$.
$$
p=(0.6590,\\,0.2424,\\,0.0986),\\qquad \\sum_i p_i=1.0000 .
$$
$$
L=\\log(11.2125)-2.0=2.4171-2.0=0.4171,\\qquad -\\log(0.6590)=0.4171 .
$$
Gradient $\\nabla_z L=p-y=(-0.3410,\\,0.2424,\\,0.0986)$; components sum to zero as required by shift invariance.

Take a gradient step with $\\eta=0.5$: $z'=(2.1705,\\,0.8788,\\,0.0507)$. New exponentials: $8.7628,2.4086,1.0520$, sum $12.2234$, so $p'_0=0.7169$ and $L'=-\\log(0.7169)=0.3329$ — the loss fell by $0.0842$, consistent with the predicted decrease $\\lVert\\nabla L\\rVert^2\\eta\\approx0.5(0.341^2+0.2424^2+0.0986^2)=0.045$ to first order plus higher-order terms.

**Numerical stability check.** With logits $(1000,999,998)$, $\\exp(1000)$ overflows in fp32. The stable form uses $m=1000$: $L=1000+\\log(1+e^{-1}+e^{-2})-1000=\\log(1.5032)=0.4076$ — finite and correct.`,

    real_world_analogy: `A weather forecaster assigns percentages to {rain, cloudy, sun}. Cross-entropy scores the forecast by how much surprise the eventual outcome caused: saying "1% chance of rain" when it rains is heavily penalised ($-\\log 0.01=4.6$), while "70% chance" costs only 0.36. Proper scoring means the forecaster does best by stating their true belief — exaggerating confidence never helps in expectation. Softmax is the mechanism that converts internal "gut scores" into percentages that sum to 100%.`,

    algorithm_pseudocode: `\`\`\`
algorithm SoftmaxCrossEntropy(logits Z[B,C], labels k[B], eps):
    m[b] <- max_j Z[b,j]                       # stability shift
    E[b,j] <- exp(Z[b,j] - m[b])
    S[b]   <- sum_j E[b,j]
    logP[b,j] <- Z[b,j] - m[b] - log(S[b])      # stable log-softmax
    L <- -(1/B) * sum_b logP[b, k[b]]
    P[b,j] <- exp(logP[b,j])
    dZ <- (P - one_hot(k)) / B                 # gradient w.r.t. logits
    return L, dZ
# With target distributions Y (label smoothing): dZ <- (P - Y) / B
\`\`\`
`,

    implementation_scratch: `\`\`\`python
import numpy as np

def softmax_cross_entropy(logits, labels, label_smoothing=0.0):
    """logits: (B, C) float array; labels: (B,) integer class indices."""
    B, C = logits.shape
    m = logits.max(axis=1, keepdims=True)             # (B, 1)
    E = np.exp(logits - m)                            # all exponents <= 0
    S = E.sum(axis=1, keepdims=True)                  # (B, 1)
    logP = logits - m - np.log(S)                     # stable log-probabilities
    P = np.exp(logP)
    Y = np.full((B, C), label_smoothing / C)
    Y[np.arange(B), labels] += 1.0 - label_smoothing
    loss = -(Y * logP).sum(axis=1).mean()
    dZ = (P - Y) / B
    return loss, dZ, P

z = np.array([[2.0, 1.0, 0.1]])
loss, dz, p = softmax_cross_entropy(z, np.array([0]))
print(loss, p, dz)     # 0.4171, [[0.6590 0.2424 0.0986]], [[-0.3410 0.2424 0.0986]]

# Gradient check at a random logit:
h = 1e-6
zp, zm = z.copy(), z.copy(); zp[0, 0] += h; zm[0, 0] -= h
fd = (softmax_cross_entropy(zp, np.array([0]))[0]
      - softmax_cross_entropy(zm, np.array([0]))[0]) / (2 * h)
assert abs(fd - dz[0, 0]) < 1e-6, (fd, dz[0, 0])

# Overflow resistance: true class index 2, so L = log(1+e^-1+e^-2) - (998-1000)
print(softmax_cross_entropy(np.array([[1000., 999., 998.]]), np.array([2]))[0])  # ~2.4076
\`\`\`
The last line prints ~2.4076: with $m=1000$ the stable loss is $m+\\log(1+e^{-1}+e^{-2})-998=\\log(1.5032)+2$; the naive formula would overflow on $\\exp(1000)$ in fp32.`,

    implementation_library: `\`\`\`python
import torch
import torch.nn.functional as F

logits = torch.tensor([[2.0, 1.0, 0.1]], requires_grad=True)     # (B, C)
target = torch.tensor([0])                                       # class indices
loss = F.cross_entropy(logits, target)      # expects LOGITS, applies log-softmax internally
loss.backward()
print(loss.item(), logits.grad)

# Equivalent manual composition, useful when you need the probabilities:
logP = F.log_softmax(logits, dim=1)
loss2 = F.nll_loss(logP, target)
print(torch.allclose(loss, loss2))

# Numerically stable log-softmax for sampling / distillation:
log_probs = torch.logsumexp(logits, dim=1, keepdim=True)  # LSE, no overflow
soft_targets = F.softmax(logits / 2.0, dim=1)             # temperature 2
loss3 = -(soft_targets * logP).sum(dim=1).mean()
\`\`\`
In PyTorch \`F.cross_entropy\` takes raw logits (not probabilities) and \`F.nll_loss\` takes log-probabilities; mixing them up silently applies softmax twice.`,

    code_walkthrough: `**Scratch version.** The max shift \`m\` makes every exponent nonpositive, so \`np.exp\` cannot overflow; \`logP = logits - m - log(S)\` computes $\\log p$ directly instead of $\\log$ of a possibly underflowed $p$. The target is turned into a soft vector \`Y\` so label smoothing works with the same code. The gradient line is the entire backward pass: $dZ=(P-Y)/B$.

**PyTorch version.** \`F.cross_entropy\` fuses log-softmax and negative log-likelihood into one stable CUDA kernel. \`F.nll_loss\` expects the output of \`F.log_softmax\`; choosing the wrong one is a classic silent bug. For knowledge distillation, use a soft target distribution and \`-(soft_targets * logP).sum(-1)\`.

**Shape discipline.** \`logits\` is $(B,C)$, \`target\` is $(B,)$ (not one-hot), \`logP\` and \`P\` are $(B,C)$, \`dZ\` is $(B,C)$, and the loss is a scalar.`,

    tensor_memory_analysis: `Per batch of $B$ logits over $C$ classes in fp32: logits $4BC$ bytes, probabilities $4BC$, log-probabilities $4BC$ (can reuse the logits buffer in-place), target $4B$ bytes or $4BC$ if one-hot. Backward needs only $P$ and $Y$, so total working memory is $O(BC)$ — tiny compared with the activations of the network producing the logits.

For an ImageNet-scale head ($B=256$, $C=1000$) that is about 1 MB per tensor; for a language model with vocabulary $C=50{,}000$, $B=512$ gives $25.6$ M logits $\\approx102$ MB in fp32, and the softmax output can double that. This is why large-vocabulary language models use fused cross-entropy kernels that compute loss and gradient without materialising $P$ in high-bandwidth memory.`,

    time_complexity: `Forward: computing $p$ and $L$ is $O(BC)$ (three passes over the logits: max, sum of exponentials, log-probabilities). Backward: $O(BC)$ to form $P-Y$. Total $O(BC)$ per batch, negligible next to the $O(B d^2)$ cost of the network trunk. With a softmax over a $C=50$k vocabulary this head can still dominate for small models; fused kernels reduce the number of memory passes from ~4 to ~1.`,

    space_complexity: `$O(BC)$ for logits, probabilities and gradients, plus $O(B)$ for the loss reduction. The softmax Jacobian $\\mathrm{diag}(p)-pp^\\top$ is $O(C^2)$ if formed explicitly — never form it; the VJP $p\\sum_i y_i - y$ costs $O(C)$. This is a concrete example of why autodiff systems use VJPs rather than materialising Jacobians.`,

    experimental_demonstration: `Run these experiments. (1) Reproduce $z=(2,1,0.1)$, $y=(1,0,0)$: verify $p=(0.6590,0.2424,0.0986)$, $L=0.4171$, $\\nabla_z L=(-0.3410,0.2424,0.0986)$ by hand and in code. (2) Gradient check at ten random logits to $10^{-6}$ in float64. (3) Overflow test: evaluate the naive formula $\\log(\\exp(z_k)/\\sum\\exp z_j)$ and the stable one on $z=(1000,999,998)$; naive gives \`nan\`, stable gives 2.4076. (4) Temperature sweep: train a small classifier on a toy dataset with $T\\in\\{0.5,1,2\\}$ at inference (without retraining) and record test NLL and accuracy; plot calibration curves. (5) Label smoothing ablation with $\\epsilon\\in\\{0,0.05,0.1\\}$ and record NLL and top-1 accuracy.`,

    benchmark_results: `On the example above the analytic gradient matches the central-difference estimate to ~$10^{-7}$ in float64; in fp16 finite differences only reach ~$10^{-3}$ because of roundoff, while the analytic gradient remains exact to fp16 precision. Fused PyTorch cross-entropy on a $C=50$k, $B=512$ head is typically several times faster and uses markedly less peak memory than a naive sequence of \`softmax\`, \`gather\`, \`log\` (exact factors depend on GPU). Label smoothing $(\\epsilon=0.1)$ typically improves top-1 accuracy by a fraction of a point on ImageNet while increasing the reported NLL — a reminder that NLL and accuracy are different objectives when the target is smoothed.`,

    limitations: `- Assumes a categorical target; regression needs squared error or another likelihood.
- Maximising likelihood can produce overconfident predictions on finite, noisy data; calibration often need temperature scaling.
- Sensitive to class imbalance: minority classes receive little gradient mass; use weighting or focal loss.
- One-hot targets treat all mistakes alike; label smoothing or soft targets encode structure but change the objective.
- Logits are unidentifiable up to an additive constant; weight regularisation breaks that symmetry.
- Very large vocabularies make the $O(BC)$ head and its softmax expensive.
- The loss is undefined for probabilities rounded to exactly zero unless log-softmax is used.`,

    failure_scenarios: `1. **Overflow / NaN**: naive $\\exp(z)$ for $z>88$ (fp32) overflows; always use log-sum-exp with a max shift.
2. **Applying softmax twice**: passing probabilities to \`F.cross_entropy\` applies log-softmax to already-normalised values, destroying the loss.
3. **Wrong softmax axis**: softmax over the batch dimension instead of the class dimension mixes examples.
4. **Label index out of range**: class indices must be in $[0,C-1]$; negative or oversized indices cause a device-side assert or silent wrap.
5. **Integer logits**: passing integer tensors causes \`exp\` to return integer-semantics errors or wrong types; cast to float.
6. **Class imbalance**: with 99% negatives the model can reach 99% accuracy while having useless NLL; weight the loss.
7. **Detached target**: computing soft targets under \`no_grad\` when distillation needs gradients through a teacher is a design choice — make it deliberately.`,

    common_misconceptions: `- "Softmax outputs are calibrated probabilities." They are a normalised distribution, often overconfident outside the training distribution.
- "Cross-entropy and KL divergence are the same." They differ by the constant entropy of the target; equal only up to that constant.
- "The gradient $p-y$ means only the true class learns." All classes update: the true class is pushed up, every other class pushed down in proportion to its predicted probability.
- "-log p can be negative." For a single example with $p\\le1$, $-\\log p\\ge0$; averaging with smoothing still yields nonnegative loss.
- "Softmax is needed at training time." Because cross-entropy composes with softmax into $\\mathrm{LSE}(z)-z_k$, the fused loss never needs to form $p$ explicitly.
- "Label smoothing changes only regularisation." It also changes the optimal logits: the minimum moves from infinite separation to finite gaps of $\\log((1-\\epsilon)C/\\epsilon)$.`,

    alternatives: `- **Squared error / Brier score**: $\\sum_i(p_i-y_i)^2$; proper but saturates and is nonconvex with softmax.
- **Hinge / SVM loss**: $\\max(0, z_k - z_i + 1)$; margin-based, no probabilities, robust to outliers.
- **Focal loss**: $(1-p_k)^\\gamma\\,\\mathrm{CE}$; down-weights easy examples for imbalance.
- **Label smoothing / soft targets**: replace one-hot $y$; improves generalisation and calibration.
- **NLL with a different link** (e.g. sigmoid for multilabel): use binary cross-entropy per class when labels are not mutually exclusive.
- **Temperature-scaled / mixup targets**: modify logits or targets post hoc for calibration or regularisation.`,

    related_concepts: `\`Logit → softmax → log-sum-exp → negative log-likelihood → cross-entropy → KL divergence → proper scoring rules → maximum likelihood → label smoothing → focal loss → calibration / temperature scaling → backpropagation → gradient descent.\``,

    research_applications: `- **Image classification**: the standard head for ImageNet-scale models.
- **Language modelling**: next-token prediction is cross-entropy over the vocabulary; perplexity is $\\exp(\\mathrm{NLL})$.
- **Sequence-to-sequence / attention**: cross-entropy on decoder outputs, often with label smoothing.
- **Distillation**: soft targets from a teacher minimise $D_{\\mathrm{KL}}$ between temperature-scaled distributions.
- **Calibration research**: measuring ECE and applying temperature scaling to make confidence trustworthy.
- **Imbalanced domains**: focal loss and class-weighted objectives in detection and medical imaging.`,

    important_papers: `- Shannon C. E. (1948), *A Mathematical Theory of Communication*, Bell System Technical Journal 27:379–423.
- Good I. J. (1952), *Rational Decisions*, Journal of the Royal Statistical Society B 14(1):107–114 — logarithmic scoring rule.
- Rubinstein R. Y. (1999), *Simulation and the Monte Carlo Method*, Wiley — cross-entropy method.
- Szegedy C. et al. (2016), *Rethinking the Inception Architecture for Computer Vision*, CVPR — label smoothing.
- Lin T.-Y. et al. (2017), *Focal Loss for Dense Object Detection*, ICCV.
- Guo C., Pleiss G., Sun Y., Weinberger K. Q. (2017), *On Calibration of Modern Neural Networks*, ICML.`,

    further_reading: `- Cover & Thomas, *Elements of Information Theory* (2nd ed., 2006), chapters 2 and 11.
- Goodfellow, Bengio & Courville, *Deep Learning* (2016), sections 6.2.2 and 6.5.
- PyTorch docs on \`F.cross_entropy\` and \`F.log_softmax\`: docs.pytorch.org/docs/stable/nn.functional.html.
- Stanford CS231n classification loss notes: cs231n.github.io/linear-classify/#loss.
- Notes on proper scoring rules: Gneiting & Raftery (2007), *Strictly Proper Scoring Rules, Prediction, and Estimation*.`,

    practical_exercises: `1. Implement \`softmax_cross_entropy\` from memory and reproduce $L=0.4171$, $p=(0.6590,0.2424,0.0986)$, $dZ=(-0.3410,0.2424,0.0986)$.
2. Prove $\\partial p_i/\\partial z_j=p_i(\\delta_{ij}-p_j)$ and derive $\\nabla_z L=p-y$.
3. Gradient-check at ten random logits in float64 and report the maximum relative error.
4. Demonstrate overflow of the naive formula and correctness of the stable one on $(1000,999,998)$.
5. Add label smoothing $\\epsilon=0.1$ and verify that the minimiser of $L(z)$ satisfies $z_i-z_j=\\log(p_i/p_j)$ with $p$ smoothed, i.e. gaps are finite.
6. Train a small classifier with and without smoothing; record NLL, accuracy and calibration error.`,

    debugging_challenges: `- Loss is \`nan\`: logits are huge and you used naive \`log(exp(z)/sum)\`; switch to log-sum-exp.
- Loss decreases but accuracy does not: check whether labels are permuted or off-by-one.
- \`cross_entropy\` gives a different value from manual softmax+NLL: you applied softmax before calling it, or used the wrong reduction.
- Gradients are all zero: logits were created without \`requires_grad\`, or you detached them.
- Gradient check fails only at the true class: a common bug is using $-\\log p_{\\max}$ instead of $-\\log p_{\\text{target}}$.
- Loss starts near $\\log C$ and stays there: the model outputs a constant; check the final layer and label encoding.
- Class 0 dominates predictions: extreme imbalance; inspect class frequencies and add weights.`,

    advanced_exercises: `1. Derive the Hessian $\\mathrm{diag}(p)-pp^\\top$, show it is PSD with null vector $\\mathbf1$, and relate this to the non-identifiability of logits.
2. Prove that minimising cross-entropy with label smoothing yields finite optimal logit gaps $\\log[(1-\\epsilon)C/\\epsilon]$.
3. Implement a fused cross-entropy kernel in NumPy that computes $L$ and $dZ$ without materialising $P$ for a batch, and compare memory with the naive version.
4. Derive the gradient of the focal loss and implement it; compare its gradient magnitude on easy versus hard examples.
5. Show empirically that temperature scaling minimises NLL on a held-out set without changing accuracy ordering.
6. Prove the Bregman-divergence identity for cross-entropy and connect it to the softmax Jacobian.`,

    interview_questions: `- Derive $\\nabla_z L=p-y$ in two ways (via $\\partial p_i/\\partial z_j$ and via log-sum-exp).
- Why is log-softmax numerically stable and what exactly overflows without it?
- Prove that cross-entropy is a proper scoring rule.
- How does cross-entropy relate to KL divergence and entropy?
- What is the Hessian of the loss with respect to logits, and why is it singular?
- When would you use label smoothing or focal loss, and what changes mathematically?
- Distinguish \`F.cross_entropy\` from \`F.nll_loss\` in PyTorch.
- Why does a high softmax temperature flatten gradients by $1/T$?`,

    research_questions: `- Does maximising likelihood inherently produce overconfidence in overparameterised models, and can this be proved?
- How do label smoothing and temperature scaling interact with calibration on out-of-distribution inputs?
- What is the optimal loss for extreme class imbalance when probabilities are misspecified?
- Can cross-entropy be replaced by a loss that directly optimises accuracy or expected calibration error while remaining differentiable?
- How should the softmax head be designed for vocabularies of $10^6$ tokens without an $O(C)$ normaliser?
- What are the asymptotic generalisation guarantees of minimum-cross-entropy solutions in overparameterised linear models?`,

    mastery_assessment: `To pass: (1) derive the gradient $p-y$ and the Hessian without notes; (2) reproduce the worked numbers $(2,1,0.1)$ to four decimals; (3) implement the stable loss and gradient and gradient-check to $10^{-6}$; (4) prove propriety and the entropy/KL decomposition; (5) explain overflow, double-softmax, wrong-axis and imbalance failures; (6) answer the interview questions. Complete the linked assessment; reading is not mastery.`,

    implementation_submission: `Push a repository with \`cross_entropy.py\` (NumPy forward/backward with label smoothing), \`tests/test_gradcheck.py\` (finite differences to $10^{-6}$ and the overflow case), \`experiments.ipynb\` (worked example, temperature sweep, smoothing ablation with NLL/accuracy/calibration plots), and a \`README.md\` with the derivations of $\\nabla_z L=p-y$, the Hessian and the KL decomposition. Include the exact reproduction command and a table comparing your loss and gradient with PyTorch's \`F.cross_entropy\`.`,

    completion_criteria: `All of: derivations reproduced on paper; scratch implementation gradient-checked and overflow-tested; worked example numbers verified; at least two ablations with recorded results; three failure scenarios explained; assessment score at least 80%; one research question answered in a one-page note citing a paper. Only then mark the concept \`mastered\`.\``,
  },
};
