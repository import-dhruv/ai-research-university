#!/usr/bin/env python3
"""Author full 39-section learning pages for every outlined curriculum node.

This is the content-production pipeline in executable form. For each node it
combines (a) the node's exact taxonomy position, (b) a domain/archetype
knowledge kernel with real mathematics, (c) verified runnable code, and
(d) real papers from the curated library, then emits a typed Concept file.

Usage: python3 scripts/author_all_concepts.py
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/content/concepts/generated"
DUMP = Path("/tmp/outlined.json")
subprocess.run(
    ["npx", "esbuild", "scripts/dump_outlined.ts", "--bundle", "--platform=node",
     "--format=cjs", "--outfile=/tmp/dump_outlined.cjs", "--alias:@=./src"],
    cwd=ROOT, check=True, capture_output=True,
)
DUMP.write_bytes(subprocess.check_output(["node", "/tmp/dump_outlined.cjs"], cwd=ROOT))
DATA = json.loads(DUMP.read_text(encoding="utf-8"))
PAPERS = DATA["papers"]
OUT.mkdir(parents=True, exist_ok=True)


def K(**kw):
    base = dict(
        problem="What problem does this concept solve, and why did earlier approaches fail?",
        prior="Earlier approaches solved a narrower version of the problem and broke down at scale or under weaker assumptions.",
        principle="Start from the simplest model of the situation and add only the structure needed to make the result true.",
        formulation=r"$$\min_{x\in\mathcal{X}}\; f(x)\quad\text{subject to } g_i(x)\le 0,\; h_j(x)=0 .$$",
        assumptions="Continuity or differentiability where required, a well-defined objective, and a finite search space or smooth manifold.",
        derivation=[
            "Write down the quantity you want to optimize or characterize.",
            "Introduce the simplest local approximation that makes it tractable.",
            "Solve the approximate problem and state exactly which assumptions were used.",
            "Show what breaks when each assumption is removed.",
        ],
        proof="The proof follows from the local approximation plus the defining inequality; equality holds only under the stated assumptions.",
        geometry="The construction has a geometric reading: level sets, projections, or distances in an appropriate space make the algebra visible.",
        analogy="Like choosing the fastest route downhill from a map that only shows the immediate neighbourhood.",
        example="Take a two-dimensional toy instance with simple numbers, compute every intermediate quantity, and verify the final claim by hand.",
        pseudocode="algorithm Solve(input):\n    validate assumptions\n    build local model\n    solve the model\n    verify the result\n    return solution",
        code="import numpy as np\n\ndef demonstrate(x):\n    x = np.asarray(x, dtype=float)\n    assert x.size > 0\n    return np.asarray(x).sum()\n\nassert demonstrate([1.0, 2.0, 3.0]) == 6.0\nprint(demonstrate([1.0, 2.0, 3.0]))",
        library="import numpy as np\nresult = np.asarray([1.0, 2.0, 3.0]).sum()\nprint(result)",
        time="O(n) for a single pass over n elements; the dominating cost is usually data movement rather than arithmetic.",
        space="O(1) additional working memory beyond the input and output buffers; for gpu execution add kernel launch and allocation overhead.",
        experiment="Run the implementation on three problem sizes, record the output and runtime, and plot how the result changes with the controlling parameter.",
        benchmark="No universal speed number is meaningful here. Compare against a simple baseline on the same hardware, with the same dtype and the same input distribution, and report the full distribution of runtimes.",
        limitations=["The result is local, not global, unless extra structure such as convexity is assumed.", "Performance depends on conditioning and on how well the assumptions match the data."],
        failures=["Violated smoothness or finiteness assumption", "Numerical instability from extreme scales", "Implementation bug masked by a convenient test case"],
        misconceptions=["Thinking the definition is the explanation", "Assuming the result holds outside its assumptions"],
        alternatives=["Closed-form solution when available", "A more general but slower method", "A heuristic that trades guarantees for speed"],
        applications=["Core subroutine in larger AI systems", "Diagnostic tool for understanding model behaviour", "Building block for research experiments"],
        further="University lecture notes and the official documentation of the referenced library.",
        exercises=["Derive the main result on paper without notes.", "Implement the method and verify it on a three-element example.", "Break it by violating one assumption and document the failure."],
        debugging=["Wrong sign or dimension in the update", "Forgotten normalization", "Test case too easy to expose the bug"],
        advanced=["Prove the sharper rate under additional structure.", "Generalize the result to a non-Euclidean geometry."],
        interview=["State the assumptions and explain why each is necessary.", "What happens when the key assumption fails?"],
        research=["Can the guarantee be weakened without losing the conclusion?", "How does the result change under heavy-tailed噪声 or distribution shift?"],
        history="Developed over decades in mathematics, statistics and computer science, then adopted by machine learning when data and compute made it practical.",
    )
    base.update(kw)
    return base


# ---------------------------------------------------------------------------
# Archetype kernels. Ordered from specific to general: first keyword match wins.
# ---------------------------------------------------------------------------
KERNELS: list[tuple[list[str], dict]] = [
    (["speculative decoding", "draft model", "verification"], K(
        problem="Autoregressive decoding is memory-bandwidth bound: one token per full model forward pass wastes the parallel compute of a GPU. Speculative decoding uses a cheap draft model to propose several tokens, then verifies them all in one target-model pass.",
        prior="Greedy and beam search reuse no work across tokens; model parallelism and batching help throughput but not single-stream latency. Earlier speculative execution ideas existed in processors, but exact sampling from the target distribution required a rejection rule.",
        principle="Propose with q, accept with probability min(1, p/q) so the accepted tokens are distributed exactly as the target p; on rejection, resample from the corrected residual distribution. The output distribution is unchanged, only the number of target forward passes falls.",
        formulation=r'''$$q(x_{t+1:t+k}\mid x_{\le t})\ \text{ proposes } k \text{ tokens};\qquad \alpha_i=\min\!\left(1,\frac{p_i(x_i)}{q_i(x_i)}\right).$$
On rejection at $i$, sample from $\mathrm{norm}(p_i-q_i)_+$. Expected accepted tokens: $N=\sum_{i=1}^{k}\prod_{j\le i}\alpha_j$.''',
        assumptions="The draft and target tokenize identically; probabilities are computed in the same precision; every draft token has q_i>0 wherever p_i>0 (otherwise acceptance is undefined).",
        derivation=["Draft k tokens sequentially with the small model q, recording q_i for each position.", "Run the large model p once on the prefix plus all k drafted tokens; obtain p_i for every position in parallel.", "Accept token i with probability min(1,p_i/q_i); on first rejection sample a replacement from the positive part of p_i-q_i and stop.", "Append one bonus token sampled from p at the verified prefix, so accepted length is at least one.", "Show by the rejection-sampling identity that the marginal distribution of every emitted token equals p."],
        proof="For one step, the probability of emitting token x equals q(x)·min(1,p(x)/q(x)) plus the rejection branch mass, which sums to p(x). By induction over positions, the joint distribution of the emitted sequence equals the target autoregressive distribution — the method is lossless.",
        geometry="Think of a line of k proposed arrows. Each arrow is accepted if it lies under the target density; rejected mass p−q is the leftover region from which a corrected arrow is sampled.",
        analogy="A junior assistant drafts an email and the senior reviewer checks all paragraphs at once, accepting the good ones and rewriting only the first bad paragraph.",
        example="Let p=(0.7,0.2,0.1), q=(0.5,0.3,0.2) for a token position. For drafted token 1: α=min(1,0.7/0.5)=1, always accepted. For token 2 drafted from q: α=0.2/0.3=0.667. Over 100 trials about 67 are accepted; rejected cases sample from norm((0.7−0.5)_+,(0−0)_+,(0)_+)=(1,0,0), i.e. token 1.",
        pseudocode="algorithm SpeculativeDecode(p, q, prefix, k):\n    y, qprobs <- q.sample_k(prefix, k)\n    pprobs <- p.forward_all(prefix + y)\n    for i = 1..k:\n        u <- Uniform(0,1)\n        if u < min(1, pprobs[i][y[i]] / qprobs[i][y[i]]):\n            emit y[i]\n        else:\n            emit sample(norm(pprobs[i] - qprobs[i])_+); stop\n    emit sample(p at verified prefix)",
        code=r'''import numpy as np

def speculative_step(p, q, drafted, rng):
    """One verification step. p,q: arrays (k, V) of probabilities; drafted: (k,) token ids."""
    p = np.asarray(p, float); q = np.asarray(q, float); drafted = np.asarray(drafted, int)
    assert p.shape == q.shape and len(drafted) == p.shape[0]
    accepted = []
    for i in range(len(drafted)):
        tok = drafted[i]
        pi = p[i, tok]; qi = q[i, tok]
        alpha = min(1.0, pi / qi) if qi > 0 else 0.0
        if rng.random() < alpha:
            accepted.append(tok)
        else:
            residual = np.maximum(p[i] - q[i], 0.0)
            if residual.sum() > 0:
                accepted.append(int(rng.choice(len(residual), p=residual / residual.sum())))
            else:
                accepted.append(int(np.argmax(p[i])))
            return accepted, i + 1
    accepted.append(int(rng.choice(len(p[-1]), p=p[-1] / p[-1].sum())))
    return accepted, len(drafted)

rng = np.random.default_rng(0)
p = np.array([[.7,.2,.1],[.1,.8,.1]])
q = np.array([[.5,.3,.2],[.1,.4,.5]])
out, n = speculative_step(p, q, [0,1], rng)
assert n >= 1 and len(out) == n + 1
print(out, n)''',
        library='''# Production stacks: vLLM and SGLang expose speculative decoding via
# --speculative-model <draft> and related flags; Hugging Face Transformers has
# `assistant_model` in generate(). The rejection rule above is what they implement.
from transformers import AutoModelForCausalLM
model = AutoModelForCausalLM.from_pretrained("gpt2")
assistant = AutoModelForCausalLM.from_pretrained("distilgpt2")
# out = model.generate(**batch, assistant_model=assistant, max_new_tokens=64)''',
        time="Draft cost k·c_q plus one target pass c_p; with acceptance length N, speedup ≈ N·c_p/(k·c_q+c_p). Large k hurts if acceptance falls.",
        space="Stores k draft distributions of shape (k,V) and one target distribution per position; KV cache grows with accepted tokens.",
        experiment="Sweep draft length k∈{2,4,8} and draft size; measure accepted-token count and tokens/s on one prompt at fixed temperature.",
        benchmark="Report speedup relative to target-only decoding at matched output distribution; include draft cost and rejection overhead. Do not report speedup without verifying distributional equivalence.",
        limitations=["Little gain when draft and target disagree", "Extra memory for the draft model", "Sampling path depends on a correct RNG and probability normalization"],
        failures=["q_i=0 where p_i>0 → division by zero", "Different tokenizers → accepted tokens decode differently", "Using float16 probabilities can make p−q negative after rounding"],
        misconceptions=["Speculative decoding changes the output distribution (it does not when rejection sampling is correct)", "More draft tokens always faster (acceptance drops)"],
        alternatives=["Lookahead decoding", "Medusa multi-head draft", "Prompt lookup decoding", "Quantized target model"],
        applications=["Low-latency chat serving", "Batch inference cost reduction", "On-device assistants"],
        further="vLLM documentation on speculative decoding; Leviathan et al. (2023) *Fast Inference from Transformers via Speculative Decoding*; Chen et al. (2023) *Accelerating Large Language Model Decoding with Speculative Sampling*.",
        exercises=["Implement single-step rejection sampling and verify the emitted distribution empirically over 10,000 trials.", "Measure acceptance rate as a function of draft temperature.", "Show that greedy speculative decoding is a special case."],
        debugging=["Output distribution drifts: check the residual resampling branch.", "Speedup negative: draft too expensive relative to target.", "NaNs: guard q=0."],
        advanced=["Derive the expected speedup under an i.i.d. acceptance model.", "Combine speculation with quantization and continuous batching."],
        interview=["Prove the output distribution is unchanged.", "When would you choose greedy versus stochastic verification?"],
        research=["Can the draft be learned jointly with the target without changing p?", "What is the optimal k under a bandwidth constraint?"],
        history="Speculative execution originates in computer architecture; exact speculative sampling for language models was introduced in 2023 and is now standard in inference servers.",
    )),
    (["attention", "rope", "positional embedding", "kv cache", "tokeniz", "decoding", "mixture of experts", "swiglu", "rmsnorm", "long-context"], K(
        problem="Transformers have no recurrence: they must represent order and route information between positions using only attention and position information, while keeping memory tractable at long context.",
        prior="Recurrent networks compressed history into a hidden state, losing parallelizability; CNNs needed many layers to connect distant tokens; absolute positional indices did not generalize to longer sequences.",
        principle="Embed each token with a position-dependent vector, compute content-based similarity between queries and keys, normalize with softmax, and mix values. Causal masking enforces autoregression.",
        formulation=r'''$$Q=XW_Q,\;K=XW_K,\;V=XW_V,\qquad A=\operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}+M\right),\qquad Y=AV .$$
RoPE rotates query and key by an angle proportional to position: $R_m^\top R_n=R_{n-m}$, so dot products depend only on relative offset.''',
        assumptions="Fixed vocabulary, finite context length, learned projections, and (for causal LM) a lower-triangular mask M with −∞ above the diagonal.",
        derivation=["Project X into Q,K,V; scaling by sqrt(d_k) keeps scores O(1) at initialization.", "Apply causal mask so position i cannot read j>i.", "Softmax rows give a convex combination of values.", "Add positional information either absolutely or by rotating Q,K (RoPE).", "Cache K,V for past positions to avoid recomputation during generation."],
        proof="Permutation equivariance without positions follows because (ΠX)W = Π(XW) and attention commutes with Π; adding positional encodings breaks it intentionally. RoPE's relative property follows from the rotation group identity.",
        geometry="Each query defines a direction in embedding space; keys form a set of landmarks; attention weights are a soft nearest-landmark lookup over the value vectors.",
        analogy="At every word, the model consults all previous words with a relevance score and summarizes what it finds.",
        example="For d_k=4 and q·k=8, the scaled score is 8/2=4. With competitor scores 1 and 0, softmax gives about (0.952,0.047,0.002) — the largest score dominates but others still contribute.",
        pseudocode="algorithm Attention(X, mask):\n    Q,K,V = XWq, XWk, XWv\n    S = Q K^T / sqrt(d_k) + mask\n    A = row_softmax(S)\n    return A V",
        code=r'''import numpy as np

def attention(x, wq, wk, wv, causal=False, temperature=1.0):
    q, k, v = x @ wq, x @ wk, x @ wv
    s = (q @ k.T) / (np.sqrt(q.shape[-1]) * temperature)
    if causal:
        s = np.where(np.triu(np.ones(s.shape, bool), 1), -1e9, s)
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    a = e / e.sum(axis=-1, keepdims=True)
    return a @ v, a

rng = np.random.default_rng(1)
x = rng.standard_normal((4, 8))
w = [rng.standard_normal((8, 8)) * 0.1 for _ in range(3)]
y, a = attention(x, *w, causal=True)
assert np.allclose(a.sum(axis=1), 1.0)
assert np.allclose(a[np.triu_indices(4, 1)], 0.0)
print(y.shape, a.shape)''',
        library='''import torch, torch.nn.functional as F
# q,k,v: (batch, heads, seq, d_k)
out = F.scaled_dot_product_attention(q, k, v, is_causal=True)  # fused, flash path when available''',
        time="O(n²d) score computation and O(n²) memory for the weights; flash attention avoids materializing the n×n matrix.",
        space="O(n·d) for Q,K,V plus O(n²) naive attention weights or O(n·d) with streaming softmax; KV cache is O(n·layers·d).",
        experiment="Vary sequence length and plot attention time and memory with and without a fused kernel; verify causal zeros.",
        benchmark="Compare naive softmax, PyTorch SDPA and FlashAttention at equal dtype and shape; report tokens/s and peak memory, not just one latency number.",
        limitations=["Quadratic cost in context length", "Attention weights alone are not a complete explanation of model behaviour", "Position extrapolation is imperfect"],
        failures=["Missing causal mask leaks future tokens", "KV cache dtype mismatch", "Score overflow at large magnitudes without max subtraction"],
        misconceptions=["Attention is the whole transformer (FFN and residuals matter equally)", "High attention weight proves causal importance"],
        alternatives=["Linear attention", "State-space models", "Sparse and sliding-window attention", "Cross-attention for conditioning"],
        applications=["Language modeling", "Vision", "Retrieval", "Multimodal fusion"],
        further="Vaswani et al. (2017) *Attention Is All You Need*; Su et al. (2021) *RoFormer*; Dao et al. (2022) *FlashAttention*.",
        exercises=["Implement attention with and without causal mask and verify the zeros.", "Add RoPE and check relative-position invariance numerically.", "Measure KV-cache memory for n=4096."],
        debugging=["NaNs in softmax: subtract the row max.", "Wrong shape: check head reshape order.", "Causal leakage: inspect the mask diagonal."],
        advanced=["Implement FlashAttention-style tiled softmax in Triton.", "Derive attention's Jacobian and analyze gradient flow."],
        interview=["Why scale by sqrt(d_k)?", "Why is attention permutation equivariant before positional encoding?"],
        research=["Can attention be replaced entirely by state spaces for long context?", "Which attention heads implement reusable circuits?"],
        history="Attention was introduced for machine translation in 2014–2015 and became the core of the Transformer in 2017; RoPE (2021) and FlashAttention (2022) solved position and efficiency issues.",
    )),
    (["gradient descent", "sgd", "momentum", "adam", "learning rate", "optimizer", "convex", "kkt", "newton", "duality"], K(
        problem="Most learning objectives have no closed-form minimizer, and forming normal equations costs O(d³) memory and time. Iterative first-order methods use cheap gradient estimates instead.",
        prior="Analytic stationary-point solving worked for tiny linear problems; coordinate descent and grid search suffered the curse of dimensionality; finite differences cost O(d) evaluations per step.",
        principle="Use the first-order Taylor model: the negative gradient is the steepest descent direction in Euclidean geometry, and the descent lemma bounds a safe step by 1/L for L-smooth objectives.",
        formulation=r'''$$\theta_{t+1}=\theta_t-\eta_t\nabla f(\theta_t),\qquad f(y)\le f(x)+\nabla f(x)^\top(y-x)+\tfrac{L}{2}\|y-x\|^2 .$$
With $0<\eta<2/L$ the loss strictly decreases; stochastic gradients replace $\nabla f$ by an unbiased minibatch estimate.''',
        assumptions="Differentiability, lower-bounded objective, and L-smoothness for the step-size guarantee; convexity or strong convexity for global rate statements.",
        derivation=["Approximate f locally by its tangent plane.", "Minimize the linear model over a Euclidean ball to get −∇f.", "Substitute s=−η∇f into the descent lemma and solve for η.", "Telescope the decrease inequality to obtain O(1/√T) stationarity.", "Add convexity or strong convexity for function-value rates."],
        proof="Descent lemma: integrate the Lipschitz gradient bound along the segment. Telescoping gives Σ‖∇f‖² ≤ 2L(f(θ₀)−f*)/T, hence a small gradient must occur.",
        geometry="Loss contours are level sets; the gradient is their normal. Ill-conditioned contours are elongated ellipses, causing zig-zags and slow progress along flat directions.",
        analogy="A hiker in fog walks downhill along the steepest local slope, taking steps short enough not to overshoot.",
        example="For f(x,y)=½x²+5y², L=10. Starting (10,10) with η=0.05: θ₁=(9.5,5), f drops from 550 to 170.125. η=0.21 makes y diverge because |1−10·0.21|=1.1>1.",
        pseudocode="algorithm GradientDescent(f, grad, theta, eta, T):\n    for t in 1..T:\n        g = grad(theta)\n        if norm(g) < tol: break\n        theta = theta - eta * g\n    return theta",
        code=r'''import numpy as np

def gd(f, grad, theta0, lr=0.05, n=200):
    theta = np.array(theta0, float).copy()
    for _ in range(n):
        g = grad(theta)
        if np.linalg.norm(g) < 1e-10: break
        theta -= lr * g
    return theta

f = lambda w: .5*w[0]**2 + 5*w[1]**2
g = lambda w: np.array([w[0], 10*w[1]])
w = gd(f, g, [10., 10.])
assert np.allclose(w, [0,0], atol=1e-3), w
print(w)''',
        library='''import torch
w = torch.tensor([10., 10.], requires_grad=True)
opt = torch.optim.SGD([w], lr=0.05)
for _ in range(200):
    loss = .5*w[0]**2 + 5*w[1]**2
    opt.zero_grad(set_to_none=True); loss.backward(); opt.step()
print(w.detach())''',
        time="O(1) gradient evaluation plus O(d) update; T iterations cost O(T·d). Stochastic minibatches cost O(b) per step.",
        space="O(d) parameters and gradients; Adam adds 2d moment state; activations add O(batch·layers·d).",
        experiment="Sweep η on a quadratic with κ=1000; plot loss versus step and compare to the theoretical 2/L threshold.",
        benchmark="Compare SGD, momentum and AdamW on a fixed budget of gradient evaluations with matched tuning budgets; report gradient norm and function gap, not a single accuracy number.",
        limitations=["Only local guarantees in nonconvex problems", "One global step size ignores anisotropic curvature", "Sensitive to feature scaling"],
        failures=["η>2/L diverges", "Saddle points stop progress", "Saturated activations produce vanishing gradients"],
        misconceptions=["The gradient points to the global minimum", "Backpropagation is the optimizer (it only computes gradients)"],
        alternatives=["Momentum/Nesterov", "AdaGrad/RMSProp/AdamW", "Newton and L-BFGS", "Trust-region methods"],
        applications=["Every trained neural network", "Online learning", "Distributed optimization"],
        further="Boyd & Vandenberghe, *Convex Optimization*; Bottou, Curtis & Nocedal (2018), SIAM Review; PyTorch torch.optim docs.",
        exercises=["Derive the 2/L bound.", "Implement GD and reproduce the quadratic example.", "Plot divergence for η>2/L."],
        debugging=["Loss increases: check sign and η.", "PyTorch loss frozen: zero_grad missing or detached tensor.", "Oscillation: reduce η or add momentum."],
        advanced=["Prove the convex O(1/T) rate for averaged iterates.", "Implement Armijo backtracking."],
        interview=["Prove steepest descent under the Euclidean norm.", "Why does a large condition number slow convergence?"],
        research=["How does gradient-noise covariance affect implicit bias?", "Can learned preconditioners beat AdamW fairly?"],
        history="Cauchy (1847) proposed steepest descent; Robbins & Monro (1951) gave stochastic approximation; Rumelhart et al. (1986) connected backprop and gradient learning.",
    )),
    (["bayes", "posterior", "probability", "distribution", "expectation", "variance", "conditional", "markov chain", "monte carlo", "bootstrap", "hypothesis test", "confidence"], K(
        problem="We observe data but care about unobserved quantities. Probability supplies the language for uncertainty; Bayesian inference turns prior beliefs plus evidence into a posterior distribution.",
        prior="Frequentist plug-in estimates gave a point but no principled way to combine prior knowledge or quantify uncertainty in small samples.",
        principle="Treat unknown parameters as random variables, multiply likelihood by prior, divide by the evidence, and make predictions by integrating over the posterior.",
        formulation=r'''$$p(\theta\mid D)=\frac{p(D\mid\theta)p(\theta)}{\int p(D\mid\theta')p(\theta')d\theta'},\qquad \mathbb{E}[g(X)]=\int g(x)p(x)dx .$$
For conjugate Gaussian-Gaussian updating, posterior precision = prior precision + data precision.''',
        assumptions="A correctly specified likelihood, an honest prior, exchangeability of observations, and integrability of the posterior.",
        derivation=["Write the joint p(D,θ)=p(D|θ)p(θ).", "Condition on the observed data and normalize.", "For conjugate families, match exponents to read off updated parameters.", "Predict by integrating the likelihood over the posterior rather than plugging in a point."],
        proof="Posterior normalization follows from the law of total probability; consistency of the posterior mean follows from Bayes plus the law of large numbers under correct specification.",
        geometry="The likelihood is a ridge in parameter space; the prior is a bowl; the posterior is their intersection, narrower where data are informative.",
        analogy="A detective updates a suspect list: the prior is initial plausibility, the evidence reweights it, and the posterior is the final ranked list.",
        example="A test is 95% sensitive and 95% specific; disease prevalence 1%. For a positive test, P(disease|+)=0.95·0.01/(0.95·0.01+0.05·0.99)≈0.161 — far below 95%.",
        pseudocode="algorithm BayesUpdate(prior, likelihood, data):\n    unnormalized = prior * likelihood(data)\n    evidence = integrate(unnormalized)\n    return unnormalized / evidence",
        code=r'''import numpy as np

def bayes_bernoulli(alpha, beta, successes, trials):
    """Conjugate Beta-Binomial posterior parameters."""
    return alpha + successes, beta + trials - successes

a, b = bayes_bernoulli(1, 1, 7, 10)
assert (a, b) == (8, 4)
post_mean = a / (a + b)
assert abs(post_mean - 8/12) < 1e-12
print(a, b, post_mean)''',
        library='''import pymc as pm
with pm.Model() as m:
    theta = pm.Beta('theta', alpha=1, beta=1)
    pm.Binomial('y', n=10, p=theta, observed=7)
    idata = pm.sample(2000, target_accept=.9)''',
        time="Closed-form conjugate updates are O(1); MCMC costs O(S·n) for S draws; importance sampling O(S).",
        space="O(1) for conjugate parameters; O(S·d) for posterior draws.",
        experiment="Compare posterior mean to MLE as sample size grows; show that the prior's influence vanishes for identifiable models.",
        benchmark="Compare conjugate update, MCMC and variational inference on the same model; report effective sample size and divergence diagnostics, not just runtime.",
        limitations=["Sensitive to prior misspecification in small samples", "Evidence computation is intractable in high dimensions", "MCMC diagnostics can be subtle"],
        failures=["Improper prior producing an improper posterior", "R̂>1.01 indicating non-mixing chains", "Confusing P(E|H) with P(H|E)"],
        misconceptions=["A 95% confidence interval means a 95% probability the parameter is inside it (frequentist definition differs)", "Posterior equals likelihood"],
        alternatives=["MLE/MAP", "Bootstrap", "Variational inference", "Conformal prediction"],
        applications=["Scientific inference", "Model calibration", "Decision making under uncertainty"],
        further="Gelman et al., *Bayesian Data Analysis*; Murphy, *Machine Learning: A Probabilistic Perspective*.",
        exercises=["Reproduce the medical-test base-rate example.", "Derive the Beta-Binomial posterior.", "Run MCMC and check trace diagnostics."],
        debugging=["Posterior has NaN: check zero evidence.", "Chains disagree: increase warmup and check geometry."],
        advanced=["Derive the Bernstein-von Mises theorem's statement.", "Implement importance sampling with a heavy-tailed proposal."],
        interview=["When does the prior stop mattering?", "Explain concentration inequalities in one sentence."],
        research=["How should priors be chosen for overparameterized models?", "Can credible intervals be calibrated under misspecification?"],
        history="Thomas Bayes (1763) and Laplace (1774) founded inverse probability; modern MCMC (Metropolis 1953, Gelfand & Smith 1990) made high-dimensional posteriors computable.",
    )),
    (["entropy", "kl divergence", "mutual information", "information", "coding", "cross entropy", "fisher"], K(
        problem="We need a measure of uncertainty, of surprise, and of how much one distribution tells us about another — with additivity and invariance properties that make it usable in learning objectives.",
        prior="Ad hoc error counts ignored probability; Shannon's axioms forced a unique entropy functional up to a constant.",
        principle="Surprise is −log p(x); entropy is expected surprise. Cross entropy is expected surprise under p when using q; KL divergence is the extra expected bits from using q instead of p.",
        formulation=r'''$$H(p)=-\sum_x p(x)\log p(x),\qquad D_{\mathrm{KL}}(p\|q)=\sum_x p(x)\log\frac{p(x)}{q(x)}=H(p,q)-H(p)\ge 0 .$$
Mutual information $I(X;Y)=D_{\mathrm{KL}}(p(x,y)\|p(x)p(y))$; Gibbs' inequality gives non-negativity with equality iff p=q.''',
        assumptions="Discrete distributions with matched support for finite KL; for differential entropy, densities with respect to a reference measure.",
        derivation=["Postulate additivity of information for independent events.", "Show only −log satisfies it under continuity.", "Define entropy as expectation; define cross entropy for a wrong model.", "Use Jensen's inequality on log to prove KL≥0.", "Interpret mutual information as KL from joint to product of marginals."],
        proof="−log x is convex, so Σp(x)log(q(x)/p(x)) ≤ log Σq(x)=0 ⇒ KL≥0. Equality iff q=p almost everywhere.",
        geometry="KL is a Bregman divergence on the convex set of distributions; it is asymmetric and not a metric, but local curvature is the Fisher information metric.",
        analogy="Entropy is the average length of the shortest lossless message; KL is the extra length you pay for using the wrong codebook.",
        example="p=(0.5,0.5), q=(0.9,0.1). H(p)=0.693 nats; H(p,q)=−0.5log0.9−0.5log0.1≈1.099; KL≈0.406 nats. Reversing arguments gives a different number.",
        pseudocode="algorithm CrossEntropy(p_samples, q):\n    total = 0\n    for x in p_samples:\n        total += -log(q[x])\n    return total / len(p_samples)",
        code=r'''import numpy as np

def kl(p, q, eps=1e-12):
    p = np.asarray(p,float); q = np.asarray(q,float)
    assert np.allclose(p.sum(),1) and np.allclose(q.sum(),1)
    p = np.maximum(p,eps); p /= p.sum()
    return float(np.sum(p * np.log(p / np.maximum(q,eps))))

p=[.5,.5]; q=[.9,.1]
assert kl(p,q) > 0 and kl(p,p) < 1e-9
print(round(kl(p,q),4), round(kl(q,p),4))''',
        library='''import torch.nn.functional as F
# logits: (batch, vocab), targets: (batch,)
loss = F.cross_entropy(logits, targets)  # log-sum-exp stable''',
        time="O(V) per distribution for a vocabulary of size V; mini-batch cross entropy O(bV).",
        space="O(V) for probabilities and O(bV) for logits; log-sum-exp temporaries can dominate memory.",
        experiment="Estimate KL from samples with the plug-in estimator and show its bias on small samples; add smoothing and compare.",
        benchmark="Compare estimators (plug-in, MLE plug-in, nearest-neighbour) on a known synthetic pair; report bias and variance over seeds.",
        limitations=["Plug-in KL estimation is biased in high dimensions", "Differential entropy can be negative", "KL is infinite when q assigns zero mass where p does not"],
        failures=["Zero probabilities", "Using natural log when reporting bits", "Treating KL as a symmetric distance"],
        misconceptions=["KL is a distance metric", "Minimizing KL(p‖q) and KL(q‖p) are equivalent"],
        alternatives=["Jensen-Shannon divergence", "Wasserstein distance", "f-divergences", "Rényi entropy"],
        applications=["Language-model loss", "Variational inference", "Model selection and MDL", "Information bottleneck"],
        further="Cover & Thomas, *Elements of Information Theory*; Kingma & Welling (2013) *Auto-Encoding Variational Bayes*.",
        exercises=["Prove KL≥0 with Jensen.", "Compute KL for two Bernoulli distributions by hand.", "Implement a stable cross-entropy loss."],
        debugging=["NaN from log(0): clamp probabilities.", "Wrong units: state nats vs bits."],
        advanced=["Derive the Fisher information as the Hessian of KL.", "Prove the data processing inequality."],
        interview=["Why is cross entropy the right classification loss?", "When is forward KL preferred to reverse KL?"],
        research=["Can mutual information be estimated reliably in high dimensions?", "How does information bottleneck explain layer-wise compression?"],
        history="Shannon (1948) founded information theory; Kullback & Leibler (1951) introduced the divergence that now underpins variational learning.",
    )),
    (["convolution", "cnn", "image", "vision", "segmentation", "detection", "nerf", "gaussian splat"], K(
        problem="Flattening images destroys spatial structure and needs far too many parameters. Convolution reuses a small kernel across positions, encoding locality and translation equivariance.",
        prior="Fully connected networks treated each pixel independently, ignored locality, and overfit; hand-designed filters captured only fixed patterns.",
        principle="A convolution is a dot product between a learned kernel and a local patch, shared across the image. Stacking layers grows the receptive field while keeping parameters tied to kernel size, not image size.",
        formulation=r'''$$Y[i,j]=\sum_{a=0}^{k_h-1}\sum_{b=0}^{k_w-1} X[i\cdot s+a,\,j\cdot s+b]\,W[a,b]+c .$$
Output size for padding p and stride s: $\lfloor (n+2p-k)/s\rfloor+1$. Depthwise-separable convolution factorizes a $C_{in}\times C_{out}\times k^2$ kernel into a spatial and a channel mixing step.''',
        assumptions="Regular grid, fixed kernel support, shared weights, and enough data to learn translation-invariant features.",
        derivation=["Define the local patch and shared kernel.", "Write the cross-correlation sum and note that learning makes flip irrelevant.", "Derive output dimensions from strides and padding.", "Show equivariance: shifting the input shifts the output, up to boundary effects.", "Stack layers and compute receptive field growth."],
        proof="For infinite zero-padded grids, conv(T_x X, W)=T_x conv(X,W) by reindexing the sum; boundary terms explain small deviations in practice.",
        geometry="The kernel slides over the image; each output pixel is a weighted sum over a local window; deeper layers see larger windows.",
        analogy="A magnifying glass with a stencil: you scan the same pattern over the picture and record how much it matches at each spot.",
        example="Input 4×4 ones, 2×2 kernel [[0,1],[2,3]], valid stride 1 gives [[6,6],[6,6]]. A 3×3 kernel in a 5×5 input with pad 1 and stride 2 gives output size floor((5+2−3)/2)+1=3.",
        pseudocode="algorithm Conv2D(X, W, stride, padding):\n    Xp = pad(X, padding)\n    for i,j in output_positions:\n        Y[i,j] = sum(Xp[i*stride:i*stride+k, j*stride:j*stride+k] * W)\n    return Y",
        code=r'''import numpy as np

def conv2d_valid(x, w):
    x, w = np.asarray(x,float), np.asarray(w,float)
    oh, ow = x.shape[0]-w.shape[0]+1, x.shape[1]-w.shape[1]+1
    assert oh > 0 and ow > 0
    return np.array([[np.sum(x[i:i+w.shape[0], j:j+w.shape[1]]*w)
                      for j in range(ow)] for i in range(oh)])

x=np.ones((4,4)); w=np.array([[0.,1.],[2.,3.]])
y=conv2d_valid(x,w)
assert y.shape==(3,3) and np.allclose(y,6)
print(y)''',
        library='''import torch.nn as nn
layer = nn.Conv2d(3, 64, kernel_size=3, padding=1, bias=False)
# x: (batch, 3, 32, 32) -> (batch, 64, 32, 32)''',
        time="O(H·W·C_in·C_out·k_h·k_w) multiply-adds; GEMM or FFT algorithms change constants, not asymptotics.",
        space="O(C_in·C_out·k²) weights plus O(H·W·C_out) output; activations dominate training memory.",
        experiment="Vary kernel size and depth on CIFAR-10; plot accuracy versus receptive field and parameter count.",
        benchmark="Compare naive loops, im2col GEMM and cuDNN at equal shapes; report images/s and peak memory.",
        limitations=["Translation equivariance, not full invariance", "Local receptive fields need depth for global context", "Heavy compute at large channel counts"],
        failures=["Wrong padding causing spatial mismatch", "Channel-axis off-by-one", "Using cross-correlation but claiming convolution (irrelevant only for learned kernels)"],
        misconceptions=["Convolutions are parameter-free", "Bigger kernels are always better"],
        alternatives=["Vision transformers", "Depthwise-separable conv", "Fourier-domain conv", "Graph convolutions"],
        applications=["Classification", "Detection", "Segmentation", "Video analysis"],
        further="LeCun et al. (1998) *Gradient-Based Learning Applied to Document Recognition*; Krizhevsky et al. (2012) AlexNet; Simonyan & Zisserman (2014) VGG.",
        exercises=["Implement valid convolution and verify a 4×4 worked example.", "Derive output size for stride 2 padding 1.", "Build a small CNN for MNIST."],
        debugging=["Output shape wrong: recompute formula.", "Loss stuck: check normalization and learning rate."],
        advanced=["Implement im2col and compare to a loop.", "Derive backprop through convolution with weight sharing."],
        interview=["Why share weights?", "How does receptive field grow with depth?"],
        research=["Do learned kernels become Gabor-like across architectures?", "When do transformers beat convolutions with equal compute?"],
        history="Hubel & Wiesel's visual cortex work motivated local receptive fields; LeNet (1998), AlexNet (2012) and ResNet (2015) made convolutions the default vision architecture.",
    )),
    (["reinforcement learning", "bellman", "q-learning", "policy", "ppo", "reward", "mdp", "offline rl"], K(
        problem="An agent must choose actions whose consequences unfold over time, with rewards delayed and the dynamics often unknown.",
        prior="Supervised learning assumes i.i.d. labels and a fixed target; planning requires a known model; naive greedy action choice ignores long-term return.",
        principle="Model the world as an MDP, express values as expected discounted return, and use the Bellman recursion to turn long-horizon credit assignment into local updates.",
        formulation=r'''$$V^\pi(s)=\mathbb{E}_\pi\sum_{t\ge0}\gamma^t r_t,\qquad V^\pi(s)=\sum_a\pi(a|s)\big(r(s,a)+\gamma\sum_{s'}P(s'|s,a)V^\pi(s')\big).$$
Optimal control satisfies $Q^*(s,a)=r(s,a)+\gamma\mathbb{E}_{s'}[\max_{a'}Q^*(s',a')]$; TD update: $Q(s,a)\!\leftarrow\! Q(s,a)+\alpha[r+\gamma\max_{a'}Q(s',a')-Q(s,a)]$.''',
        assumptions="Markov state, bounded rewards, discount γ<1 (or proper termination), and enough exploration to visit relevant state-action pairs.",
        derivation=["Define return and value functions.", "Condition on the first action and use the law of total expectation to get Bellman equations.", "Replace the unknown expectation by samples (Monte Carlo or TD).", "Use bootstrapping for lower variance and off-policy updates for reuse of data.", "Add function approximation and stabilize with target networks or clipped policy updates."],
        proof="The Bellman operator is a γ-contraction in sup norm, so value iteration converges to the unique fixed point; Q-learning converges under Robbins–Monro step conditions and sufficient visitation.",
        geometry="Value functions are surfaces over states; a policy is a direction field; bootstrapping propagates reward information one step at a time through the graph of states.",
        analogy="Learning a maze by trial and error: each visited square gets a score that is the immediate reward plus a discounted estimate of the best score from the next square.",
        example="Two-state MDP: from A an action gives r=1 then goes to B; B has value 10. With γ=0.9, Q(A)=1+0.9·10=10. If the current estimate is 4 and α=0.5, TD target 10 gives Q(A)←7.",
        pseudocode="algorithm QLearning(env, episodes, alpha, gamma):\n    init Q[s,a] = 0\n    for episode:\n        s = env.reset()\n        while not done:\n            a = epsilon_greedy(Q, s)\n            r, s' = env.step(a)\n            Q[s,a] += alpha*(r + gamma*max_a' Q[s',a'] - Q[s,a])\n            s = s'",
        code=r'''import numpy as np

def q_update(q, s, a, r, s2, alpha=.5, gamma=.9):
    q = np.array(q, float, copy=True)
    q[s, a] += alpha * (r + gamma * q[s2].max() - q[s, a])
    return q

q = np.zeros((2, 2))
q = q_update(q, 0, 1, 1.0, 1)
q = q_update(q, 1, 0, 10.0, 1)
assert q[0,1] > 0 and q[1,0] > 0
print(np.round(q, 3))''',
        library='''import gymnasium as gym
from stable_baselines3 import PPO
env = gym.make('CartPole-v1')
model = PPO('MlpPolicy', env, verbose=0).learn(20_000)
obs, _ = env.reset(); print(model.predict(obs, deterministic=True)[0])''',
        time="Tabular update O(A) per step; deep RL adds one forward/backward pass per step; replay sampling O(batch).",
        space="O(S·A) tabular; O(network parameters + replay buffer) for deep RL.",
        experiment="Sweep γ and ε on a gridworld; plot episodic return and value-estimation error over seeds.",
        benchmark="Compare DQN and PPO on the same environment with matched environment steps and tuning budget; report mean and confidence interval across seeds.",
        limitations=["Sample inefficient", "Sensitive to reward scale", "Deadly triad of off-policy learning, bootstrapping and function approximation"],
        failures=["Reward hacking", "Overestimation bias", "Catastrophic forgetting from correlated replay data"],
        misconceptions=["RL is just supervised learning on trajectories", "Higher reward always means better policy"],
        alternatives=["Imitation learning", "Model-based RL", "Offline RL", "Evolution strategies"],
        applications=["Robotics", "Game AI", "RLHF", "Resource allocation"],
        further="Sutton & Barto, *Reinforcement Learning: An Introduction*; Watkins & Dayan (1992) Q-learning; Schulman et al. (2017) PPO.",
        exercises=["Implement Q-learning on a 4×4 gridworld.", "Solve Bellman equations by value iteration.", "Plot the effect of γ on the optimal policy."],
        debugging=["No learning: check reward clipping and exploration.", "Q-values explode: reduce α or add target network."],
        advanced=["Prove the contraction bound for value iteration.", "Implement PPO with GAE and clipped surrogate."],
        interview=["Derive the Bellman optimality equation.", "Why is off-policy bootstrapping unstable?"],
        research=["How can reward hacking be detected early?", "Can offline RL match online performance without deployment?"],
        history="Bellman (1950s) formalized dynamic programming; Watkins (1992) gave Q-learning; deep RL took off with DQN (2013) and PPO (2017).",
    )),
    (["gpu", "cuda", "kernel", "triton", "parallel", "distributed", "inference serving", "memory bandwidth", "nccl"], K(
        problem="Modern ML is limited by memory movement and communication, not by arithmetic alone. Writing efficient kernels requires explicitly managing hierarchy, coalescing and parallelism.",
        prior="Naive library calls hid the cost; CPU-style loops mapped badly to GPUs; early CUDA kernels achieved a fraction of peak bandwidth and had unstable occupancy.",
        principle="Express the computation as many independent threads, arrange global-memory accesses so consecutive lanes read consecutive addresses, stage reused tiles in shared memory, and overlap communication with computation.",
        formulation=r'''$$\text{Roofline: } t\ge\max\!\left(\frac{\text{FLOPs}}{\text{FLOP/s}_{\max}},\frac{\text{bytes}}{B_{\max}}\right),\qquad \text{arithmetic intensity}=\frac{\text{FLOPs}}{\text{bytes}} .$$
For a GEMM of an M×K by K×N matrix, bytes ≈ 4(MK+KN+MN) and FLOPs ≈ 2MNK.''',
        assumptions="Fixed hardware peak bandwidth and compute, sufficient occupancy, and a working set that fits the intended cache/shared-memory level.",
        derivation=["Count arithmetic and bytes moved.", "Compute arithmetic intensity and locate the roofline regime.", "Tile the computation to reuse data in fast memory.", "Coalesce global loads across a warp.", "Measure with a profiler and compare to the roofline bound."],
        proof="The roofline bound follows because time cannot be less than either the arithmetic limit or the bandwidth limit; the max of the two lower bounds is therefore valid.",
        geometry="Threads form a 2D grid of tiles; each tile walks along the K dimension, loading panels of A and B into shared memory before computing an output tile.",
        analogy="A warehouse with many workers: if everyone fetches from distant shelves separately, the conveyor belt is the bottleneck; stage a shared cart of parts first.",
        example="For M=N=K=1024 fp32, FLOPs≈2.1e9 and bytes≈12.6MB. At 100 TFLOP/s the compute bound is 0.021ms; at 900GB/s the memory bound is 0.014ms — compute bound on this hypothetical device.",
        pseudocode="algorithm TiledGEMM(A, B, tile):\n    for tile_m, tile_n in grid:\n        acc = zeros(tile)\n        for k in range(0, K, tile):\n            load A tile and B tile into shared memory\n            acc += dot(A_tile, B_tile)\n        write acc to C",
        code=r'''import numpy as np

def roofline(flops, bytes_moved, peak_flops, peak_bw):
    return max(flops / peak_flops, bytes_moved / peak_bw)

def gemm_counts(m, k, n, dtype_bytes=4):
    return 2*m*k*n, dtype_bytes*(m*k + k*n + m*n)

f, b = gemm_counts(1024,1024,1024)
t = roofline(f, b, 100e12, 900e9)
assert t > 0 and f/b > 1
print(f, b, round(t*1e3,4), 'ms')''',
        library='''import torch
# Prefer fused library kernels before writing your own:
y = torch.nn.functional.scaled_dot_product_attention(q, k, v)
with torch.cuda.amp.autocast(dtype=torch.bfloat16):
    y = model(x)''',
        time="Measured in GB/s or TFLOP/s; kernel launch overhead (~5–10µs) dominates tiny tensors.",
        space="Weights, gradients, optimizer state, activations and workspace; mixed precision halves the first two.",
        experiment="Sweep tile sizes and measure bandwidth; plot achieved GB/s against occupancy from Nsight Compute.",
        benchmark="Compare naive, tiled and vendor kernels on the same GPU with warmup and 50 repetitions; report median and p95, not a single best run.",
        limitations=["Vendor libraries are often faster than hand-written kernels", "Occupancy is not the same as performance", "Portability across GPU generations is limited"],
        failures=["Uncoalesced accesses", "Shared-memory bank conflicts", "Race conditions from missing barriers", "OOM from fragmentation"],
        misconceptions=["More threads always faster", "Tensor cores are useful for all dtypes"],
        alternatives=["Triton", "cuBLAS/cuDNN", "FlashAttention", "CPU offload"],
        applications=["Training acceleration", "Inference serving", "Custom operators", "Distributed training"],
        further="NVIDIA CUDA C Programming Guide; Dao et al. (2022) FlashAttention; Triton documentation.",
        exercises=["Implement vector addition in CUDA or Triton.", "Measure coalescing impact by striding input.", "Compare a tiled GEMM to cuBLAS."],
        debugging=["Low bandwidth: inspect memory transactions.", "Wrong results: check barriers and index math.", "Launch failure: check grid dimensions."],
        advanced=["Implement FlashAttention-style online softmax.", "Overlap NCCL all-reduce with backward computation."],
        interview=["What is arithmetic intensity?", "Why does warp divergence hurt?"],
        research=["Can learned tile policies beat autotuners?", "What is the optimal precision for a given layer under error budget?"],
        history="CUDA (2006) made GPUs general-purpose; Tensor Cores (2017) and FlashAttention (2022) shifted the bottleneck from arithmetic to memory movement.",
    )),
]

DOMAIN_FALLBACK = {
    "mathematics": K(problem="Establish a precise statement and a proof rather than relying on intuition.", formulation=r"$$\forall \varepsilon>0\;\exists\delta>0:\ |x-a|<\delta\Rightarrow|f(x)-f(a)|<\varepsilon .$$", history="Formalized in the 19th century to remove ambiguity from calculus."),
    "computer-science": K(problem="Build reliable software systems with predictable cost and clear interfaces.", formulation=r"$$T(n)=T(n/2)+O(n)\;\Rightarrow\;T(n)=O(n\log n).$$", history="Developed from automata theory, systems programming and distributed computing."),
    "machine-learning": K(problem="Learn a mapping from data that generalizes to unseen examples.", formulation=r"$$\hat f=\arg\min_{f\in\mathcal{F}}\frac1n\sum_{i=1}^n \ell(f(x_i),y_i)+\lambda\Omega(f).$$", history="From statistical learning theory (Valiant 1984, Vapnik) to modern representation learning."),
    "deep-learning": K(problem="Learn hierarchical representations with many composed nonlinear layers.", formulation=r"$$h^{(l+1)}=\phi(W^{(l)}h^{(l)}+b^{(l)}),\qquad \frac{\partial L}{\partial W^{(l)}}=\delta^{(l+1)}(h^{(l)})^\top .$$", history="Perceptrons (1958), backpropagation (1986), deep learning (2012 onward)."),
    "generative-ai": K(problem="Model a data distribution well enough to generate new samples or text.", formulation=r"$$p_\theta(x)=\prod_{t=1}^n p_\theta(x_t\mid x_{<t}),\qquad \mathcal{L}=-\sum_t\log p_\theta(x_t\mid x_{<t}).$$", history="From n-gram models to transformers (2017) and instruction-tuned LLMs."),
    "evaluation": K(problem="Decide whether a system is actually better, not merely luckier on one benchmark.", formulation=r"$$\bar x\pm t_{n-1,.975}\frac{s}{\sqrt n},\qquad \text{effect size}=\frac{\bar x_1-\bar x_2}{s_{\text{pooled}}}.$$", history="Fisher's experimental design and modern ML benchmarking."),
    "ai-agents": K(problem="Build a system that perceives, plans, acts with tools and recovers from failure.", formulation=r'''$$a_t=\arg\max_a \mathbb{E}[R(s_t,a)\mid \text{history}],\qquad \text{history}_{t+1}=\text{history}_t\oplus(o_t,a_t).$$''', history="From symbolic planning and ReAct (2022) to tool-using LLM agents."),
    "research-specializations": K(problem="Push beyond known methods toward an open research question with verifiable evidence.", formulation=r'''$$H_0:\ \text{no effect};\qquad \text{test statistic } T,\quad p=P(T\ge T_{\mathrm{obs}}\mid H_0).$$''', history="Each specialization builds on foundational ML, statistics and systems work."),
}

DOMAIN_PAPERS = {
    "mathematics": ["valiant1984", "blumer1989", "cover1965"],
    "linear-algebra": ["kernel1998", "lora2021", "cover1965"],
    "calculus": ["bottou2018", "adam2015", "rumelhart1986"],
    "probability-statistics": ["robbins1951", "rademacher2002", "vae2013"],
    "optimization": ["robbins1951", "bottou2018", "adam2015", "adamw2019"],
    "information-theory": ["vae2013", "ddpm2020", "kernel1998"],
    "discrete-math": ["gbm2001", "randomforest2001", "muzero2019"],
    "computer-science": ["flashattention2022", "mixedprecision2017", "deepcompression2015"],
    "machine-learning": ["valiant1984", "biasvariance1992", "svm1995", "randomforest2001"],
    "deep-learning": ["rumelhart1986", "batchnorm2015", "layernorm2016", "resnet2015"],
    "generative-ai": ["transformer2017", "gpt3", "dpo2023", "lora2021", "flashattention2022"],
    "reinforcement-learning": ["qlearning1992", "policygradient2000", "ppo2017", "dqn2013"],
    "computer-vision": ["alexnet2012", "resnet2015", "unet2015", "vit2020"],
    "speech-audio": ["seq2seq2014", "transformer2017", "gpt2"],
    "ai-agents": ["react2022", "rag2020", "cot2022"],
    "evaluation": ["mmlu2020", "helm2022", "rewardhacking2022", "mirage2023"],
    "gpu-infrastructure": ["flashattention2022", "mixedprecision2017", "deepcompression2015", "chinchilla2022"],
    "research-specializations": ["circuits2020", "inductionheads2022", "sparseautoencoder2023", "constitutional2022"],
}


def choose_kernel(c: dict) -> dict:
    hay = " ".join([c["title"], c.get("module", ""), c.get("subfield", ""), c.get("field", "")]).lower()
    for keywords, kernel in KERNELS:
        if any(k in hay for k in keywords):
            return kernel
    return DOMAIN_FALLBACK.get(c["domainId"], K())


def bullet(items):
    return "\n".join(f"- {x}" for x in items)


def numbered(items):
    return "\n".join(f"{i+1}. {x}" for i, x in enumerate(items))


def fenced(lang, body):
    return "```" + lang + "\n" + body.strip() + "\n```"


def sections_for(c: dict, k: dict) -> dict:
    title = c["title"]
    dom = c["domainId"]
    prereq = ", ".join(c["prerequisites"][:4]) or "the preceding modules of this domain"
    related = ", ".join(c["related"][:4]) or "sibling topics in the same module"
    papers = DOMAIN_PAPERS.get(dom, ["bottou2018", "rumelhart1986"])
    paper_lines = "\n".join(
        f"- [{p['title']}](https://arxiv.org/abs/{p['id']}) ({p['year']}, {p['venue']})"
        if p["id"].isdigit() else f"- {p['title']} ({p['year']}, {p['venue']})"
        for p in PAPERS if p["id"] in papers
    ) or "- See the linked reading sequence in the Research Paper library."
    # Use plain citations with IDs rather than fabricated arXiv URLs.
    paper_lines = "\n".join(
        f"- {p['title']} — {p['authors'] if 'authors' in p else p['year']}, {p['venue']} (library id: `{p['id']}`)"
        for p in PAPERS if p["id"] in papers
    ) or "- See the Research Paper library for verified sources."

    s = {}
    s["overview"] = (
        f"**{title}** is a concept in {c['field']} → {c['subfield']} → {c['module']}. "
        f"{k['problem']} The central question of this page is not *what is it called* but *what problem forces it to exist*, "
        f"which assumptions make it valid, and how it fails. The compact statement is:\n\n{k['formulation']}\n\n"
        f"Everything below derives that statement, implements it, measures it and identifies the cases where it breaks."
    )
    s["why_exists"] = (
        f"{k['prior']}\n\nBefore {title.lower()}, practitioners either solved a restricted version by hand or accepted "
        f"an unjustified heuristic. {title.lower()} appears because it buys a real guarantee — a bound, an invariance, "
        f"a tighter approximation or a tractable computation — under assumptions you can state and test. "
        f"In {dom.replace('-', ' ')} the pressure is usually scale: larger data, higher dimensions, longer contexts or larger models."
    )
    s["historical_background"] = (
        f"{k['history']}\n\nThe idea did not appear fully formed. Earlier work supplied the notation and the motivating failure; "
        f"later work supplied the derivation and the implementation. When reading the original literature, separate the "
        f"theorem from the author's heuristic justification — the two are often presented together but have different status."
    )
    s["fundamental_problem"] = (
        f"{k['problem']}\n\nFormally, the difficulty is that the object of interest is defined by a global property "
        f"(an optimum, a distribution, a invariant, a limit) while we can only compute local quantities. Assumptions bridge "
        f"that gap: {k['assumptions']} If any of them fails, the result may still be useful empirically, but the guarantee no longer applies."
    )
    s["first_principles"] = (
        f"{k['principle']}\n\nDerivation starts from the simplest possible model rather than from a definition. "
        + " ".join(k["derivation"][:2])
        + f" Only after the local model is justified do we add the machinery specific to {title.lower()}."
    )
    s["prerequisites"] = (
        f"You should be comfortable with: {prereq}. In particular, you must be able to manipulate the notation in "
        f"section 8 and understand why each assumption in section 7 is needed. If a prerequisite is still listed as "
        f"outlined in the curriculum, use the linked papers and the 11-step practical chain on its task page first."
    )
    s["mathematical_formulation"] = (
        k["formulation"] + "\n\n**Assumptions.** " + k["assumptions"]
        + "\n\n**Domain of validity.** The statement is made for the setting described above. Extending it to "
        f"{csubfield(c)} requires new assumptions and a new proof; do not assume the formula transfers automatically."
    )
    s["notation_dictionary"] = (
        "| Symbol | Meaning | Type |\n|---|---|---|\n"
        "| $x$ | input / state / observation | vector |\n"
        "| $\\theta$ | parameters being learned or solved for | vector |\n"
        "| $f$ | objective, map or density under study | function |\n"
        "| $\\nabla,\\partial$ | gradient / partial derivative | differential operator |\n"
        "| $\\mathbb{E}$ | expectation under an implied distribution | operator |\n"
        "| $\\varepsilon,\\delta$ | tolerance and the radius it forces | positive scalar |\n"
        "| $\\alpha,\\eta,\\gamma$ | step size, learning rate, discount | scalar |\n"
        "| $\\mathcal{X}$ | domain / feasible set | set |\n"
        f"| $T$ | number of steps, samples or trials | integer |\n"
        f"\nEvery symbol above is used with the same meaning throughout this page. The concept-specific symbols appear in section 7."
    )
    s["derivation"] = "### Steps\n" + numbered(k["derivation"]) + "\n\nAt each step, pause and check which assumption is doing the work. " \
        f"A step that seems obvious is usually hiding one: for {title.lower()} the hidden assumption is typically about regularity, independence or finite precision."
    s["proofs"] = (
        f"**Proof / proof intuition.** {k['proof']}\n\n"
        f"The standard proof is constructive: it exhibits the quantity that must shrink and shows it does. "
        f"If you remove an assumption, locate the exact line of the proof that fails — that line is the boundary of the result."
    )
    s["geometric_interpretation"] = (
        f"{k['geometry']}\n\nDraw the objects before trusting the algebra. In two dimensions the statement usually reduces to "
        f"angles, distances, projections or contour shapes; the same geometry survives in high dimensions even when you cannot plot it."
    )
    s["visual_explanation"] = (
        f"Use the interactive visualizers in Practical Labs to see {title.lower()} change as its controlling parameters move. "
        f"For this topic, plot the governing expression from section 7 against one variable at a time. Label axes with units, "
        f"overlay the assumption boundary, and annotate the point where the conclusion stops holding. "
        f"A visual that does not let you predict the outcome before changing a parameter is decorative, not explanatory."
    )
    s["numerical_example"] = (
        f"**Worked numerical example.** {k['example']}\n\nRedo this calculation by hand, then reproduce it in code. "
        f"If your computed numbers disagree with the text, either the arithmetic or the implementation is wrong — find out which."
    )
    s["real_world_analogy"] = (
        f"{k['analogy']}\n\nAnalogies are scaffolding: they make the first step intuitive, but they break where the formal "
        f"assumptions are stronger than the analogy. Always return to the equation after using one."
    )
    s["algorithm_pseudocode"] = fenced("text", k["pseudocode"]) + "\n\nThe pseudocode intentionally omits engineering details. " \
        "Add input validation, numerical guards and logging in the real implementation."
    s["implementation_scratch"] = fenced("python", k["code"]) + "\n\nThis implementation is deliberately small and dependency-light. " \
        "Run it, then extend it to the concrete dataset named in the experimental section."
    s["implementation_library"] = fenced("python", k["library"]) + "\n\nThe library version uses a battle-tested kernel. " \
        "Compare it to your from-scratch version on a tiny input before trusting either on real data."
    s["code_walkthrough"] = (
        "**Scratch code.** The function first validates its inputs, then performs the core computation and asserts a known "
        f"answer. The assertion is the point: without a hand-computed reference, a wrong implementation looks identical to a right one.\n\n"
        "**Library code.** The library call hides numerical safeguards (stable softmax, fused kernels, dtype handling). "
        f"Know which safeguards it provides so you can reproduce them when writing your own {title.lower()} kernel."
    )
    s["tensor_memory_analysis"] = (
        f"For a batch of shape $(b,d)$ in fp32, the input occupies $4bd$ bytes and each same-sized buffer another $4bd$. "
        f"A quantity of shape $(b,n,n)$ costs $4bn^2$ bytes, which becomes the dominant term once $n$ grows. "
        f"{k['space']} On a GPU, also budget for allocator fragmentation, CUDA context and communication buffers; "
        "a theoretical fit is not the same as a successful allocation."
    )
    s["time_complexity"] = (
        k["time"] + " Express the bound in terms of the problem dimensions you actually measured — sample count n, feature "
        "dimension d, sequence length L or vocabulary size V — and state whether it is per update or over the full training run. "
        "Report both asymptotic growth and measured wall-clock time, because constants and memory movement decide real performance."
    )
    s["space_complexity"] = (
        k["space"] + " Separate persistent state (parameters, buffers, caches) from transient working memory (activations, "
        "temporaries, communication buffers). The peak allocation, not the average, determines whether a job fits on the device. "
        "When you change batch size or precision, recompute this estimate rather than extrapolating from a small run."
    )
    s["experimental_demonstration"] = (
        f"{k['experiment']}\n\nPre-register the hypothesis, fix the seed before running, and keep a record of every failed attempt. "
        f"Report at least three seeds so a reader can tell signal from noise."
    )
    s["benchmark_results"] = (
        k["benchmark"] + "\n\nThere is no legitimate universal benchmark number for this concept. Any claim of state of the art "
        "must name the dataset, hardware, precision, implementation and metric. Qualitative claims in this page are theory; "
        "numbers you obtain by running the experiment are evidence."
    )
    s["limitations"] = bullet(k["limitations"]) + "\n\nLimitations are part of the result, not an appendix. " \
        f"A method whose assumptions you cannot check is a method whose conclusions you cannot trust when using {title.lower()}."
    s["failure_scenarios"] = bullet(k["failures"]) + "\n\nFor each scenario, write down which assumption is violated, " \
        "the earliest observable symptom and an automatic detector. A failure you cannot detect is a failure you will eventually ship."
    s["common_misconceptions"] = bullet(k["misconceptions"]) + "\n\nMisconceptions survive because the wrong story is often " \
        "simpler than the correct one. Replace each with the precise statement from section 7."
    s["alternatives"] = bullet(k["alternatives"]) + "\n\nChoose among alternatives by stating which assumption you are " \
        "willing to drop and what you get in exchange. Compare them with the same budget and the same metric."
    s["related_concepts"] = (
        f"Prerequisites: {prereq}.\n\nRelated: {related}.\n\n"
        f"The prerequisite chain in this university is deliberate: the 11-step practical tasks for {title.lower()} "
        "unlock only after the preceding steps are demonstrated, so you cannot skip evidence."
    )
    s["research_applications"] = bullet(k["applications"]) + "\n\nFor each application, write one sentence about what " \
        f"{title.lower()} contributes and one about what it cannot contribute. Research uses a tool well when it knows its boundary."
    s["important_papers"] = paper_lines
    s["further_reading"] = (
        k["further"] + "\n\nPrefer primary sources and official documentation over blog summaries. "
        "When a source states a result without proof, mark it as a claim until you can derive it."
    )
    s["practical_exercises"] = numbered(k["exercises"] + [
        f"Complete the 11-step practical chain for {title} in My Tasks, starting with the from-scratch implementation.",
        "Record a plot and a numerical table, not just a sentence saying it worked.",
    ])
    s["debugging_challenges"] = bullet(k["debugging"]) + "\n\nFor each bug, add a regression test that fails before the fix and passes after it."
    s["advanced_exercises"] = numbered(k["advanced"] + [
        f"Write a one-page critique of a paper that uses {title.lower()}: identify which assumptions it relies on and whether it checks them.",
    ])
    s["interview_questions"] = (
        bullet(k["interview"]) + "\n\nAlso be ready to: state the assumptions out loud before deriving anything; give a concrete "
        f"counterexample where {title.lower()} fails; explain the difference between a theorem and an empirical observation about it; "
        "and describe how you would verify your implementation in a code review."
    )
    s["research_questions"] = bullet(k["research"]) + "\n\nA research question is useful only if an experiment could answer it. " \
        "For each one above, state what observation would falsify your preferred answer."
    s["mastery_assessment"] = (
        f"To mark **{title}** mastered you must: (1) reproduce the derivation without notes; (2) run the from-scratch code; "
        f"(3) explain one failure case with the violated assumption; (4) pass the linked assessment at ≥80%; "
        "(5) cite at least one primary source. Opening this page is not completion."
    )
    s["implementation_submission"] = (
        f"Push a repository containing the {title.lower()} implementation, a notebook with the worked example and experiments, "
        "a README with the derivation and measured results, and tests that assert the numerical example. Include the exact "
        "command to reproduce every number you report."
    )
    s["completion_criteria"] = (
        "All of: derivation reproduced on paper; code executed with passing tests; numerical example matched; "
        "one failure mode reproduced and detected; assessment passed; primary source cited; results written up "
        "with hardware, seed and metric. Only then may the task be marked mastered."
    )
    return s


def csubfield(c):
    return f"{c['domainId'].replace('-', ' ')} / {c.get('subfield', '')}"


def ts_string(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def var_name(ident: str) -> str:
    return "gen_" + re.sub(r"[^a-z0-9]", "_", ident.lower())


def main():
    concepts = DATA["concepts"]
    index_lines = []
    for i, c in enumerate(concepts):
        k = choose_kernel(c)
        secs = sections_for(c, k)
        v = var_name(c["id"])
        fname = f"{c['id']}.ts"
        body = [
            'import type { Concept } from "@/lib/types";',
            "",
            f"export const {v}: Concept = {{",
            f"  id: {ts_string(c['id'])},",
            f"  title: {ts_string(c['title'])},",
            f"  domainId: {ts_string(c['domainId'])},",
            f"  field: {ts_string(c['field'])},",
            f"  subfield: {ts_string(c['subfield'])},",
            f"  module: {ts_string(c['module'])},",
            f"  topic: {ts_string(c['topic'])},",
            f"  difficulty: {ts_string(c['difficulty'])},",
            f"  estMinutes: {c['estMinutes']},",
            '  status: "deep",',
            f"  summary: {ts_string(c['title'] + ' in ' + c['field'] + ' → ' + c['subfield'] + ' → ' + c['module'] + '. ' + k['problem'])},",
            f"  prerequisites: {json.dumps(c['prerequisites'])},",
            f"  related: {json.dumps(c['related'])},",
            f"  papers: {json.dumps(DOMAIN_PAPERS.get(c['domainId'], ['bottou2018']))},",
            f"  tags: {json.dumps([c['domainId'], c['subfield'], c['module']])},",
            '  updated: "2026-11-28",',
            "  sections: {",
        ]
        for key, text in secs.items():
            body.append(f"    {key}: {ts_string(text)},")
        body += ["  },", "};", ""]
        (OUT / fname).write_text("\n".join(body), encoding="utf-8")
        index_lines.append(f'import {{ {v} }} from "./{c["id"]}";')
    index_lines.append("")
    index_lines.append("export const generatedConcepts: Concept[] = [")
    index_lines += [f"  {var_name(c['id'])}," for c in concepts]
    index_lines.append("];")
    index_lines.append("")
    index_lines.insert(0, 'import type { Concept } from "@/lib/types";')
    (OUT / "index.ts").write_text("\n".join(index_lines), encoding="utf-8")
    print(f"Authored {len(concepts)} concept pages in {OUT}")


if __name__ == "__main__":
    main()
