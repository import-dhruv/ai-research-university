import type { Concept, Task, TaskKind } from "@/lib/types";

/**
 * Practical research-engineering task generator.
 *
 * Each concept in the taxonomy receives an 11-step practical chain:
 * implement → debug → experiment → ablation → benchmark → reproduce →
 * visualize → failure analysis → optimize → error analysis → research variant.
 * The steps are locked in sequence, so a learner cannot skip evidence.
 * Domain-specific pools supply real datasets, tools, metrics, baselines and
 * failure modes, so tasks are concrete rather than generic placeholders.
 */

export const PRACTICAL_TARGET = 10_000;

type Pool = {
  datasets: string[];
  tools: string[];
  metrics: string[];
  baselines: string[];
  failures: string[];
  sources: string[];
};

const POOLS: Record<string, Pool> = {
  mathematics: {
    datasets: ["synthetic polynomial samples", "finite-difference grids", "random 0/1 matrices", "permutation groups of order 6"],
    tools: ["SymPy", "NumPy", "Jupyter + Matplotlib", "Lean 4"],
    metrics: ["symbolic simplification correctness", "proof step count", "numerical residual", "counterexample count"],
    baselines: ["direct enumeration", "textbook closed form", "brute-force search"],
    failures: ["non-commutative operation treated as commutative", "division by zero", "empty set edge case"],
    sources: ["https://docs.sympy.org/", "https://lean-lang.org/"],
  },
  "linear-algebra": {
    datasets: ["MNIST raw pixels", "synthetic ill-conditioned matrices", "20 newsgroups TF-IDF", "a 3×4 rank-2 test matrix"],
    tools: ["NumPy/SciPy", "PyTorch", "JAX", "C++ Eigen"],
    metrics: ["relative reconstruction error", "singular-value spectrum error", "wall-clock time", "condition number"],
    baselines: ["np.linalg.svd", "power iteration", "closed-form normal equations"],
    failures: ["singular covariance matrix", "forgetting to center before PCA", "catastrophic cancellation in Gram matrix"],
    sources: ["https://numpy.org/doc/stable/reference/linalg.html", "https://arxiv.org/abs/0909.4061"],
  },
  calculus: {
    datasets: ["Rosenbrock function", "synthetic scalar functions", "finite-difference grids", "logistic-loss surfaces"],
    tools: ["SymPy", "JAX autodiff", "NumPy", "Matplotlib"],
    metrics: ["truncation error", "gradient-check maximum error", "convergence order", "absolute residual"],
    baselines: ["central finite differences", "symbolic derivative", "analytic closed form"],
    failures: ["step size too small → cancellation", "step size too large → truncation error", "non-smooth kink"],
    sources: ["https://docs.jax.dev/en/latest/automatic-differentiation.html", "https://docs.sympy.org/"],
  },
  "probability-statistics": {
    datasets: ["synthetic mixtures of Gaussians", "UCI adult", "bootstrap resamples of a small dataset", "coin-flip sequences"],
    tools: ["PyMC", "NumPy", "SciPy.stats", "Stan"],
    metrics: ["log-likelihood", "posterior predictive check", "coverage of 95% intervals", "KS statistic"],
    baselines: ["plug-in MLE", "uniform prior", "normal approximation"],
    failures: ["label leakage into prior", "improper prior giving divergent posterior", "non-iid bootstrap"],
    sources: ["https://www.pymc.io/", "https://mc-stan.org/"],
  },
  optimization: {
    datasets: ["quadratic with κ=1000", "Rosenbrock d=2", "logistic regression on UCI breast cancer", "synthetic saddle"],
    tools: ["PyTorch", "NumPy", "JAX optax", "SciPy.optimize"],
    metrics: ["gradient norm", "function suboptimality", "steps to tolerance", "wall-clock to target"],
    baselines: ["vanilla SGD", "L-BFGS", "closed-form solution"],
    failures: ["divergence above 2/L", "momentum overshoot", "bias-corruption after checkpoint restore"],
    sources: ["https://docs.pytorch.org/docs/stable/optim.html", "https://arxiv.org/abs/1804.07611"],
  },
  "information-theory": {
    datasets: ["synthetic Bernoulli pairs", "WikiText-103 sample", "discretized Gaussian grids", "token frequency tables"],
    tools: ["NumPy", "SciPy.stats", "PyTorch", "custom entropy estimator"],
    metrics: ["estimated KL (nats)", "cross-entropy", "coding rate (bits/token)", "estimation bias"],
    baselines: ["plug-in estimator", "MLE with smoothing", "Jensen-Shannon distance"],
    failures: ["zero-probability events giving infinite KL", "differential entropy negative", "undersampled tails"],
    sources: ["https://arxiv.org/abs/1003.0154", "https://docs.scipy.org/doc/scipy/reference/stats.html"],
  },
  "discrete-math": {
    datasets: ["Karate Club graph", "random DAGs with 50 nodes", "synthetic interval schedules", "8-puzzle states"],
    tools: ["NetworkX", "Python heapq", "OR-Tools", "custom DP table"],
    metrics: ["path optimality", "nodes expanded", "memory usage", "approximation ratio"],
    baselines: ["BFS", "Dijkstra", "greedy heuristic"],
    failures: ["cycle in supposed DAG", "integer overflow in counting", "inconsistent heuristic"],
    sources: ["https://networkx.org/documentation/stable/", "https://developers.google.com/optimization"],
  },
  "computer-science": {
    datasets: ["synthetic 10M-row CSV", "random key-value workload", "toy compiler IR", "system trace logs"],
    tools: ["Python + Cython", "Rust", "C++17", "perf/valgrind"],
    metrics: ["throughput (ops/s)", "p99 latency", "allocation count", "cache miss rate"],
    baselines: ["naive Python loop", "stdlib dict", "single-threaded version"],
    failures: ["use-after-free", "data race", "false sharing", "N+1 query pattern"],
    sources: ["https://doc.rust-lang.org/book/", "https://perf.wiki.kernel.org/"],
  },
  "machine-learning": {
    datasets: ["UCI adult", "CIFAR-10", "IMDb reviews", "synthetic imbalanced binary classification"],
    tools: ["scikit-learn", "NumPy from scratch", "XGBoost", "PyTorch"],
    metrics: ["ROC-AUC", "balanced accuracy", "Brier score", "test-set calibration error"],
    baselines: ["majority-class predictor", "logistic regression", "random forest"],
    failures: ["train/test leakage", "class-imbalance collapse", "hyperparameter search overfitting validation set"],
    sources: ["https://scikit-learn.org/stable/", "https://xgboost.readthedocs.io/"],
  },
  "deep-learning": {
    datasets: ["MNIST", "CIFAR-10", "WikiText-2", "synthetic function-fitting task"],
    tools: ["PyTorch", "NumPy from scratch", "JAX/Flax", "TensorBoard"],
    metrics: ["validation accuracy", "gradient-norm distribution", "loss curvature", "activation sparsity"],
    baselines: ["2-layer MLP", "linear model", "random initialized untrained net"],
    failures: ["vanishing gradients", "dead ReLUs", "batch-norm train/eval mismatch"],
    sources: ["https://pytorch.org/docs/stable/", "https://arxiv.org/abs/1502.03167"],
  },
  "generative-ai": {
    datasets: ["TinyStories", "OpenWebText sample", "WikiText-103", "Alpaca instruction set"],
    tools: ["PyTorch", "Hugging Face Transformers", "tokenizers", "vLLM"],
    metrics: ["perplexity", "token/character ratio", "exact-match", "tokens/s and KV-cache memory"],
    baselines: ["n-gram LM", "untrained transformer", "greedy decoding"],
    failures: ["train/serving tokenization mismatch", "causal-mask leakage", "KV-cache growth OOM"],
    sources: ["https://huggingface.co/docs/transformers/", "https://docs.vllm.ai/"],
  },
  "reinforcement-learning": {
    datasets: ["Gymnasium CartPole", "Atari Pong", "MuJoCo HalfCheetah", "custom gridworld"],
    tools: ["Gymnasium", "Stable-Baselines3", "PyTorch", "Brax"],
    metrics: ["episodic return", "sample efficiency", "value-estimation error", "wall-clock steps/s"],
    baselines: ["random policy", "DQN", "PPO"],
    failures: ["reward hacking", "off-policy bias", "catastrophic forgetting in replay"],
    sources: ["https://gymnasium.farama.org/", "https://stable-baselines3.readthedocs.io/"],
  },
  "computer-vision": {
    datasets: ["CIFAR-10", "COCO subset", "Oxford flowers", "synthetic shapes dataset"],
    tools: ["PyTorch/torchvision", "OpenCV", "Albumentations", "Detectron2"],
    metrics: ["top-1 accuracy", "mAP@0.5", "IoU", "inference latency"],
    baselines: ["linear classifier on pixels", "HOG + SVM", "pretrained ResNet"],
    failures: ["normalization mismatch", "train/val augmentation leakage", "label-offset bug"],
    sources: ["https://pytorch.org/vision/stable/", "https://docs.opencv.org/"],
  },
  "speech-audio": {
    datasets: ["LibriSpeech dev-clean", "ESC-50", "TIMIT subset", "synthetic sinusoid mixtures"],
    tools: ["librosa", "torchaudio", "whisper.cpp", "Wav2Vec2"],
    metrics: ["WER", "mel-cepstral distortion", "accuracy", "RTF (real-time factor)"],
    baselines: ["MFCC + GMM", "majority class", "unadapted pretrained model"],
    failures: ["sample-rate mismatch", "silence misclassification", "spectrogram leakage across splits"],
    sources: ["https://librosa.org/doc/latest/", "https://pytorch.org/audio/stable/"],
  },
  "ai-agents": {
    datasets: ["HotpotQA", "SWE-bench Lite", "WebArena subset", "custom tool-use traces"],
    tools: ["LangGraph", "OpenAI Agents SDK", "custom tool executor", "tavily-like mock search"],
    metrics: ["task success rate", "steps to completion", "tool-call precision", "cost per task"],
    baselines: ["single-shot answer", "ReAct without memory", "random tool selection"],
    failures: ["prompt injection via tool output", "infinite tool loop", "memory poisoning"],
    sources: ["https://langchain-ai.github.io/langgraph/", "https://openai.github.io/openai-agents-python/"],
  },
  evaluation: {
    datasets: ["MMLU", "GSM8K", "TruthfulQA", "a held-out internal eval set"],
    tools: ["lm-evaluation-harness", "custom eval runner", "bootstrap CI script", "weights & biases"],
    metrics: ["accuracy with 95% CI", "calibration ECE", "contamination rate", "effect size"],
    baselines: ["reported paper number", "random guess", "previous model checkpoint"],
    failures: ["benchmark contamination", "answer parsing mismatch", "selective reporting of best seed"],
    sources: ["https://github.com/EleutherAI/lm-evaluation-harness", "https://arxiv.org/abs/2109.07958"],
  },
  "gpu-infrastructure": {
    datasets: ["synthetic GEMM shapes", "1B-parameter toy model", "KV-cache traces", "NCCL benchmark suite"],
    tools: ["CUDA C++", "Triton", "Nsight Compute", "PyTorch DDP/FSDP"],
    metrics: ["TFLOPs", "memory bandwidth GB/s", "occupancy", "step time (ms)"],
    baselines: ["cuBLAS/flash-attn reference", "naive CUDA kernel", "single-GPU run"],
    failures: ["uncoalesced memory access", "bank conflicts", "deadlock in collective", "OOM from fragmentation"],
    sources: ["https://docs.nvidia.com/cuda/", "https://triton-lang.org/"],
  },
  "research-specializations": {
    datasets: ["a small transformer checkpoint", "synthetic causal DAG", "science benchmark subset", "open research problem statement"],
    tools: ["PyTorch", "TransformerLens", "causal-learn", "custom probing scripts"],
    metrics: ["causal effect size", "probe accuracy", "reproduction gap", "novelty-check coverage"],
    baselines: ["random intervention", "linear probe", "published baseline"],
    failures: ["confounded intervention", "post-hoc hypothesis", "irreproducible seed"],
    sources: ["https://transformerlensorg.github.io/TransformerLens/", "https://arxiv.org/"],
  },
};

const DEFAULT_POOL: Pool = POOLS["machine-learning"];

type Kind = {
  slug: string;
  kind: TaskKind;
  label: string;
  minutes: number;
  instruction: (c: Context) => string;
  deliverable: (c: Context) => string;
  criteria: (c: Context) => string[];
  validation: (c: Context) => string;
  outcomes: (c: Context) => string[];
};

type Context = {
  title: string;
  domainId: string;
  dataset: string;
  tool: string;
  metric: string;
  baseline: string;
  failure: string;
  source: string;
  param: string;
};

const KINDS: Kind[] = [
  {
    slug: "implement", kind: "implementation", label: "Implement from scratch", minutes: 120,
    instruction: (c) => `Derive ${c.title} on paper, then implement it in ${c.tool} without calling a library function that solves it. Verify on ${c.dataset} against a hand-worked 3-row example before scaling up. Record every assumption you make.`,
    deliverable: (c) => `A tested module implementing ${c.title}, a derivation note, and a passing assertion script on ${c.dataset}.`,
    criteria: () => ["Code runs from a clean checkout with one command", "At least 5 unit tests pass", "Hand-worked example matches library output", "Complexity stated in code comments"],
    validation: (c) => `Compare against ${c.baseline} and report ${c.metric}.`,
    outcomes: (c) => [`Implement ${c.title} from first principles`, "Verify numerical correctness on a tiny example"],
  },
  {
    slug: "debug", kind: "debugging", label: "Debug injected faults", minutes: 75,
    instruction: (c) => `Take your ${c.title} implementation and deliberately inject three faults: (1) ${c.failure}, (2) an off-by-one error in indexing, (3) a wrong update sign. Use assertions, gradient checks and profiling to locate and fix each one. Document the symptom that revealed each fault.`,
    deliverable: (c) => `A bug-report table for ${c.title} with 3 faults, symptoms, root causes and patches.`,
    criteria: () => ["Each injected fault was found by an automated check", "Regression tests added for all three faults", "Root cause explained, not just patched"],
    validation: (c) => `All tests pass and ${c.metric} returns to the pre-fault value.`,
    outcomes: (c) => [`Diagnose ${c.title} failures systematically`, "Write regression tests for subtle implementation bugs"],
  },
  {
    slug: "experiment", kind: "experiment", label: "Controlled experiment", minutes: 150,
    instruction: (c) => `Design a controlled experiment for ${c.title} on ${c.dataset}. Sweep ${c.param} over at least 5 values, hold everything else fixed, use 3 seeds, and report ${c.metric} with confidence intervals. State the hypothesis before running anything.`,
    deliverable: (c) => `A pre-registered hypothesis, results table, plot with error bars, and a one-paragraph interpretation for ${c.title}.`,
    criteria: () => ["Hypothesis written before results were seen", "At least 3 seeds reported", "Confidence intervals computed", "Failure to reject is discussed honestly"],
    validation: (c) => `Compare the trend to ${c.baseline} and explain any reversal.`,
    outcomes: (c) => [`Design a valid experiment around ${c.title}`, "Quantify uncertainty in ${c.metric}"],
  },
  {
    slug: "ablation", kind: "ablation", label: "Component ablation", minutes: 135,
    instruction: (c) => `Ablate three components of ${c.title} on ${c.dataset}: remove the core mechanism, replace it with ${c.baseline}, and randomize it. Measure ${c.metric}. Rank components by how much performance collapses.`,
    deliverable: (c) => `An ablation matrix for ${c.title} with 4 conditions and a clear statement of which component matters most.`,
    criteria: () => ["All conditions share identical seeds and budgets", "At least one null result reported", "Component ranking justified by numbers"],
    validation: (c) => `The full method beats every ablation on ${c.metric} by a statistically meaningful margin.`,
    outcomes: (c) => ["Run informative ablations", "Distinguish essential components from decorative ones"],
  },
  {
    slug: "benchmark", kind: "benchmark", label: "Systems benchmark", minutes: 105,
    instruction: (c) => `Benchmark ${c.title} against ${c.baseline} on ${c.dataset} using ${c.tool}. Report ${c.metric}, peak memory, wall-clock time and throughput. Warm up properly, repeat at least 10 times, and report median plus p95.`,
    deliverable: (c) => `A reproducible benchmark script and table for ${c.title} with hardware and software versions recorded.`,
    criteria: () => ["Hardware and library versions recorded", "Warmup and repetitions documented", "Memory and time both measured", "No cherry-picked run"],
    validation: (c) => `Another person can reproduce the numbers within measurement noise.`,
    outcomes: (c) => ["Measure systems performance honestly", "Identify memory- versus compute-bound regimes"],
  },
  {
    slug: "reproduce", kind: "reproduction", label: "Paper-style reproduction", minutes: 210,
    instruction: (c) => `Reproduce a published result involving ${c.title}. Find one primary source at ${c.source}, reconstruct the setup on ${c.dataset}, run the core experiment and document every discrepancy from the reported numbers.`,
    deliverable: (c) => `A reproduction report for ${c.title}: setup, commands, reproduced numbers, discrepancies and likely causes.`,
    criteria: () => ["Primary source cited with exact section/table", "At least one discrepancy investigated", "All hyperparameters and seeds recorded", "Ablation or sensitivity check included"],
    validation: (c) => `Report ${c.metric} against the published value and quantify the gap.`,
    outcomes: (c) => ["Reproduce research from a primary source", "Diagnose why reproductions diverge"],
  },
  {
    slug: "visualize", kind: "visualization", label: "Mathematical visualization", minutes: 90,
    instruction: (c) => `Build an interactive visualization of ${c.title} that exposes its mathematics: show the governing equation, the state variables and how ${c.param} changes the outcome. Use ${c.dataset} as concrete input.`,
    deliverable: (c) => `An interactive plot or notebook for ${c.title} with a written explanation linking every visual element to an equation.`,
    criteria: () => ["At least one interactive parameter", "Axes and units labelled", "Mathematical interpretation written", "No decorative elements that teach nothing"],
    validation: (c) => `A reader can predict the effect of ${c.param} before moving the slider.`,
    outcomes: (c) => ["Connect visuals to derivations", "Communicate ${c.title} geometrically"],
  },
  {
    slug: "failure", kind: "experiment", label: "Failure-mode hunt", minutes: 100,
    instruction: (c) => `Force ${c.title} to fail in at least three distinct ways on ${c.dataset}. Include the domain-specific mode (${c.failure}), a data-distribution failure, and a scale failure. For each, identify which assumption was violated and how to detect it automatically.`,
    deliverable: (c) => `A failure-mode catalogue for ${c.title} with reproduction scripts and detection tests.`,
    criteria: () => ["Three distinct failure modes reproduced", "Automatic detector for each", "Assumption-violation analysis written"],
    validation: (c) => `Detectors fire before ${c.metric} degrades catastrophically.`,
    outcomes: (c) => ["Anticipate how ${c.title} breaks", "Build early-warning detectors"],
  },
  {
    slug: "optimize", kind: "optimization", label: "Optimize latency or memory", minutes: 150,
    instruction: (c) => `Profile ${c.title} in ${c.tool}, identify the dominant cost, and optimize it without changing the mathematical result. Try vectorization, caching and a lower-precision path where safe. Re-benchmark ${c.metric}.`,
    deliverable: (c) => `Before/after profile, optimization notes, and a correctness-equivalence test for ${c.title}.`,
    criteria: () => ["Profile identifies the bottleneck with evidence", "At least 20% improvement or a documented reason none was possible", "Numerical equivalence verified", "Trade-offs recorded"],
    validation: (c) => `Outputs match ${c.baseline} within tolerance while ${c.metric} improves.`,
    outcomes: (c) => ["Profile before optimizing", "Make principled speed/accuracy trade-offs"],
  },
  {
    slug: "error-analysis", kind: "error_analysis", label: "Error analysis", minutes: 110,
    instruction: (c) => `Run ${c.title} on ${c.dataset} and manually inspect at least 50 wrong outputs. Build a taxonomy of error types, quantify each category, and identify the largest fixable source. Do not propose a fix before the taxonomy is complete.`,
    deliverable: (c) => `An annotated error sample and ranked error taxonomy for ${c.title} with counts and percentages.`,
    criteria: () => ["At least 50 errors inspected by hand", "Categories mutually exclusive", "Largest category backed by counts", "Fixability assessed"],
    validation: (c) => `Explain how the dominant error affects ${c.metric}.`,
    outcomes: (c) => ["Do rigorous qualitative error analysis", "Prioritize work by measured error mass"],
  },
  {
    slug: "research", kind: "research", label: "Novel variant study", minutes: 240,
    instruction: (c) => `Formulate a falsifiable hypothesis about a novel variant of ${c.title}. Literature-check ${c.source}, implement the variant on ${c.dataset}, compare to ${c.baseline} with 3 seeds, and write a short paper-style report including limitations and a negative result if you find one.`,
    deliverable: (c) => `A 2-page research note on a variant of ${c.title}: hypothesis, method, experiments, result, limitations.`,
    criteria: () => ["Hypothesis is falsifiable and stated in advance", "Related work cited from primary sources", "At least one ablation included", "Limitations section is specific"],
    validation: (c) => `A skeptical reader can see exactly what would falsify the claim about ${c.title}.`,
    outcomes: (c) => ["Formulate and test an original hypothesis", "Communicate research honestly"],
  },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const PARAMS = ["step size", "batch size", "model width", "depth", "regularization strength", "temperature", "seed", "context length", "number of components", "learning-rate schedule"];

const CAPSTONE_SEEDS: Record<string, string[]> = {
  mathematics: ["Independence proofs for learned invariants", "Numerical stability of high-dimensional matrix identities", "A counterexample search tool for false AI folklore"],
  "linear-algebra": ["Sketching-based SVD at 1B parameters", "Low-rank adapter geometry and rank selection", "Numerical rank under mixed precision"],
  calculus: ["Automatic differentiation beyond Euclidean geometry", "Sensitivity analysis of large-model objectives", "Curvature estimation without full Hessians"],
  "probability-statistics": ["Calibrated uncertainty for foundation models", "Conformal prediction under distribution shift", "Scaler-independent Bayesian inference"],
  optimization: ["Schedule-free training at scale", "Adaptive optimizers under heavy-tailed noise", "Implicit bias measurement in overparameterized nets"],
  "information-theory": ["Information bottleneck probes of deep networks", "Compression-based generalization bounds in practice", "Estimating mutual information in high dimensions"],
  "discrete-math": ["Graph algorithms for distributed training topologies", "Exact combinatorial search for architecture design", "Scheduling proofs for pipeline parallelism"],
  "computer-science": ["A profiler-guided training loop redesign", "Lock-free replay buffer for multi-agent RL", "Deterministic rebuild of a training environment"],
  "machine-learning": ["Contamination-resistant benchmark construction", "A fair comparison protocol for tabular algorithms", "Generalization under covariate shift audit"],
  "deep-learning": ["Sparse training with structured masks", "Scaling normalization choices with depth", "A reproducible study of double descent"],
  "generative-ai": ["Long-context KV-cache compression benchmark", "Tokenization fairness across languages", "Speculative decoding without distribution drift"],
  "reinforcement-learning": ["Offline RL evaluation without online rollouts", "Reward-hacking detection suite", "Sample-efficient multi-task policy transfer"],
  "computer-vision": ["Open-vocabulary detection leakage audit", "3D consistency of generative views", "Domain generalization on shifted weather"],
  "speech-audio": ["Streaming ASR latency-accuracy frontier", "Speaker leakage in diarization datasets", "Audio tokenizer robustness to codec artifacts"],
  "ai-agents": ["Long-horizon reliability under tool failures", "Multi-agent communication protocol ablation", "Prompt-injection-resistant tool sandbox"],
  evaluation: ["A contamination audit for a popular LLM benchmark", "LLM-as-judge bias quantification", "Statistical power analysis of eval suites"],
  "gpu-infrastructure": ["Tiled attention kernel with measured roofline", "FSDP communication-computation overlap study", "Memory-fragmentation-aware batching"],
  "research-specializations": ["Mechanistic circuit validation with interventions", "Scalable oversight protocol experiment", "Neural operator comparison on a PDE family"],
};

export function generatePracticalTasks(concepts: Concept[]): Task[] {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const tasks: Task[] = [];
  let serial = 0;

  for (const c of concepts) {
    const pool = POOLS[c.domainId] ?? DEFAULT_POOL;
    const h = hash(c.id);
    const ctxBase: Omit<Context, "param"> = {
      title: c.title,
      domainId: c.domainId,
      dataset: pool.datasets[h % pool.datasets.length],
      tool: pool.tools[(h >> 3) % pool.tools.length],
      metric: pool.metrics[(h >> 6) % pool.metrics.length],
      baseline: pool.baselines[(h >> 9) % pool.baselines.length],
      failure: pool.failures[(h >> 12) % pool.failures.length],
      source: pool.sources[(h >> 15) % pool.sources.length],
    };

    let previous: string | undefined = byId.has(c.id) && c.status === "deep" ? `lesson-${c.id}` : undefined;
    KINDS.forEach((k, ki) => {
      const ctx: Context = { ...ctxBase, param: PARAMS[(h + ki * 7) % PARAMS.length] };
      const id = `practical-${c.id}-${k.slug}`;
      const minutes = Math.max(45, k.minutes + (h % 5) * 10 - 20 + ki * 3);
      const difficulty = ki < 2 ? "foundational" : ki < 5 ? "intermediate" : ki < 9 ? "advanced" : "research";
      tasks.push({
        id,
        title: `${k.label}: ${c.title}`,
        domainId: c.domainId,
        kind: k.kind,
        difficulty,
        estMinutes: minutes,
        prerequisites: previous ? [previous] : [],
        instructions: k.instruction(ctx),
        outcomes: k.outcomes(ctx),
        resources: [`/concept/${c.id}`, ctx.source, `/labs`],
        deliverable: k.deliverable(ctx),
        completionCriteria: k.criteria(ctx),
        validation: k.validation(ctx),
        relatedConcepts: [c.id],
        href: `/tasks?open=${id}`,
      });
      previous = id;
      serial++;
    });
  }

  // Capstone tasks bring the total to exactly PRACTICAL_TARGET.
  const domains = Array.from(new Set(concepts.map((c) => c.domainId)));
  let di = 0;
  while (serial < PRACTICAL_TARGET) {
    const domainId = domains[di % domains.length];
    const seeds = CAPSTONE_SEEDS[domainId] ?? DEFAULT_POOL.datasets;
    const seed = seeds[Math.floor(di / domains.length) % seeds.length];
    const round = Math.floor(di / (domains.length * seeds.length));
    const pool = POOLS[domainId] ?? DEFAULT_POOL;
    const id = `capstone-${domainId}-${serial}`;
    const anchor = concepts.find((c) => c.domainId === domainId && c.status === "deep") ?? concepts.find((c) => c.domainId === domainId);
    const prerequisite = tasks.find((t) => t.id === `practical-${anchor?.id}-research`)?.id;
    tasks.push({
      id,
      title: `Research capstone: ${seed}${round ? ` (round ${round + 1})` : ""}`,
      domainId,
      kind: "research",
      difficulty: "research",
      estMinutes: 300 + (di % 4) * 60,
      prerequisites: prerequisite ? [prerequisite] : [],
      instructions: `Problem: ${seed}. Use ${pool.datasets[di % pool.datasets.length]} and ${pool.tools[di % pool.tools.length]}. Literature-review ${pool.sources[di % pool.sources.length]}, write a falsifiable hypothesis, implement a prototype, run at least 3 seeds plus one ablation, and compare against ${pool.baselines[di % pool.baselines.length]} on ${pool.metrics[di % pool.metrics.length]}. Finish with a limitation section and a reproduction script.`,
      outcomes: ["Independently define and investigate a research problem", "Produce evidence that could falsify your own hypothesis"],
      resources: [pool.sources[di % pool.sources.length], "/workspace", "/papers"],
      deliverable: `A public repository, a 3-page research note, and a recorded demo for: ${seed}.`,
      completionCriteria: ["Hypothesis registered before experiments", "At least 3 seeds and one ablation", "Primary sources cited", "Limitations and failed attempts documented", "Repo builds from a clean clone"],
      validation: `A reviewer can rerun the study and reproduce ${pool.metrics[di % pool.metrics.length]} within uncertainty.`,
      relatedConcepts: anchor ? [anchor.id] : [],
      href: "/workspace?tab=ideas",
    });
    serial++;
    di++;
  }

  return tasks;
}

export const PRACTICAL_KINDS = KINDS.map((k) => ({ slug: k.slug, kind: k.kind, label: k.label }));
