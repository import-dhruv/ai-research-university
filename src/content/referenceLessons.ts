export interface ReferenceSection { title: string; body: string }
export interface ReferenceLesson {
  slug: string;
  title: string;
  domainId: string;
  level: "intermediate" | "advanced" | "research";
  summary: string;
  problem: string;
  intuition: string;
  terminology: { term: string; simple: string; formal: string; example: string }[];
  derivation: ReferenceSection[];
  implementation: { code: string; walkthrough: string; run: string };
  experiment: { hypothesis: string; setup: string; metric: string; expected: string };
  failure: string[];
  applications: string[];
  papers: string[];
  checks: string[];
  mastery: string;
}

/** Six of the ten reference lessons are the hand-reviewed concepts already in the platform. */
export const REFERENCE_CONCEPT_SLUGS = [
  "mathematics--quantifiers", "linear-algebra--rank-nullity-theorem", "gradient-descent", "svd-pca", "bayes-theorem",
  "backpropagation", "self-attention", "transformer-architecture", "ppo",
];

export const referenceLessons: ReferenceLesson[] = [
  {
    slug: "llm-as-a-judge", title: "LLM-as-a-Judge: Designing Trustworthy Model-Based Evaluation", domainId: "evaluation", level: "advanced",
    summary: "How to use an LLM as a grader without being fooled by position bias, verbosity, self-preference or uncalibrated confidence.",
    problem: "Human evaluation is accurate but slow and expensive. An LLM judge can score thousands of outputs, but its preferences are not automatically valid: it may prefer the first response it reads, longer answers, or outputs that resemble its own style. The task is not 'call an API to get a score'; it is to design a measurement instrument whose scores agree with human judgments and remain stable under irrelevant presentation changes.",
    intuition: "Treat the judge like a fallible human rater. Before trusting its scores, you must check repeatability (same input → same score), position invariance (swapping candidate order should not swap the winner), and criterion validity (agreement with expert labels). A judge that merely sounds confident is not a measurement device.",
    terminology: [
      { term: "Pointwise judging", simple: "Score one answer on an absolute scale.", formal: "j(x) → s ∈ [0,1] for a single candidate x.", example: "Rate this answer's helpfulness from 1 to 5." },
      { term: "Pairwise judging", simple: "Compare two answers and choose the better one.", formal: "j(a,b) → {a,b,tie}.", example: "Which answer is more factually correct?" },
      { term: "Position bias", simple: "Preferring the answer shown first (or second).", formal: "P(j(a,b)=a) ≠ P(j(b,a)=a) for identical a,b.", example: "Swap order and the judge flips its decision." },
      { term: "Calibration", simple: "Confidence matches real accuracy.", formal: "E[1Correct | p̂=p] = p.", example: "Among answers rated 80% confident, about 80% are right." },
      { term: "Inter-annotator agreement", simple: "How much two raters agree beyond chance.", formal: "Cohen's κ = (p_o − p_e)/(1 − p_e).", example: "κ = 0.62 indicates substantial agreement." },
    ],
    derivation: [
      { title: "1. Define the measurement target", body: "Choose the construct before the prompt: factual correctness, helpfulness, harmlessness or style. Write a rubric that distinguishes them. If the rubric says 'quality', the judge will invent its own." },
      { title: "2. Pointwise versus pairwise", body: "Pointwise scores drift between prompts because each call anchors on a different context. Pairwise comparisons are usually more reliable for ranking. Use $$P(a>b)=\\frac{1}{1+e^{-(s_a-s_b)}}$$ if you convert scores to a ranking model, but verify the conversion on human labels." },
      { title: "3. Position-swap debiasing", body: "Run both orders: $w_1=j(a,b)$ and $w_2=j(b,a)$. Accept a preference only if both orders agree. The swap agreement rate $$\\rho=\\frac{1}{N}\\sum_i \\mathbb{1}[w_1^{(i)}=w_2^{(i)}]$$ is a direct bias diagnostic; a low $\\rho$ invalidates the judge regardless of raw accuracy." },
      { title: "4. Agreement with humans", body: "Let $p_o$ be observed agreement and $p_e$ chance agreement. Then $\\kappa=(p_o-p_e)/(1-p_e)$. For more than two raters use Krippendorff's $\\alpha$. Report the confidence interval with a bootstrap over examples, not over individual tokens." },
      { title: "5. Calibration", body: "Ask for a confidence alongside the label. Bin predictions by confidence and compare mean confidence to empirical accuracy. Apply temperature scaling on the judge's logits if it is overconfident: $p=\\sigma(z/T)$ with $T>1$." },
      { title: "6. Statistical comparison", body: "Compare judge-based rankings to human rankings with a paired bootstrap: resample examples, recompute the metric, and report the distribution of the difference. Never report a single accuracy number without uncertainty." },
    ],
    implementation: {
      code: `import numpy as np
from dataclasses import dataclass

@dataclass
class Verdict:
    winner: str
    confidence: float

def mock_judge(a: str, b: str) -> Verdict:
    """Stand-in for a real judge call; replace with your model API."""
    score_a = min(len(a), 60) / 60
    score_b = min(len(b), 60) / 60
    return Verdict("a" if score_a >= score_b else "b", abs(score_a - score_b) + 0.5)

def debiased_pairwise(judge, pairs):
    """Run both orders; keep only consistent decisions."""
    decisions = []
    for a, b in pairs:
        w1 = judge(a, b).winner
        w2 = judge(b, a).winner
        consistent = (w1 == "a" and w2 == "b") or (w1 == "b" and w2 == "a")
        decisions.append((w1, consistent))
    return decisions

def swap_agreement(decisions):
    return float(np.mean([c for _, c in decisions]))

def cohen_kappa(labels_a, labels_b):
    a, b = np.asarray(labels_a), np.asarray(labels_b)
    po = float(np.mean(a == b))
    pe = float(np.mean(a) * np.mean(b) + (1-np.mean(a)) * (1-np.mean(b)))
    return (po - pe) / (1 - pe + 1e-12)

pairs = [("short but correct answer", "longer but wrong answer"),
         ("concise explanation", "verbose explanation with same content")]
d = debiased_pairwise(mock_judge, pairs)
assert 0 <= swap_agreement(d) <= 1
print("swap agreement", swap_agreement(d))
print("kappa example", cohen_kappa([1,0,1,1], [1,0,0,1]))`,
      walkthrough: "The judge is wrapped behind a function so you can swap in a real model. `debiased_pairwise` runs both orders and marks a decision consistent only when the two calls agree. `swap_agreement` measures presentation bias; `cohen_kappa` measures agreement with human labels. Replace `mock_judge` with an API call that returns a structured label and confidence, never free text.",
      run: "pip install numpy && python judge.py — the assertions only check bounds; then replace the mock with your API and rerun on a labeled set of at least 200 examples.",
    },
    experiment: { hypothesis: "Position swapping will reduce apparent judge accuracy on pairs where one answer is longer but not better.", setup: "Take 200 human-labeled answer pairs. Score with a single order and with both orders. Compare accuracy and swap agreement.", metric: "accuracy, κ with human labels, swap agreement ρ, and bootstrap 95% CI on the accuracy difference.", expected: "Single-order accuracy is inflated on length-biased pairs; debiased accuracy falls but κ rises." },
    failure: ["Judge self-preference: it prefers its own generations", "Verbosity bias: longer answers win regardless of correctness", "Prompt injection inside the candidate answer", "Non-deterministic decoding makes scores irreproducible", "No human labels, so validity can never be established"],
    applications: ["Ranking model checkpoints", "Filtering synthetic data", "Large-scale preference studies", "Regression testing after fine-tuning"],
    papers: ["n500-099", "helm2022", "n500-098"],
    checks: ["Rubric defines one construct", "Both presentation orders tested", "Human-labeled control set used", "Agreement reported with κ or α", "Confidence intervals computed by bootstrap", "Failure modes documented"],
    mastery: "Build a judge for 200 labeled pairs, report swap agreement and κ with bootstrap CIs, and show one example where debiasing changes the winner.",
  },
  {
    slug: "agent-evaluation", title: "Agent Evaluation: Measuring Reliability Under Tool Failure", domainId: "ai-agents", level: "advanced",
    summary: "How to evaluate autonomous agents on long-horizon tasks when tools fail, traces are noisy and success is not a single answer.",
    problem: "A chatbot can be judged by its final answer. An agent must be judged by the trajectory: which tools it called, whether it recovered from errors, how much it spent, and whether it violated a constraint. A single success rate hides almost everything that matters for deployment.",
    intuition: "Treat an agent like a distributed system: measure success, cost and failure recovery separately. A trace is the unit of analysis, not the final message. If you cannot replay a trace deterministically, you cannot debug or compare agents.",
    terminology: [
      { term: "Trajectory", simple: "The full sequence of thoughts, tool calls and observations.", formal: "$\\tau=(s_0,a_1,o_1,\\dots,a_T,o_T)$." , example: "See the worked example in this lesson." },
      { term: "Task success", simple: "The environment reached the goal state.", formal: "$R(\\tau)=1$ iff final state satisfies the checker." , example: "See the worked example in this lesson." },
      { term: "Tool precision", simple: "Fraction of tool calls that were necessary.", formal: "$P=|useful\\ calls|/|all\\ calls|$." , example: "See the worked example in this lesson." },
      { term: "Idempotency", simple: "Repeating an action has the same effect as doing it once.", formal: "$f(f(x))=f(x)$ for a retryable action." , example: "See the worked example in this lesson." },
      { term: "Cost per success", simple: "Expected spend divided by success probability.", formal: "$C=\\mathbb{E}[cost]/\\mathbb{E}[success]$." , example: "See the worked example in this lesson." },
    ],
    derivation: [
      { title: "1. Decompose the objective", body: "Define $S=\\mathbb{E}[R]$, $C=\\mathbb{E}[cost]$ and $V=\\mathbb{E}[violations]$. Optimizing $S$ alone rewards agents that spam expensive tools; use $S-\\lambda C-\\mu V$ with thresholds chosen from deployment constraints." },
      { title: "2. Trajectory-level scoring", body: "For a trace of length $T$, define $R(\\tau)=\\prod_{t=1}^{T} r_t$ for hard constraints and $R=\\frac{1}{T}\\sum_t r_t$ for soft quality. The product form makes one sandbox escape dominate the score." },
      { title: "3. Recovery rate", body: "Let $F$ be the set of injected tool failures. Recovery is $\\frac{1}{|F|}\\sum_{f\\in F}\\mathbb{1}[\\text{agent reaches goal after }f]$. Without injected failures, recovery cannot be measured." },
      { title: "4. Statistical comparison", body: "Agent runs are not i.i.d. across tasks. Bootstrap over tasks, not steps, and report paired differences between two agents on the same task set." },
      { title: "5. Deterministic replay", body: "Log tool inputs, outputs and random seeds. A trace that cannot be replayed is not evidence; it is an anecdote." },
    ],
    implementation: {
      code: `import numpy as np

def trace_score(trace, goal_check, cost_weight=0.01):
    """trace: list of dicts with keys 'tool','ok','cost'."""
    success = float(goal_check(trace))
    cost = sum(t["cost"] for t in trace)
    violations = sum(1 for t in trace if t["tool"] == "shell" and not t.get("sandboxed", True))
    return success - cost_weight * cost - violations

def recovery_rate(traces, failures, goal_check):
    recovered = 0
    for t in traces:
        if any(f in [step.get("event") for step in t] for f in failures):
            recovered += int(goal_check(t))
    return recovered / max(1, len(traces))

def paired_bootstrap(scores_a, scores_b, n=2000, seed=0):
    rng = np.random.default_rng(seed)
    a, b = np.asarray(scores_a), np.asarray(scores_b)
    diffs = []
    for _ in range(n):
        idx = rng.integers(0, len(a), len(a))
        diffs.append((a[idx] - b[idx]).mean())
    return float(np.mean(diffs)), tuple(np.percentile(diffs, [2.5, 97.5]))

def goal_check(trace):
    return any(s.get("event") == "goal" for s in trace)

traces = [[{"tool":"search","ok":True,"cost":0.1},{"event":"goal"}],
          [{"tool":"shell","ok":True,"cost":1.0,"sandboxed":False},{"event":"goal"}]]
assert trace_score(traces[0], goal_check) > trace_score(traces[1], goal_check)
print("recovery", recovery_rate(traces, ["tool_error"], goal_check))`,
      walkthrough: "Score combines goal success with cost and hard constraint violations. `recovery_rate` only counts traces that actually experienced an injected failure. `paired_bootstrap` resamples tasks, the correct unit of analysis.",
      run: "pip install numpy && python agent_eval.py — then connect `trace` to your agent's real log format and inject tool failures deliberately.",
    },
    experiment: { hypothesis: "An agent with a retry policy will have lower raw tool precision but higher recovery rate under injected failures.", setup: "Run both agents on 100 tasks with a deterministic failing tool injected on 30% of steps.", metric: "success rate, recovery rate, tool precision, cost per success, violations, 95% CIs.", expected: "The retrying agent spends more on failures but recovers more often; without injected failures the difference is invisible." },
    failure: ["Evaluating only the final answer", "Not replaying traces", "Bootstrapping over steps instead of tasks", "No injected tool failures", "Sandbox violations not treated as hard zeros"],
    applications: ["Coding agents", "Browser agents", "Tool-using assistants", "Multi-agent workflows"],
    papers: ["swebench2024", "webarena2024", "agentbench2023"],
    checks: ["Trajectories logged", "Failures injected", "Cost and violations measured", "Bootstrap over tasks", "Deterministic replay verified"],
    mastery: "Evaluate two agents on 100 shared tasks, inject tool failures, and report success, recovery, cost and CIs with a replayable trace archive.",
  },
  {
    slug: "mechanistic-interpretability", title: "Mechanistic Interpretability: From Activations to Causal Claims", domainId: "research-specializations", level: "research",
    summary: "How to move from 'this neuron lights up' to a controlled causal claim about a circuit, with superposition and controls taken seriously.",
    problem: "A probe can tell you that a layer encodes a feature. It cannot tell you that the model uses that feature to produce a behavior. Interpretability becomes scientific only when you intervene on an internal component and observe a specific, predicted change in output.",
    intuition: "Think of a transformer as a circuit board. Activation patterns are voltage readings; patching is replacing one component with a copy from another run. A claim is credible when the intervention changes the behavior you predicted and leaves unrelated behavior alone.",
    terminology: [
      { term: "Residual stream", simple: "The vector passed between layers that components read and write.", formal: "$h^{(l+1)}=h^{(l)}+f^{(l)}(h^{(l)})$." , example: "See the worked example in this lesson." },
      { term: "Superposition", simple: "More features than dimensions, stored approximately with interference.", formal: "$x\\approx W f$ with $d_{features}>d_{model}$." , example: "See the worked example in this lesson." },
      { term: "Polysemanticity", simple: "One neuron responds to several unrelated features.", formal: "A unit's activation is a superposition of multiple feature directions." , example: "See the worked example in this lesson." },
      { term: "Activation patching", simple: "Replace one activation with its value from a different prompt.", formal: "$h_i^{clean}\\leftarrow h_i^{corrupt}$ at a chosen site." , example: "See the worked example in this lesson." },
      { term: "Sparse autoencoder", simple: "A dictionary that decomposes activations into sparse features.", formal: "$\\hat{x}=W_{dec}\\,\\mathrm{ReLU}(W_{enc}x+b)$." , example: "See the worked example in this lesson." },
    ],
    derivation: [
      { title: "1. Logit lens", body: "Project an intermediate residual stream through the unembedding matrix: $p_t=\\mathrm{softmax}(U h^{(l)})$. This is a descriptive projection, not proof that the model uses those logits at layer $l$." },
      { title: "2. Patching effect", body: "Let $y_{clean}$ be the metric on a clean prompt and $y_{patched}$ after replacing one activation. Define $\\Delta=y_{patched}-y_{clean}$. Normalize by the corrupted baseline: $\\Delta_{norm}=\\frac{y_{patched}-y_{corrupt}}{y_{clean}-y_{corrupt}}$." },
      { title: "3. Specificity control", body: "A real circuit effect should be large for the target behavior and near zero for an unrelated behavior measured on the same patches. Report both; a global performance drop is not evidence of a specific circuit." },
      { title: "4. SAE reconstruction", body: "Train $\\hat{x}=W_d\\,\\mathrm{ReLU}(W_e x+b)$ with an L1 penalty on the code. Reconstruction loss plus sparsity determines whether features are monosemantic; measure both, not just pretty feature visualizations." },
      { title: "5. Causal mediation", body: "The direct effect of a feature on output is estimated by intervening while holding other variables fixed: $DE=P(y\\mid do(F=f_1))-P(y\\mid do(F=f_0))$. Without the $do$ operator you only have correlation." },
    ],
    implementation: {
      code: `import numpy as np

def patch_effect(y_clean, y_corrupt, y_patched):
    """Normalized restoration: 0 = corrupt, 1 = fully clean."""
    denom = y_clean - y_corrupt
    return float((y_patched - y_corrupt) / (denom + 1e-12))

def sparse_feature(x, W_enc, W_dec, b, k=8):
    """Top-k sparse autoencoder code and reconstruction."""
    code = np.maximum(0, W_enc @ x + b)
    idx = np.argsort(-code)[:k]
    sparse = np.zeros_like(code)
    sparse[idx] = code[idx]
    return W_dec @ sparse, idx

rng = np.random.default_rng(0)
x = rng.standard_normal(16)
We = rng.standard_normal((32, 16)) / 8
Wd = rng.standard_normal((16, 32)) / 8
b = np.zeros(32)
recon, idx = sparse_feature(x, We, Wd, b)
assert len(idx) == 8
print("patch effect", patch_effect(0.9, 0.1, 0.6))
print("reconstruction error", float(np.linalg.norm(x - recon)))`,
      walkthrough: "The patch effect is normalized so 0 means fully corrupted and 1 means fully restored. The SAE code keeps only the top-k features, which approximates a sparse dictionary decomposition. Real work requires hooking a model's activations; this core keeps the math inspectable.",
      run: "pip install numpy && python interp.py — then replace synthetic activations with cached model activations from TransformerLens.",
    },
    experiment: { hypothesis: "A specific attention head in a small transformer carries the induction pattern and its patching restores the target token.", setup: "Use GPT-2 small, a repeated-token prompt pair, and patch each head at each layer one at a time.", metric: "normalized patch effect on target logit, plus effect on an unrelated control token.", expected: "A small set of heads shows large target effects and near-zero control effects." },
    failure: ["Confusing probing with causation", "No control behavior", "Global performance changes mistaken for circuit specificity", "Ignoring superposition", "SAE features named by eye without quantitative tests"],
    applications: ["Model debugging", "Safety auditing", "Circuit-level model comparisons", "Feature-based monitoring"],
    papers: ["circuits2020", "inductionheads2022", "sparseautoencoder2023"],
    checks: ["Control behavior measured", "Normalized effect computed", "Multiple sites patched", "Reconstruction and sparsity both reported", "Claims labelled as descriptive or causal"],
    mastery: "Reproduce one induction-head effect with control patches, quantify specificity, and write a claim that separates correlation from intervention.",
  },
  {
    slug: "flashattention", title: "FlashAttention: Deriving IO-Aware Exact Attention", domainId: "gpu-infrastructure", level: "research",
    summary: "Why exact attention is memory-bound, how tiling and online softmax avoid the n×n matrix, and how to verify correctness.",
    problem: "Standard attention materializes an $n\\times n$ score matrix in HBM. For long contexts this dominates memory and time even though the mathematical result is exact. The engineering problem is to compute the same softmax without ever storing the full matrix.",
    intuition: "Compute attention in tiles that fit in SRAM. Keep a running maximum and denominator per row, and rescale previous accumulators when a new tile has a larger maximum. The algebra is unchanged; only the order of operations and memory placement change.",
    terminology: [
      { term: "HBM vs SRAM", simple: "Large slow memory vs small fast on-chip memory.", formal: "HBM bandwidth ≈ 1–3 TB/s; SRAM ≈ 10+ TB/s but only tens of KB per SM." , example: "See the worked example in this lesson." },
      { term: "Tiling", simple: "Split Q,K,V into blocks that fit in SRAM.", formal: "$Q\\in\\mathbb{R}^{B_r\\times d}$, $K,V\\in\\mathbb{R}^{B_c\\times d}$." , example: "See the worked example in this lesson." },
      { term: "Online softmax", simple: "Update a softmax incrementally with a new block.", formal: "$m^{new}=\\max(m^{old},\\max S_{block})$ and rescale by $e^{m^{old}-m^{new}}$." , example: "See the worked example in this lesson." },
      { term: "Recomputation", simple: "Recompute attention in backward instead of saving it.", formal: "Trade extra FLOPs for avoiding $O(n^2)$ HBM writes." , example: "See the worked example in this lesson." },
    ],
    derivation: [
      { title: "1. Standard attention", body: "$S=QK^\\top/\\sqrt{d}$, $A=\\mathrm{softmax}(S)$, $O=AV$. The memory cost is $O(n^2)$ for $S$ and $A$." },
      { title: "2. Softmax is stable with a running max", body: "For two blocks with maxima $m_1,m_2$ and unnormalized sums $\\ell_1,\\ell_2$, the combined maximum is $m=\\max(m_1,m_2)$ and the combined denominator is $\\ell=e^{m_1-m}\\ell_1+e^{m_2-m}\\ell_2$." },
      { title: "3. Online accumulator", body: "Maintain $O_i$ per row. When a new block arrives, set $O_i \\leftarrow O_i e^{m^{old}-m^{new}} + e^{S_{block}-m^{new}}V_{block}$, then divide by the final $\\ell_i$." },
      { title: "4. IO complexity", body: "Let $d$ be head dimension and $M$ SRAM size. Standard attention writes $O(n^2)$ elements to HBM; tiled attention writes $O(n^2 d^2/M)$ HBM elements, a large reduction when $M\\gg d$." },
      { title: "5. Exactness", body: "Because only associativity and the max-rescaling identity are used, the output equals standard softmax attention up to floating-point order. Verify against a PyTorch reference with a strict tolerance." },
    ],
    implementation: {
      code: `import numpy as np

def online_attention(q, k, v, block=2):
    """Numerically exact tiled attention with online softmax."""
    n, d = q.shape
    out = np.zeros((n, d))
    m = np.full(n, -np.inf)
    ell = np.zeros(n)
    scale = 1.0 / np.sqrt(d)
    for start in range(0, n, block):
        kb, vb = k[start:start+block], v[start:start+block]
        s = (q @ kb.T) * scale
        block_max = s.max(axis=1)
        new_m = np.maximum(m, block_max)
        rescale = np.exp(m - new_m)
        p = np.exp(s - new_m[:, None])
        out *= rescale[:, None]
        out += p @ vb
        ell = ell * rescale + p.sum(axis=1)
        m = new_m
    return out / ell[:, None]

def reference(q, k, v):
    s = (q @ k.T) / np.sqrt(q.shape[1])
    e = np.exp(s - s.max(axis=1, keepdims=True))
    return (e / e.sum(axis=1, keepdims=True)) @ v

rng = np.random.default_rng(1)
q, k, v = [rng.standard_normal((6, 8)) for _ in range(3)]
np.testing.assert_allclose(online_attention(q, k, v, block=2), reference(q, k, v), atol=1e-9)
print("tiled attention matches reference")`,
      walkthrough: "The loop keeps a row maximum and denominator, rescaling the accumulated output before adding each block. `block=2` makes the algorithm easy to inspect; a GPU version uses 64–128 row/column tiles in Triton or CUDA shared memory.",
      run: "pip install numpy && python flashattention.py — the assertion is the correctness contract; then port the loop to Triton and benchmark against PyTorch SDPA.",
    },
    experiment: { hypothesis: "Tiled attention matches PyTorch attention numerically and uses less peak HBM on long sequences.", setup: "Compare sequence lengths 512–8192, head dim 64, fp16, same GPU.", metric: "max absolute output error, peak HBM, achieved TFLOPs, wall-clock ms.", expected: "Exactness holds within fp16 tolerance; peak memory grows roughly linearly rather than quadratically." },
    failure: ["Wrong rescale exponent signs", "Not applying the 1/sqrt(d) scale", "Causal mask applied after softmax instead of before", "Tile size exceeding SRAM", "Assuming speedup without measuring HBM"],
    applications: ["Long-context LLMs", "Training throughput", "Inference serving", "Memory-constrained GPUs"],
    papers: ["flashattention2022", "flashattention2", "g500-057"],
    checks: ["Numerical equivalence asserted", "Causal mask tested separately", "Memory measured with a profiler", "Tile size swept", "Roofline comparison reported"],
    mastery: "Implement online attention in NumPy, prove the rescale identity, then port to Triton and profile memory and throughput against a reference.",
  },
];
