import type { Domain, TaxonomyNode } from "@/lib/types";

/**
 * Compact taxonomy specification. Expanded at build time into the full
 * DOMAIN -> FIELD -> SUBFIELD -> MODULE -> TOPIC hierarchy. Each topic becomes
 * an addressable concept node (an "outlined" concept until deep content is
 * authored and reviewed by the content pipeline).
 */
type ModuleSpec = [title: string, topics: string[]];
type SubSpec = [title: string, modules: ModuleSpec[]];
type FieldSpec = [title: string, subfields: SubSpec[]];
type DomainSpec = {
  id: string;
  title: string;
  short: string;
  description: string;
  icon: string;
  color: string;
  fields: FieldSpec[];
};

export function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function expandField([title, subs]: FieldSpec, domainId: string): TaxonomyNode {
  return {
    id: `${domainId}-${slug(title)}`,
    title,
    topics: [],
    children: subs.map(([subTitle, modules]) => ({
      id: `${domainId}-${slug(title)}-${slug(subTitle)}`,
      title: subTitle,
      topics: [],
      children: modules.map(([modTitle, topics]) => ({
        id: `${domainId}-${slug(title)}-${slug(subTitle)}-${slug(modTitle)}`,
        title: modTitle,
        topics,
      })),
    })),
  };
}

const SPECS: DomainSpec[] = [
  {
    id: "mathematics",
    title: "Mathematical Foundations",
    short: "Foundations",
    description: "Logic, proof, sets and the language in which all other AI mathematics is written.",
    icon: "Sigma",
    color: "#ffffff",
    fields: [
      ["Logic and Proof", [
        ["Formal language", [
          ["Notation and propositions", ["Mathematical notation", "Propositions and truth values", "Logical connectives", "Quantifiers", "Predicates", "Logical equivalence"]],
          ["Proof techniques", ["Direct proof", "Mathematical induction", "Strong induction", "Proof by contradiction", "Contraposition", "Constructive vs nonconstructive proofs"]],
        ]],
        ["Structures", [
          ["Sets and functions", ["Sets and set operations", "Relations", "Equivalence relations", "Partial orders", "Functions and cardinality", "Countability", "Power sets"]],
          ["Abstract reasoning", ["Mathematical structures", "Groups and monoids", "Rings and fields overview", "Axiomatic systems", "Independence and consistency"]],
        ]],
      ]],
    ],
  },
  {
    id: "linear-algebra",
    title: "Linear Algebra",
    short: "Linear Algebra",
    description: "Vector spaces, linear maps, spectral theory and the decompositions that power every model.",
    icon: "Grid3x3",
    color: "#d4d4d8",
    fields: [
      ["Vector spaces", [
        ["Objects", [
          ["Scalars vectors matrices", ["Scalars and fields", "Vectors and geometry", "Matrices as linear maps", "Matrix multiplication", "Transpose and adjoint", "Trace and determinant"]],
          ["Span and basis", ["Vector spaces", "Subspaces", "Linear independence", "Span", "Basis and dimension", "Change of basis"]],
        ]],
        ["Linear maps", [
          ["Structure", ["Linear transformations", "Kernel and image", "Rank and null space", "Rank-nullity theorem", "Invariant subspaces", "Affine transformations"]],
          ["Orthogonality", ["Inner products", "Orthogonality", "Gram-Schmidt", "QR decomposition", "Orthogonal projections", "Orthonormal bases"]],
        ]],
      ]],
      ["Matrix decompositions", [
        ["Factorizations", [
          ["Elimination", ["Gaussian elimination", "LU decomposition", "Cholesky decomposition", "Pivoting and numerical stability", "Condition number"]],
          ["Spectral", ["Eigenvalues and eigenvectors", "Diagonalization", "Spectral theorem", "Positive definite matrices", "Singular Value Decomposition", "Polar decomposition"]],
        ]],
        ["Applications", [
          ["Dimensionality", ["Principal Component Analysis", "Low-rank approximation", "Eckart-Young theorem", "Matrix completion"]],
          ["Tensors", ["Tensor algebra", "Kronecker products", "Einstein notation", "Tensor contraction", "Multilinear rank", "Spectral theory"]],
        ]],
      ]],
      ["Matrix calculus", [
        ["Derivatives", [
          ["Scalar and vector calculus", ["Gradient of a scalar function", "Jacobian matrix", "Hessian matrix", "Derivative of a matrix inverse", "Log-determinant derivative", "Matrix differentials"]],
          ["Applications", ["Least squares derivation", "Linear regression normal equations", "Gaussian discriminants", "Whitening transformation", "Matrix calculus in backprop"]],
        ]],
      ]],
    ],
  },
  {
    id: "calculus",
    title: "Calculus and Analysis",
    short: "Calculus",
    description: "Limits, derivatives, Taylor models and the differential equations behind continuous learning.",
    icon: "Activity",
    color: "#a1a1aa",
    fields: [
      ["Single-variable calculus", [
        ["Limits", [
          ["Foundations", ["Limits", "Continuity", "Epsilon-delta definition", "Asymptotics and Big-O", "L'Hopital's rule"]],
        ]],
        ["Differentiation", [
          ["Derivative rules", ["Differentiation", "Chain rule", "Product and quotient rules", "Implicit differentiation", "Taylor expansion", "Taylor approximation with remainder"]],
        ]],
      ]],
      ["Multivariable calculus", [
        ["Differential calculus", [
          ["Partial derivatives", ["Partial derivatives", "Gradient", "Directional derivatives", "Jacobian", "Hessian", "Multivariable chain rule"]],
          ["Optimization geometry", ["Level sets", "Tangent planes", "Constrained differentiation", "Lagrange multipliers", "Taylor expansion in several variables"]],
        ]],
        ["Integral and vector calculus", [
          ["Integration", ["Multiple integration", "Change of variables", "Line integrals", "Divergence and curl", "Fundamental theorem extensions"]],
          ["Differential equations", ["Ordinary differential equations", "Partial differential equations", "Numerical differentiation", "Numerical integration", "Automatic differentiation"]],
        ]],
      ]],
    ],
  },
  {
    id: "probability-statistics",
    title: "Probability and Statistics",
    short: "Probability",
    description: "Uncertainty, inference and the statistical language of learning from data.",
    icon: "Dices",
    color: "#71717a",
    fields: [
      ["Probability", [
        ["Foundations", [
          ["Axioms", ["Probability axioms", "Sample spaces", "Conditional probability", "Bayes theorem", "Independence", "Law of total probability"]],
          ["Random variables", ["Random variables", "Probability distributions", "Cumulative distribution functions", "Expectation and variance", "Moments and moment generating functions", "Joint distributions", "Conditional distributions"]],
        ]],
        ["Limit theory", [
          ["Concentration", ["Law of Large Numbers", "Central Limit Theorem", "Markov inequality", "Chebyshev inequality", "Hoeffding inequality", "Concentration inequalities"]],
          ["Stochastic processes", ["Markov chains", "Stationary distributions", "Mixing times", "Martingales", "Poisson processes"]],
        ]],
      ]],
      ["Statistics", [
        ["Inference", [
          ["Estimation", ["Maximum likelihood estimation", "Method of moments", "Maximum a posteriori estimation", "Bayesian inference", "Conjugate priors", "Posterior predictive"]],
          ["Testing", ["Hypothesis testing", "Confidence intervals", "Statistical power", "p-values and multiple testing", "Bootstrap", "Permutation tests"]],
        ]],
        ["Computational methods", [
          ["Sampling", ["Sampling methods", "Monte Carlo methods", "Importance sampling", "Markov Chain Monte Carlo", "Gibbs sampling", "Variational inference"]],
          ["Modeling", ["Bayesian networks", "Graphical models", "Causal inference", "do-calculus", "Propensity scores", "Instrumental variables"]],
        ]],
      ]],
    ],
  },
  {
    id: "optimization",
    title: "Optimization",
    short: "Optimization",
    description: "Convexity, first- and second-order methods, duality and constrained optimization.",
    icon: "TrendingDown",
    color: "#e4e4e7",
    fields: [
      ["Convex optimization", [
        ["Convexity", [
          ["Sets and functions", ["Convex sets", "Convex combinations", "Convex functions", "Strong convexity", "Smoothness and Lipschitz gradients", "Jensen's inequality"]],
          ["Problems", ["Convex optimization", "Linear programming", "Quadratic programming", "Semidefinite programming", "Conic forms"]],
        ]],
        ["Duality", [
          ["Lagrangian", ["Lagrange multipliers", "KKT conditions", "Lagrangian duality", "Weak and strong duality", "Slater's condition", "Dual ascent"]],
          ["Constrained methods", ["Constrained optimization", "Projected gradient descent", "Penalty methods", "Interior point methods", "Proximal operators"]],
        ]],
      ]],
      ["Unconstrained optimization", [
        ["First-order", [
          ["Basic methods", ["Gradient descent", "Line search", "Backtracking Armijo", "Stochastic gradient descent", "Mini-batch optimization", "Learning rate schedules"]],
          ["Acceleration", ["Momentum", "Nesterov accelerated gradient", "AdaGrad", "RMSProp", "Adam and AdamW", "Lookahead and schedule-free methods"]],
        ]],
        ["Second-order", [
          ["Curvature", ["Newton's method", "Quasi-Newton methods", "BFGS and L-BFGS", "Trust-region methods", "Conjugate gradient", "Natural gradient"]],
          ["Nonconvex", ["Non-convex optimization", "Saddle points", "Local and global minima", "Escape rates", "Implicit bias", "Distributed optimization"]],
        ]],
      ]],
    ],
  },
  {
    id: "information-theory",
    title: "Information Theory",
    short: "Info Theory",
    description: "Entropy, divergence and coding: the mathematics of information and compression.",
    icon: "Binary",
    color: "#8b8b8b",
    fields: [
      ["Entropy", [
        ["Core quantities", [
          ["Discrete", ["Entropy", "Joint entropy", "Conditional entropy", "Chain rule for entropy", "Mutual information", "Conditional mutual information"]],
          ["Continuous", ["Differential entropy", "Maximum entropy distributions", "Entropy power inequality", "KL divergence", "Cross entropy", "Jensen-Shannon divergence"]],
        ]],
        ["Structure", [
          ["Geometry", ["Information geometry", "Fisher information", "Cramer-Rao bound", "Fisher information matrix", "Natural gradient", "Bregman divergences"]],
          ["Principles", ["Information bottleneck", "Rate-distortion theory", "Minimum description length", "Maximum entropy principle", "Data processing inequality"]],
        ]],
      ]],
      ["Coding", [
        ["Codes", [
          ["Source coding", ["Prefix codes", "Huffman coding", "Arithmetic coding", "Shannon's source coding theorem", "Kraft inequality"]],
          ["Channel coding", ["Noisy channel coding theorem", "Channel capacity", "Error-correcting codes", "LDPC codes", "Polar codes"]],
        ]],
      ]],
    ],
  },
  {
    id: "discrete-math",
    title: "Discrete Mathematics and Algorithms",
    short: "Discrete Math",
    description: "Graphs, combinatorics and algorithms: the discrete substrate of computation.",
    icon: "Network",
    color: "#ffffff",
    fields: [
      ["Combinatorics and graphs", [
        ["Counting", [
          ["Enumerative", ["Combinatorics", "Permutations and combinations", "Binomial theorem", "Generating functions", "Inclusion-exclusion", "Recurrence relations"]],
          ["Graphs", ["Graph theory", "Trees and DAGs", "Connectivity", "Planarity", "Graph coloring", "Network flows"]],
        ]],
        ["Algorithms", [
          ["Design", ["Dynamic programming", "Greedy algorithms", "Divide and conquer", "Randomized algorithms", "Amortized analysis", "Computational complexity"]],
          ["Analysis", ["P vs NP", "Reductions", "Approximation algorithms", "Parameterized complexity", "Discrete probability", "Hashing"]],
        ]],
      ]],
    ],
  },
  {
    id: "computer-science",
    title: "Computer Science and Software Engineering",
    short: "Computer Science",
    description: "Languages, systems and engineering practice for research-grade software.",
    icon: "Code2",
    color: "#d4d4d8",
    fields: [
      ["Programming", [
        ["Languages", [
          ["Python", ["Python deeply", "Python data model", "Iterators and generators", "Decorators and descriptors", "Metaclasses", "Async Python", "NumPy internals"]],
          ["Systems languages", ["C", "Pointers and memory", "C++", "RAII and move semantics", "Rust", "Ownership and borrowing", "CUDA C++"]],
        ]],
        ["Tooling", [
          ["Shell", ["Bash", "Linux shell", "Processes and pipes", "Package management", "Shell scripting"]],
          ["Execution", ["Compilation", "Interpreters", "Runtime systems", "Type systems", "Memory management", "Concurrency", "Parallel programming"]],
        ]],
      ]],
      ["Data structures and systems", [
        ["Structures", [
          ["Linear", ["Arrays and linked lists", "Stacks and queues", "Hash tables", "Heaps", "Tries"]],
          ["Nonlinear", ["Trees", "Graphs", "Balanced search trees", "B-trees", "Skip lists"]],
        ]],
        ["Algorithms", [
          ["Core", ["Sorting", "Searching", "Dynamic programming", "Greedy algorithms", "Graph algorithms", "Randomized algorithms"]],
          ["Complexity", ["Amortized analysis", "Computational complexity", "Cache-oblivious algorithms", "External memory algorithms"]],
        ]],
      ]],
      ["Systems and engineering", [
        ["Operating systems", [
          ["Processes", ["Operating systems", "Processes and threads", "Scheduling", "Virtual memory", "Memory allocation", "Filesystems"]],
          ["Networks", ["Networking", "TCP/IP", "HTTP", "Sockets", "DNS", "Load balancing"]],
        ]],
        ["Engineering", [
          ["Distributed", ["Distributed systems", "Consistency models", "Fault tolerance", "Consensus and replication", "Message queues", "Caching", "Database internals", "Transaction processing"]],
          ["Practice", ["Software architecture", "API design", "Testing", "Unit and integration testing", "Property-based testing", "Debugging", "Profiling", "Version control", "CI/CD", "Docker", "Kubernetes", "Observability", "Security", "Production reliability"]],
        ]],
      ]],
    ],
  },
  {
    id: "machine-learning",
    title: "Machine Learning",
    short: "Machine Learning",
    description: "Learning theory, classical algorithms and the practice of generalization.",
    icon: "BrainCircuit",
    color: "#a1a1aa",
    fields: [
      ["Foundations", [
        ["Learning paradigms", [
          ["Supervised", ["Foundations of machine learning", "Supervised learning", "Unsupervised learning", "Semi-supervised learning", "Self-supervised learning", "Online learning"]],
          ["Advanced", ["Active learning", "Transfer learning", "Multi-task learning", "Meta-learning", "Continual learning", "Federated learning", "Reinforcement learning"]],
        ]],
        ["Theory", [
          ["Generalization", ["Statistical learning theory", "PAC learning", "VC dimension", "Generalization theory", "Rademacher complexity", "Bias-variance decomposition", "Overfitting and underfitting", "Double descent"]],
          ["Practice", ["Regularization", "Feature engineering", "Data preprocessing", "Missing data", "Imbalanced datasets", "Model selection", "Cross-validation", "Hyperparameter optimization"]],
        ]],
      ]],
      ["Algorithms", [
        ["Linear and probabilistic", [
          ["Regression", ["Linear regression", "Ridge and lasso", "Logistic regression", "Generalized linear models", "Naive Bayes", "Generative vs discriminative"]],
          ["Instance and trees", ["KNN", "Decision trees", "Random forests", "Gradient boosting", "XGBoost", "LightGBM", "CatBoost"]],
        ]],
        ["Kernel and unsupervised", [
          ["Kernel methods", ["Support Vector Machines", "Kernel methods", "Gaussian processes", "Reproducing kernel Hilbert spaces"]],
          ["Clustering and more", ["Clustering", "K-means", "DBSCAN", "Hierarchical clustering", "PCA", "ICA", "Anomaly detection", "Recommendation systems"]],
        ]],
      ]],
    ],
  },
  {
    id: "deep-learning",
    title: "Deep Learning",
    short: "Deep Learning",
    description: "Neural network mechanics, architectures and training at scale.",
    icon: "Layers",
    color: "#71717a",
    fields: [
      ["Training mechanics", [
        ["Core", [
          ["Networks", ["Perceptrons", "Multilayer neural networks", "Forward propagation", "Backpropagation", "Computational graphs", "Automatic differentiation"]],
          ["Functions", ["Activation functions", "Loss functions", "Weight initialization", "Gradient flow", "Vanishing gradients", "Exploding gradients"]],
        ]],
        ["Stabilization", [
          ["Normalization", ["Normalization", "Batch normalization", "Layer normalization", "Residual connections", "Dropout", "Regularization"]],
          ["Optimization", ["Optimizers", "Learning rate scheduling", "Training stability", "Mixed precision", "Distributed training"]],
        ]],
      ]],
      ["Architectures", [
        ["Canonical", [
          ["Feedforward and convolution", ["MLP", "CNN", "Autoencoders", "Variational autoencoders"]],
          ["Recurrent", ["RNN", "LSTM", "GRU", "Sequence modeling"]],
        ]],
        ["Modern", [
          ["Latent variable", ["GANs", "Diffusion models", "Normalizing flows", "Energy-based models"]],
          ["Structured", ["Transformers", "Vision Transformers", "State-space models", "Graph neural networks", "Neural operators", "Mixture of Experts"]],
        ]],
      ]],
    ],
  },
  {
    id: "generative-ai",
    title: "Generative AI and Large Language Models",
    short: "Generative AI",
    description: "Tokenization, transformers, pretraining, post-training and inference engineering.",
    icon: "Sparkles",
    color: "#e4e4e7",
    fields: [
      ["Representation", [
        ["Tokenization", [
          ["Byte-level", ["Byte-level tokenization", "BPE", "WordPiece", "SentencePiece", "Unigram tokenization", "Vocabulary construction", "Token efficiency"]],
          ["Language modeling", ["N-grams", "Neural language models", "Autoregressive modeling", "Masked language modeling", "Causal language modeling", "Perplexity", "Likelihood estimation"]],
        ]],
        ["Transformer", [
          ["Attention", ["Attention", "Self-attention", "Cross-attention", "Multi-head attention", "Causal masking", "KV cache", "Attention vis"]],
          ["Components", ["Positional embeddings", "RoPE", "ALiBi", "Layer normalization", "RMSNorm", "Feed-forward networks", "SwiGLU", "Residual streams", "Encoder-decoder architectures", "Decoder-only architectures"]],
        ]],
      ]],
      ["Training and post-training", [
        ["Pretraining", [
          ["Data", ["Dataset construction", "Data deduplication", "Data quality", "Token weighting", "Curriculum and mixing"]],
          ["Scale", ["Scaling laws", "Compute-optimal training", "Distributed training", "Parallelism", "Checkpointing", "Training instability", "Evaluation"]],
        ]],
        ["Post-training", [
          ["Preference learning", ["Supervised fine-tuning", "Instruction tuning", "Preference learning", "RLHF", "PPO", "DPO", "GRPO", "RLAIF", "Reward modeling", "Constitutional AI"]],
          ["Efficiency", ["Synthetic data generation", "Distillation", "Quantization", "LoRA", "QLoRA", "PEFT"]],
        ]],
      ]],
      ["Inference and research", [
        ["Decoding", [
          ["Sampling", ["Autoregressive decoding", "Sampling", "Beam search", "Speculative decoding", "Continuous batching", "PagedAttention"]],
          ["Systems", ["KV cache optimization", "Quantized inference", "Tensor parallelism", "Pipeline parallelism", "Throughput", "Latency", "Memory optimization"]],
        ]],
        ["Advanced research", [
          ["Interpretability", ["Mechanistic interpretability", "Circuit analysis", "Activation patching", "Probing", "Representation engineering", "Model editing"]],
          ["Capabilities", ["Hallucination", "Faithfulness", "Reasoning", "Test-time compute", "Long-context modeling", "Memory architectures", "Multimodal LLMs", "Agentic systems"]],
        ]],
      ]],
    ],
  },
  {
    id: "reinforcement-learning",
    title: "Reinforcement Learning",
    short: "Reinforcement Learning",
    description: "Decision making under uncertainty, from Bellman equations to RLHF.",
    icon: "Gamepad2",
    color: "#8b8b8b",
    fields: [
      ["Foundations", [
        ["MDPs", [
          ["Theory", ["Markov Decision Processes", "Bellman equations", "Dynamic programming", "Policy evaluation", "Policy iteration", "Value iteration"]],
          ["Learning", ["Monte Carlo methods", "Temporal Difference learning", "SARSA", "Q-learning", "Eligibility traces", "Off-policy evaluation"]],
        ]],
        ["Value-based deep RL", [
          ["DQN family", ["Deep Q Networks", "Double DQN", "Dueling DQN", "Prioritized replay", "Rainbow DQN"]],
          ["Stability", ["Experience replay", "Target networks", "Overestimation bias", "Reward clipping", "Exploration"]],
        ]],
      ]],
      ["Policy and model-based", [
        ["Policy gradients", [
          ["Core", ["Policy gradients", "REINFORCE", "Actor-Critic", "A2C", "A3C", "Baselines and advantage"]],
          ["Modern", ["TRPO", "PPO", "DDPG", "TD3", "SAC", "Dreamer"]],
        ]],
        ["Models and beyond", [
          ["Model-based", ["Model-based RL", "Model-free RL", "Dyna architecture", "MPC", "World models", "MuZero"]],
          ["Specialized", ["Offline RL", "Imitation learning", "Inverse RL", "Hierarchical RL", "Multi-agent RL", "Distributional RL", "Reward shaping", "RLHF", "RL for reasoning", "RL environments and benchmarks"]],
        ]],
      ]],
    ],
  },
  {
    id: "computer-vision",
    title: "Computer Vision",
    short: "Computer Vision",
    description: "Image formation, perception, 3D reconstruction and generative vision.",
    icon: "Eye",
    color: "#ffffff",
    fields: [
      ["Image understanding", [
        ["Foundations", [
          ["Formation", ["Image formation", "Digital image processing", "Convolutions", "Feature extraction", "Edge detection", "Image filtering"]],
          ["Recognition", ["Image classification", "Object detection", "Semantic segmentation", "Instance segmentation", "Pose estimation"]],
        ]],
        ["Video and geometry", [
          ["Motion", ["Tracking", "Optical flow", "Video understanding", "Action recognition"]],
          ["3D", ["Depth estimation", "3D reconstruction", "NeRF", "Gaussian splatting", "SLAM", "Camera calibration"]],
        ]],
      ]],
      ["Modern vision", [
        ["Architectures", [
          ["Transformers", ["Vision Transformers", "Multimodal vision", "CLIP", "Segment Anything", "DETR"]],
          ["Generation", ["Generative vision", "Diffusion-based image generation", "Text-to-image models", "Image editing", "Super-resolution"]],
        ]],
      ]],
    ],
  },
  {
    id: "speech-audio",
    title: "Speech, Audio and Multimodal AI",
    short: "Speech & Audio",
    description: "Signals, spectrograms, speech systems and cross-modal representation.",
    icon: "AudioLines",
    color: "#d4d4d8",
    fields: [
      ["Audio", [
        ["Signal processing", [
          ["Transforms", ["Digital signal processing", "Fourier transforms", "STFT", "Spectrograms", "Mel spectrograms", "Filter banks"]],
          ["Tasks", ["Audio classification", "Voice activity detection", "Speaker diarization", "Speaker verification", "Music understanding"]],
        ]],
        ["Speech systems", [
          ["Recognition", ["Speech recognition", "ASR", "CTC", "RNN-T", "Whisper-style models", "Language model fusion"]],
          ["Synthesis", ["TTS", "Vocoders", "Neural audio codecs", "Audio language models", "Audio generation"]],
        ]],
      ]],
      ["Multimodal", [
        ["Fusion", [
          ["Vision-language", ["Vision-language models", "Multimodal fusion", "Cross-modal representation learning", "Contrastive alignment"]],
          ["Video", ["Video-language models", "Audio-visual learning", "Multimodal retrieval", "Multimodal reasoning"]],
        ]],
      ]],
    ],
  },
  {
    id: "ai-agents",
    title: "AI Agents and Autonomous Systems",
    short: "AI Agents",
    description: "Architectures for planning, tool use, memory and reliable long-horizon autonomy.",
    icon: "Bot",
    color: "#a1a1aa",
    fields: [
      ["Architecture", [
        ["Core", [
          ["Agent loops", ["Agent architectures", "Planning", "ReAct", "Tool use", "Function calling", "Reflection and self-critique"]],
          ["Memory", ["Memory systems", "Retrieval", "RAG", "Vector databases", "Episodic memory", "Context management"]],
        ]],
        ["Coordination", [
          ["Multi-agent", ["Multi-agent systems", "Agent communication", "Task decomposition", "Workflow orchestration", "Role assignment"]],
          ["Computer use", ["Computer use", "Browser agents", "Coding agents", "Tool sandboxes", "Long-horizon tasks"]],
        ]],
      ]],
      ["Reliability", [
        ["Safety", [
          ["Robustness", ["Agent reliability", "Sandboxing", "Security", "Failure recovery", "Guardrails", "Human oversight"]],
          ["Evaluation", ["Agent benchmarks", "Agent evaluation", "Trajectory analysis", "Success criteria", "Cost controls"]],
        ]],
      ]],
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation Science and AI Reliability",
    short: "Evaluation",
    description: "Experimental design, benchmark construction and trustworthy measurement.",
    icon: "ClipboardCheck",
    color: "#71717a",
    fields: [
      ["Measurement", [
        ["Design", [
          ["Experiments", ["Experimental design", "Benchmark design", "Dataset construction", "Test set contamination", "Data leakage", "Ablation studies"]],
          ["Statistics", ["Statistical significance", "Confidence intervals", "Error analysis", "Calibration", "Bootstrap evaluation", "Multiple comparisons"]],
        ]],
        ["Robustness", [
          ["Shift", ["Robustness", "Reliability", "Distribution shift", "OOD detection", "Adversarial evaluation", "Stress testing"]],
          ["Human factors", ["Human evaluation", "LLM-as-a-judge", "Reward hacking", "Benchmark gaming", "Inter-annotator agreement"]],
        ]],
      ]],
      ["Infrastructure", [
        ["Evals", [
          ["Systems", ["Agent evaluations", "Regression testing", "Safety evaluation", "Interpretability evaluation", "Mechanistic interpretability", "Red teaming"]],
          ["Operations", ["Evals infrastructure", "Reproducibility", "Reporting standards", "Continuous evaluation", "Versioned benchmarks"]],
        ]],
      ]],
    ],
  },
  {
    id: "gpu-infrastructure",
    title: "GPU Programming and AI Infrastructure",
    short: "GPU Engineering",
    description: "CUDA, kernel optimization and the systems stack for training and serving.",
    icon: "Cpu",
    color: "#e4e4e7",
    fields: [
      ["GPU programming", [
        ["Architecture", [
          ["Hardware", ["Computer architecture", "CPU architecture", "GPU architecture", "SMs and memory hierarchy", "Tensor cores", "Interconnects"]],
          ["CUDA", ["CUDA programming", "CUDA memory hierarchy", "Threads and blocks", "Warps", "Occupancy", "Memory coalescing", "Shared memory"]],
        ]],
        ["Optimization", [
          ["Kernels", ["Kernel optimization", "Warp-level primitives", "Triton", "FlashAttention", "Fused kernels", "GPU profiling"]],
          ["Collectives", ["NCCL", "Collective operations", "Communication optimization", "Communication-computation overlap"]],
        ]],
      ]],
      ["Distributed systems", [
        ["Training", [
          ["Parallelism", ["Distributed training", "Data parallelism", "Tensor parallelism", "Pipeline parallelism", "FSDP", "DeepSpeed", "Megatron-LM", "ZeRO"]],
          ["Reliability", ["Checkpointing", "Fault tolerance", "Straggler mitigation", "Elastic training"]],
        ]],
        ["Serving", [
          ["Inference", ["Inference serving", "vLLM", "SGLang", "TensorRT-LLM", "Batching", "KV cache management"]],
          ["Platform", ["Kubernetes-based AI infrastructure", "Scheduling", "Resource isolation", "Cost optimization", "Observability for ML"]],
        ]],
      ]],
    ],
  },
  {
    id: "research-specializations",
    title: "Advanced Research Specializations",
    short: "Specializations",
    description: "Expandable research tracks with literature, milestones and open problems.",
    icon: "FlaskConical",
    color: "#8b8b8b",
    fields: [
      ["Alignment and safety", [
        ["Core", [
          ["Alignment", ["Mechanistic interpretability", "AI alignment", "AI safety", "Scalable oversight", "Reward modeling", "Constitutional AI"]],
          ["Reasoning", ["Reasoning models", "World models", "Test-time compute", "Formal verification", "Capability evaluation"]],
        ]],
      ]],
      ["Embodied and scientific", [
        ["Agents in the world", [
          ["Embodied", ["Embodied AI", "Robotics", "Sim-to-real transfer", "Control", "Active perception"]],
          ["Search", ["Neural architecture search", "Causal representation learning", "Neurosymbolic AI", "Continual learning", "Generalization"]],
        ]],
        ["Science", [
          ["Scientific ML", ["Scientific machine learning", "AI for mathematics", "AI for biology", "AI for chemistry", "AI for physics", "AI for materials science", "AI for healthcare"]],
          ["Frontier", ["Foundation models", "Efficient AI", "AGI research", "Open problems"]],
        ]],
      ]],
    ],
  },
];

export const domains: Domain[] = SPECS.map((s) => ({
  id: s.id,
  title: s.title,
  short: s.short,
  description: s.description,
  icon: s.icon,
  color: s.color,
  fields: s.fields.map((f) => expandField(f, s.id)),
}));

export const domainById = Object.fromEntries(domains.map((d) => [d.id, d])) as Record<string, Domain>;

export function countTopics(d: Domain): number {
  return d.fields.reduce(
    (n, f) => n + (f.children ?? []).reduce(
      (m, s) => m + (s.children ?? []).reduce((k, mod) => k + mod.topics.length, 0), 0), 0);
}

export function countAllTopics(): number {
  return domains.reduce((n, d) => n + countTopics(d), 0);
}

export function walkTopics(d: Domain): { title: string; slug: string; field: string; subfield: string; module: string }[] {
  const out: { title: string; slug: string; field: string; subfield: string; module: string }[] = [];
  for (const f of d.fields) {
    for (const s of f.children ?? []) {
      for (const m of s.children ?? []) {
        for (const t of m.topics) out.push({ title: t, slug: slug(t), field: f.title, subfield: s.title, module: m.title });
      }
    }
  }
  return out;
}
