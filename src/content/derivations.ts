import type { Difficulty, Task } from "@/lib/types";
import { deepDerivations } from "@/content/deepDerivations";

export interface Derivation {
  id: string;
  title: string;
  domainId: string;
  type: "theory" | "experiment";
  difficulty: Difficulty;
  estMinutes: number;
  statement: string;
  assumptions: string[];
  steps: string[];
  result: string;
  verification: string;
  failure: string;
  conceptId?: string;
  papers: string[];
  tags: string[];
  /** True only when the steps were written for this specific derivation. */
  authored?: boolean;
  /** The single step that makes the result work, shown before the steps. */
  crux?: string;
}

type Pool = { method: string; check: string; failure: string; paper: string };
const POOLS: Record<string, Pool> = {
  mathematics: { method: "an epsilon-delta or algebraic argument", check: "a hand-computed two-variable example and a numerical residual", failure: "the continuity or finiteness assumption fails", paper: "higham2002" },
  "linear-algebra": { method: "an eigendecomposition or SVD argument", check: "a 3×3 matrix computed by hand and with NumPy", failure: "the matrix is singular or severely ill-conditioned", paper: "golub1996" },
  calculus: { method: "a Taylor expansion with bounded remainder", check: "finite differences against the analytic derivative", failure: "the function is not differentiable at the point", paper: "bengio1994" },
  "probability-statistics": { method: "conditioning and the law of total expectation", check: "a small discrete distribution enumerated by hand", failure: "independence or integrability fails", paper: "cover1965" },
  optimization: { method: "the descent lemma and telescoping sum", check: "a quadratic with known optimum and condition number", failure: "the step size exceeds the smoothness bound", paper: "bottou2018" },
  "information-theory": { method: "Jensen's inequality applied to log", check: "KL computed on two Bernoulli distributions", failure: "a zero-probability event makes KL undefined", paper: "shannon1948" },
  "discrete-math": { method: "induction on path length or subproblem size", check: "a five-node graph enumerated exhaustively", failure: "the graph contains a cycle", paper: "cormen2009" },
  "computer-science": { method: "amortized analysis of operation counts", check: "a microbenchmark with measured allocations", failure: "contention or cache effects invalidate the model", paper: "drepper2007" },
  "machine-learning": { method: "empirical risk decomposition and a bias-variance split", check: "a synthetic dataset with known Bayes risk", failure: "the test distribution differs from training", paper: "hastie2001" },
  "deep-learning": { method: "the chain rule through the computational graph", check: "gradient checks against central differences", failure: "saturated activations zero the gradient", paper: "rumelhart1986" },
  "generative-ai": { method: "autoregressive factorization and a likelihood bound", check: "perplexity on a toy corpus computed by hand", failure: "train/serve tokenization mismatch", paper: "transformer2017" },
  "reinforcement-learning": { method: "the Bellman optimality recursion", check: "a two-state MDP solved exactly", failure: "the reward is unbounded or γ ≥ 1", paper: "sutton1988" },
  "computer-vision": { method: "a convolution sum with sharing and stride arithmetic", check: "a 4×4 image with a 2×2 kernel by hand", failure: "padding changes the assumed output size", paper: "lenet1998" },
  "speech-audio": { method: "the discrete Fourier transform and windowing", check: "a synthetic 440 Hz sine wave", failure: "sample-rate mismatch or aliasing", paper: "davis1980" },
  "ai-agents": { method: "a decision-theoretic expected-utility argument", check: "a three-step mock tool trace", failure: "tool failure breaks the assumed transition model", paper: "react2022" },
  evaluation: { method: "bootstrap resampling and a t-based interval", check: "a synthetic score vector with known variance", failure: "samples are not independent", paper: "efron1979" },
  "gpu-infrastructure": { method: "the roofline model and tiling arithmetic", check: "a small GEMM timed against cuBLAS", failure: "memory traffic dominates the assumed compute bound", paper: "flashattention2022" },
  "research-specializations": { method: "a causal intervention and specificity control", check: "a patched activation on a controlled sample", failure: "the intervention changes multiple variables at once", paper: "circuits2020" },
};

const SEEDS: Record<string, string[]> = {
  mathematics: [
    "Cauchy–Schwarz inequality", "Triangle inequality in Euclidean space", "AM–GM inequality", "Jensen's inequality for convex functions", "Bernoulli's inequality", "Binomial theorem", "Geometric series sum", "Arithmetic–geometric mean convergence", "Induction on factorial growth", "Boundedness of monotone sequences", "Definition of a limit", "Continuity of composition", "Intermediate value theorem", "Bolzano–Weierstrass theorem", "Rank–nullity theorem", "Determinant multiplicativity", "Eigenvalue trace identity", "Gram–Schmidt orthogonality", "Cauchy–Schwarz in function spaces", "Hölder's inequality", "Minkowski inequality", "Young's inequality", "Fenchel–Young inequality", "Convexity of log-sum-exp", "Lipschitz constant of a quadratic", "Spectral radius bound", "Taylor's theorem with remainder", "Poisson summation formula",
  ],
  "linear-algebra": [
    "Matrix multiplication associativity", "Determinant of a product", "Inverse of a 2×2 matrix", "Rank–nullity theorem", "Eigenbasis diagonalization", "Spectral theorem for symmetric matrices", "Singular value decomposition", "Eckart–Young low-rank bound", "PCA via variance maximization", "Gram–Schmidt QR decomposition", "Cholesky factorization", "LU decomposition with pivoting", "Woodbury matrix identity", "Sherman–Morrison update", "Kronecker product eigenvalues", "Rayleigh quotient bound", "Courant–Fischer min–max", "Spectral norm as largest singular value", "Frobenius norm submultiplicativity", "Pseudoinverse properties", "Covariance eigenvalue decomposition", "Whitening transformation", "Nyström approximation error", "Matrix differential of a trace", "Derivative of log-det", "Derivative of an inverse", "Trace cyclic property", "Kronecker-factored Fisher approximation",
  ],
  calculus: [
    "Derivative of a product", "Chain rule for compositions", "Implicit differentiation", "Gradient of a quadratic form", "Gradient of log-sum-exp", "Hessian of logistic loss", "Taylor expansion of exp", "Taylor remainder bound", "L'Hopital's rule", "Directional derivative identity", "Jacobian of a linear map", "Jacobian of a matrix-vector product", "Gradient of a norm", "Subgradient of absolute value", "Gradient of cross-entropy with softmax", "Derivative of a determinant", "Derivative of an inverse matrix", "Lagrange multiplier conditions", "KKT stationarity", "Envelope theorem", "Implicit function theorem for bilevel tuning", "Integration by parts", "Fundamental theorem of calculus", "Change of variables", "Line integral of a gradient field", "Divergence theorem", "ODE existence intuition", "Adjoint sensitivity derivative",
  ],
  "probability-statistics": [
    "Bayes' theorem", "Law of total probability", "Law of total expectation", "Law of total variance", "Variance of a sum", "Expectation of indicator variables", "Markov inequality", "Chebyshev inequality", "Hoeffding inequality", "Central limit theorem sketch", "Bernoulli MLE", "Gaussian MLE", "MAP with a Gaussian prior", "Beta-Binomial conjugacy", "Gamma-Poisson conjugacy", "Cramer–Rao bound", "Fisher information of Bernoulli", "Maximum entropy of the Gaussian", "Cross-entropy minimization", "KL non-negativity", "Jensen–Shannon symmetry", "Mutual information chain rule", "Data processing inequality", "Bootstrap variance", "Confidence interval for a mean", "Multiple-testing FDR control", "Propensity score balancing", "Do-calculus backdoor criterion",
  ],
  optimization: [
    "Descent lemma for L-smooth f", "Gradient descent convergence to stationarity", "Convex GD rate O(1/t)", "Strongly convex linear convergence", "Gradient descent with exact line search", "Armijo sufficient decrease", "Wolfe conditions existence", "Momentum convergence for quadratics", "Nesterov accelerated gradient bound", "Polyak heavy-ball momentum", "SGD variance decomposition", "SVRG variance reduction", "SAGA convergence sketch", "Adam bias correction", "AdamW decoupled decay", "AdaGrad regret bound", "RMSProp effective step size", "Newton step derivation", "Newton quadratic convergence", "Quasi-Newton secant equation", "BFGS positivity preservation", "L-BFGS two-loop recursion", "KKT conditions for convex QP", "Lagrangian duality and weak duality", "Strong duality under Slater", "ADMM update derivation", "Proximal operator of L1", "Trust-region subproblem solution",
  ],
  "information-theory": [
    "Entropy of Bernoulli", "Entropy of a Gaussian", "Chain rule for entropy", "Mutual information symmetry", "Conditional mutual information", "KL between Gaussians", "Cross-entropy relation to KL", "Gibbs inequality", "Jensen–Shannon divergence bounds", "Fisher information equals KL curvature", "Cramer–Rao from Cauchy–Schwarz", "Rate–distortion of a Gaussian", "Shannon source coding bound", "Huffman optimality", "Kraft inequality", "Channel capacity of BEC", "Data processing inequality proof", "Information bottleneck objective", "Minimum description length scoring", "Entropy regularization in RL", "Mutual information lower bound", "Differential entropy of uniform", "Maximum entropy under constraints", "Coding view of quantization", "Entropy of softmax", "Attention entropy collapse", "Tokenizer compression rate", "Rate–distortion of KV cache",
  ],
  "discrete-math": [
    "Sum of first n integers", "Geometric series identity", "Binomial coefficient recurrence", "Inclusion–exclusion principle", "Pigeonhole principle", "Induction on binary trees", "DFS topological order correctness", "Dijkstra correctness", "Bellman–Ford relaxation", "Kruskal cut property", "Prim cut property", "Huffman greedy optimality", "Edit distance recurrence", "Longest common subsequence recurrence", "Knapsack dynamic programming", "Matrix chain multiplication", " Floyd–Warshall recurrence", "Randomized quicksort expected time", "Bloom filter false-positive rate", "Amortized push-pop stack", "Binary heap insert cost", "Graph coloring lower bound", "Network flow max-flow min-cut", "SAT reduction intuition", "VC dimension of intervals", "PAC sample complexity", "Rademacher complexity bound", "Concentration for randomized algorithms",
  ],
  "computer-science": [
    "Hash table expected lookup", "Bloom filter sizing", "LRU cache hit ratio model", "Amortized dynamic array resize", "Binary search tree height bound", "B-tree fanout and depth", "Merge sort recurrence", "Quickselect expected linear time", "Dijkstra with heap complexity", "BFS queue invariant", "Union-find path compression", "Thread scheduling fairness model", "Virtual address translation cost", "Cache line hit rate model", "Disk block transfer time", "TCP throughput bound", "Consensus quorum intersection", "Paxos majority safety", "CAP impossibility sketch", "Two-phase commit blocking", "Transaction serializability", "Mutex contention model", "Message queue backpressure", "Distributed trace sampling", "Checkpoint write cost", "Shard rebalance cost", "Garbage collection pause bound", "Memory allocator fragmentation model",
  ],
  "machine-learning": [
    "Linear regression normal equations", "Ridge regression closed form", "Lasso soft-thresholding", "Logistic regression gradient", "Naive Bayes posterior", "Bias-variance decomposition", " PAC generalization bound", "VC dimension of halfspaces", "Rademacher complexity bound", "Gradient boosting functional descent", "AdaBoost exponential loss", "Bagging variance reduction", "SVM max-margin dual", "Kernel trick reproducing property", "Gaussian process posterior", "K-means alternating minimization", "DBSCAN density reachability", "PCA via covariance eigenvalues", "ICA independence objective", "Cross-validation bias", "AUC probabilistic interpretation", "Brier score decomposition", "Calibration error bound", "Importance sampling estimator", "Active learning query strategy", "Transfer learning bound", "Multi-task shared representation", "Federated averaging convergence",
  ],
  "deep-learning": [
    "Backpropagation chain rule", "Gradient through a linear layer", "Gradient through softmax", "Cross-entropy gradient simplification", "ReLU derivative and dead units", "Sigmoid saturation derivative", "Batch norm forward statistics", "Batch norm backward gradient", "Layer norm invariance", "Residual gradient flow", "Dropout expected scale", "Weight initialization variance", "Vanishing gradient in RNNs", "LSTM gate gradients", "Attention score gradient", "Multi-head attention reshaping", "Feed-forward network parameter count", "Convolution parameter count", "Pooling invariance", "Autoencoder reconstruction loss", "VAE evidence lower bound", "Reparameterization trick", "GAN minimax objective", "WGAN Wasserstein dual", "Diffusion forward process", "DDPM training objective", "Score matching objective", "Normalizing flow Jacobian",
  ],
  "generative-ai": [
    "Autoregressive factorization", "N-gram probability estimate", "Perplexity from cross-entropy", "BPE merge objective", "WordPiece likelihood scoring", "Unigram LM tokenization", "Scaled dot-product attention", "Multi-head attention concatenation", "Causal mask softmax", "RoPE relative position identity", "ALiBi bias extrapolation", "RMSNorm normalization", "SwiGLU gating", "KV cache memory size", "Speculative acceptance probability", "Beam search score", "Temperature sampling distribution", "Top-p nucleus mass", "LoRA low-rank update", "QLoRA quantization error", "LoRA gradient derivation", "RLHF reward objective", "DPO preference loss", "GRPO group advantage", "Reward model calibration", "Hallucination probability bound", "Long-context position bias", "Token efficiency ratio",
  ],
  "reinforcement-learning": [
    "Bellman expectation equation", "Bellman optimality equation", "Value iteration contraction", "Policy iteration improvement", "Monte Carlo value estimate", "TD(0) update derivation", "SARSA update", "Q-learning target", "Double Q overestimation bias", "REINFORCE gradient", "Policy gradient theorem", "Actor-critic advantage", "GAE derivation", "TRPO surrogate objective", "PPO clipped objective", "DDPG deterministic gradient", "TD3 twin critic min", "SAC entropy objective", "DQN replay stability", "Prioritized replay sampling", "Exploration bonus bound", "Reward shaping invariance", "Model-based rollout error", "MCTS selection UCB", "CQL conservative penalty", "IQL expectile regression", "Decision Transformer conditioning", "Offline RL extrapolation error",
  ],
  "computer-vision": [
    "2D convolution output size", "Valid vs same convolution", "Im2col equivalence", "Receptive field growth", "1×1 convolution mixing", "Depthwise separable cost", "Pooling translation invariance", "Cross-correlation vs convolution", "SIFT scale-space extrema", "HOG descriptor normalization", "Non-maximum suppression", "Bounding box IoU", "Detection mAP computation", "Segmentation Dice loss", "Segmentation cross-entropy", "U-Net skip connection", "ViT patch embedding", "Positional embedding interpolation", "Attention map receptive field", "NeRF volume rendering integral", "Gaussian splatting alpha blending", "Optical flow brightness constraint", "Depth from stereo disparity", "Camera pinhole projection", "Epipolar constraint", "Bundle adjustment residual", "Texture bias measurement", "Adversarial perturbation bound",
  ],
  "speech-audio": [
    "DFT of a sinusoid", "Spectrogram magnitude", "Mel scale conversion", "MFCC feature pipeline", "STFT window resolution", "CTC loss alignment", "RNN-T transducer posterior", "Beam search ASR decoding", "WER computation", "Speech enhancement SNR", "VAD likelihood ratio", "Speaker x-vector pooling", "Diarization clustering objective", "WaveNet dilated receptive field", "Tacotron attention alignment", "Mel-spectrogram inversion", "Vocoder quantization error", "Audio codec bitrate", "Whisper decoding temperature", "Audio augmentation masking", "Music tagging F1", "Spectral centroid", "Pitch detection autocorrelation", "Room reverberation model", "Microphone array delay", "Echo cancellation adaptive filter", "Audio-visual synchronization", "Speech emotion confusion matrix",
  ],
  "ai-agents": [
    "ReAct action selection", "Tool-call probability", "Agent memory retrieval score", "RAG retrieval precision", "Multi-agent majority vote", "Delegation expected utility", "Planning search cost", "Function-calling schema validation", "Sandbox privilege model", "Failure recovery retry bound", "Long-horizon success decomposition", "Trajectory success rate", "Tool precision and recall", "Cost per successful task", "Agent benchmark contamination", "Prompt injection detection", "Reflective revision gain", "Memory poisoning probability", "Human escalation threshold", "Context-window budgeting", "Agent loop termination", "Multi-agent communication protocol", "Verification-separable decisions", "Agent reward shaping", "Browser agent action space", "Coding agent patch validity", "Tool API error propagation", "Guardrail bypass probability",
  ],
  evaluation: [
    "Bootstrap confidence interval", "Standard error of the mean", "Two-sample t-test statistic", "Permutation test p-value", "Effect size Cohen's d", "Multiple-testing Bonferroni", "FDR Benjamini–Hochberg", "Statistical power calculation", "Sample size for target CI", "Accuracy with Clopper–Pearson", "Brier score decomposition", "Expected calibration error", "Temperature scaling objective", "AUROC probabilistic meaning", "AUPRC baseline", "Contamination rate estimate", "Leakage detection checksum", "OOD AUROC computation", "Adversarial robustness gap", "Distribution-shift worst group", "LLM judge agreement", "Human inter-annotator kappa", "Reward hacking curve fit", "Benchmark saturation model", "Seed variance decomposition", "Regression test failure rate", "Reproducibility checklist score", "Decision flip rate",
  ],
  "gpu-infrastructure": [
    "Roofline performance bound", "Arithmetic intensity of GEMM", "Tiled GEMM output mapping", "Warp coalescing bandwidth", "Shared memory bank conflict", "Occupancy calculation", "Tensor core throughput", "FlashAttention IO complexity", "Online softmax recurrence", "KV cache memory formula", "Speculative decode speedup", "Continuous batching utilization", "All-reduce ring time", "Pipeline bubble fraction", "Tensor parallel split", "ZeRO memory partitioning", "Gradient compression error", "Checkpoint write bandwidth", "Mixed precision error bound", "Quantization clipping error", "GPU kernel launch overhead", "Memory fragmentation model", "PCIe transfer time", "NVLink bandwidth bound", "Inference latency percentile", "Throughput scaling efficiency", "Communication overlap gain", "Cost per million tokens",
  ],
  "research-specializations": [
    "Induction head circuit hypothesis", "Activation patching effect", "Causal tracing specificity", "Probing accuracy above control", "Sparse autoencoder reconstruction", "Feature monosemanticity score", "Representation steering vector", "Model editing rank-one update", "Circuit sufficiency test", "Scalable oversight agreement", "Weak-to-strong generalization gap", "Reward model overoptimization", "Constitutional principle compliance", "Neural operator approximation", "PINN residual loss", "Scientific PDE error bound", "Protein structure confidence", "Molecular property invariance", "Causal identifiability criterion", "Neurosymbolic constraint satisfaction", "Continual forgetting measure", "Generalization bound test", "World model planning error", "Alignment taxonomy coverage", "Efficiency accuracy trade-off", "AGI capability evaluation", "Open-problem falsification", "Literature gap formalization",
  ],
};

/** Real starting points for a generated derivation. They are not the answer;
 *  they are the first-principles move the learner must apply to the topic. */
const PRIMITIVES: Record<string, [string, string, string]> = {
  mathematics: [
    "Start from the definition of the object (limit, norm, sum or function class) and write what must be shown in quantifiers.",
    "Use the smallest true identity that contains the claim: triangle inequality, Cauchy–Schwarz, or a finite expansion. Prove it rather than citing it.",
    "Test the result at equality and at a boundary case; if the inequality becomes equality, identify the exact configuration that forces it.",
  ],
  "linear-algebra": [
    "Represent the map by its action on a basis; this turns a statement about matrices into a statement about vectors.",
    "Decompose the space into the kernel and its complement, or into eigen/SVD directions, and track each component separately.",
    "Check the rank and nullity, and test a singular or nearly singular matrix to see which step depended on invertibility.",
  ],
  calculus: [
    "Approximate the function locally by its first- or second-order Taylor model and write the remainder explicitly.",
    "Differentiate the local model rather than the original function; solve the resulting algebraic condition.",
    "Bound the remainder on the interval and check the result against a small finite-difference computation.",
  ],
  "probability-statistics": [
    "Condition on the smallest useful event and apply the law of total expectation or total probability.",
    "Write the joint distribution two ways; independence or conditional structure is where the factorisation becomes valid.",
    "Enumerate a two- or three-point distribution by hand and confirm that the probabilities and expectations sum correctly.",
  ],
  optimization: [
    "Write the first-order model f(x+s)=f(x)+∇f(x)ᵀs+O(‖s‖²) and state the smoothness bound on the remainder.",
    "Minimise the local model exactly; the resulting step is the candidate whose decrease you will bound.",
    "Telescope the per-step decrease over t steps to obtain a rate, then check the step-size condition under which the bound holds.",
  ],
  "information-theory": [
    "Write the quantity as an expectation under a named distribution; the distribution determines which Jensen direction is valid.",
    "Apply log-concavity or Gibbs' inequality to that expectation, keeping track of the support condition.",
    "Compute the quantity for two Bernoulli distributions and verify non-negativity and asymmetry numerically.",
  ],
  "discrete-math": [
    "State the invariant that must hold after each step of the construction or algorithm.",
    "Prove the invariant by induction on the number of steps, using the smallest base case that is true.",
    "Enumerate all cases on a graph or set of at most five elements to check that no step relies on an unstated assumption.",
  ],
  "computer-science": [
    "Define the cost model: count the exact operations performed by each branch, not asymptotic shorthand.",
    "Use a potential function or a recurrence to turn the per-operation count into a total bound.",
    "Benchmark a small instance and compare the measured counts with the model; explain any constant-factor gap.",
  ],
  "machine-learning": [
    "Write the risk as an expectation over the data-generating distribution and split it into irreducible and model-dependent terms.",
    "Optimise the model term under the stated hypothesis class; record where capacity and noise enter separately.",
    "Construct a synthetic dataset with known Bayes risk and check that the decomposition sums to the measured error.",
  ],
  "deep-learning": [
    "Write the forward computation as a composition of elementary maps and give the shape of every intermediate.",
    "Differentiate the scalar loss once, then propagate the adjoint through each elementary map using the chain rule.",
    "Check the resulting gradient with central differences on one parameter and explain any mismatch.",
  ],
  "generative-ai": [
    "Factorise the joint probability into conditionals; the ordering of the factors is the modelling assumption.",
    "Express the training objective as a negative log-likelihood or a bound on it, and identify the normalising constant.",
    "Evaluate the expression on a two-token toy sequence by hand and verify that probabilities sum to one.",
  ],
  "reinforcement-learning": [
    "Define the return and condition on the first action and next state to split the infinite horizon.",
    "Use the law of total expectation to obtain a recursion, then identify the fixed point the algorithm targets.",
    "Solve a two-state MDP exactly and check that the recursion recovers the same value.",
  ],
  "computer-vision": [
    "Write the convolution as an explicit sum over the kernel support with index and stride arithmetic.",
    "Count output positions and shared parameters separately; locality and weight sharing are different assumptions.",
    "Compute a 4×4 image with a 2×2 kernel by hand and compare with a library call.",
  ],
  "speech-audio": [
    "Represent the signal as samples of a continuous waveform and state the sampling theorem condition.",
    "Apply the DFT or STFT definition and track the window length, hop and frequency resolution.",
    "Generate a 440 Hz sine wave, recover its peak bin and explain any leakage.",
  ],
  "ai-agents": [
    "Model the decision as expected utility over outcomes, with an explicit transition model for tool calls.",
    "Condition on the observed tool result and update the utility; this is where the agent's next action comes from.",
    "Trace a three-step mock tool interaction and verify that the chosen action maximises the stated utility.",
  ],
  evaluation: [
    "Define the estimator and its sampling distribution before looking at any measurements.",
    "Derive the variance or interval from that distribution, naming the independence assumption it needs.",
    "Bootstrap a small score vector and compare the empirical spread with the analytic estimate.",
  ],
  "gpu-infrastructure": [
    "Count floating-point operations and HBM bytes separately for the kernel.",
    "Apply the roofline bound: time is at least the larger of the compute-time and memory-time lower bounds.",
    "Time a small kernel and locate it relative to the roofline; explain which resource is limiting.",
  ],
  "research-specializations": [
    "State the causal claim as an intervention on one variable and define the control condition.",
    "Show what must remain fixed for the intervention to be specific, and what an alternative explanation would predict.",
    "Run the intervention on a controlled sample and compare against a null intervention with the same procedure.",
  ],
};

const FLAGSHIPS: [string, string, string][] = [
  ["Derive the descent lemma and step-size bound", "optimization", "gradient-descent"],
  ["Derive backpropagation through two linear layers", "deep-learning", "backpropagation"],
  ["Derive scaled dot-product attention and its gradient", "generative-ai", "self-attention"],
  ["Derive the Bellman optimality equation from first principles", "reinforcement-learning", "bellman-equations"],
  ["Derive KL non-negativity with Jensen", "information-theory", "kl-divergence"],
  ["Derive Bayes' posterior update", "probability-statistics", "bayes-theorem"],
  ["Derive the Euler–Lagrange equation for a variational loss", "calculus", "taylor-expansion"],
  ["Derive Newton's method and its quadratic convergence", "optimization", "newtons-method"],
  ["Derive the Adam bias correction factors", "optimization", "adam-w"],
  ["Derive the VAE evidence lower bound", "deep-learning", "diffusion-models"],
  ["Derive the DDPM training objective", "generative-ai", "diffusion-models"],
  ["Derive the RoPE relative-position identity", "generative-ai", "self-attention"],
  ["Derive the PPO clipped surrogate gradient", "reinforcement-learning", "ppo"],
  ["Derive the DPO preference loss", "generative-ai", "self-attention"],
  ["Derive the roofline bound for a GEMM", "gpu-infrastructure", "gradient-descent"],
  ["Derive FlashAttention IO complexity", "gpu-infrastructure", "self-attention"],
  ["Experimentally verify the descent inequality", "optimization", "gradient-descent"],
  ["Experimentally verify gradient checks on a small network", "deep-learning", "backpropagation"],
  ["Experimentally verify the acceptance rate of speculative decoding", "generative-ai", "self-attention"],
  ["Experimentally measure reward-hacking curve fit", "evaluation", "ppo"],
];

function build(id: string, domainId: string, title: string, i: number, type: "theory" | "experiment", conceptId?: string): Derivation {
  const pool = POOLS[domainId] ?? POOLS.mathematics;
  const prim = PRIMITIVES[domainId] ?? PRIMITIVES.mathematics;
  const difficulty: Difficulty = i % 9 === 0 ? "research" : i % 4 === 0 ? "advanced" : "intermediate";
  const experimental = type === "experiment";
  return {
    id, title, domainId, type, difficulty, estMinutes: 55 + (i % 10) * 12,
    statement: `${experimental ? "Test" : "Derive"} **${title}** from its defining objects. Begin with ${prim[0]}`,
    assumptions: [
      `Every symbol in **${title}** is defined before it is used; write its type and domain.`,
      `The standard assumptions of ${domainId.replace(/-/g, " ")} hold; state exactly which one each step needs.`,
      experimental ? "The protocol, baseline and seeds are fixed before collecting data." : "No result is used before it has been established in these steps.",
    ],
    steps: [
      `Define the objects. Write **${title}** as a symbolic claim: name the input, the output and the quantity being computed or bounded. A title is not a formula.`,
      `Start from the primitive: ${prim[0]}`,
      `Apply it. State which object in **${title}** plays the role of each symbol in the primitive, and why the primitive is the right starting point.`,
      `Carry out the core move: ${prim[1]}`,
      experimental ? `Design the measurement: choose a baseline, at least three fixed seeds, and the quantity to report. ${pool.check}` : `Justify the critical line. Mark the exact assumption that makes it valid; if you cannot, the derivation is not finished.`,
      `Check dimensions, signs, edge cases (zero, singleton, boundary) and whether the result still holds when the main assumption is removed.`,
      `Verify independently: ${pool.check}. Report the numerical difference, not just "it matches".`,
      `Name a failure condition: ${pool.failure}. Show the exact line where the argument breaks.`,
      `Write the final statement of **${title}** with its hypotheses attached. A result without its conditions is not a result.`,
    ],
    result: `A precise statement of **${title}** in symbols, with every hypothesis listed. Write the final equation or measured effect explicitly; do not write the title back as the answer.`,
    verification: `Check against ${pool.check}. Give the numbers and quantify the difference.`,
    failure: `The derivation fails when ${pool.failure}. Point to the line where that assumption was used.`,
    conceptId,
    papers: [pool.paper],
    tags: [domainId, type, difficulty, "guided-outline"],
    authored: false,
  };
}

const generated: Derivation[] = [
  ...Object.entries(SEEDS).flatMap(([domainId, topics]) => topics.map((title, i) =>
    build(`der-${domainId}-${i}`, domainId, title, i, i % 6 === 0 ? "experiment" : "theory"))),
  ...FLAGSHIPS.map(([title, domainId, conceptId], i) =>
    build(`der-flag-${i}`, domainId, title, i * 3 + 2, i >= 16 ? "experiment" : "theory", conceptId)),
];

// Hand-authored derivations replace the generated entry with the same id.
const deepById = new Map(deepDerivations.map((d) => [d.id, d]));
export const DERIVATIONS: Derivation[] = generated.map((d) => deepById.get(d.id) ?? d);

export const derivationTasks: Task[] = DERIVATIONS.map((d) => ({
  id: `derivation-${d.id}`,
  title: `${d.type === "experiment" ? "Experimentally verify" : "Derive"}: ${d.title}`,
  domainId: d.domainId,
  kind: "derivation",
  difficulty: d.difficulty,
  estMinutes: d.estMinutes,
  prerequisites: d.conceptId ? [`lesson-${d.conceptId}`] : [],
  instructions: d.steps.join(" · "),
  outcomes: ["Reproduce the derivation without notes", "State assumptions explicitly", "Verify numerically and identify a failure condition"],
  resources: [`/derivations/${d.id}`, ...(d.conceptId ? [`/concept/${d.conceptId}`] : [])],
  deliverable: "A derivation page with steps, final result, numerical verification and a failure analysis",
  completionCriteria: ["Every step justified", "Assumptions labelled", "Numerical check passes", "Failure condition identified"],
  validation: "Self-check against the published result plus the linked assessment",
  relatedConcepts: d.conceptId ? [d.conceptId] : [],
  href: `/derivations/${d.id}`,
}));
