import type { Paper } from "@/lib/types";

export const papers: Paper[] = [
  // ---------------------------------------------------------------------------
  // Linear algebra and probability foundations
  // ---------------------------------------------------------------------------
  {
    id: "valiant1984",
    title: "A Theory of the Learnable",
    authors: "Leslie G. Valiant",
    year: 1984,
    venue: "Communications of the ACM",
    category: "foundational",
    domains: ["Learning Theory", "Statistics", "Theory"],
    url: "",
    readingOrder: 1,
    sequence: "Linear algebra and probability foundations",
    analysis: {
      problem: "Before this work there was no formal definition tying together computational efficiency, random examples, and generalization: what does it mean for a machine to learn a concept from data?",
      motivation: "Valiant wanted a mathematical model of induction that is comparable to computational complexity theory, so learning could be studied as a well-defined computational task rather than an informal heuristic.",
      previous: "Earlier work on inductive inference and pattern recognition studied learnability in the limit or with idealized noise-free enumeration, without bounding sample size or running time.",
      contribution: "Introduced the Probably Approximately Correct (PAC) model: a concept class is learnable if an efficient algorithm can output, with probability at least 1-delta, a hypothesis with error at most epsilon under an unknown fixed distribution.",
      formulation: "For concept class C, distribution D over examples, and hypothesis h, the requirement is Pr_D[h(x) != c(x)] <= epsilon with confidence 1-delta, using poly(1/epsilon, 1/delta, size) examples and computation time.",
      methodology: "Purely theoretical: construct learning algorithms for restricted concept classes (e.g. conjunctions) and prove both positive results and hardness limitations for richer classes.",
      architecture: "No neural architecture; the 'learner' is an abstract algorithm with access to an example oracle and a hypothesis representation language.",
      experiments: "No empirical experiments; the paper proves theorems about which concept classes admit efficient PAC algorithms.",
      datasets: "Not applicable; synthetic examples drawn i.i.d. from an unknown distribution are assumed.",
      results: "Established that conjunction-style classes are efficiently PAC-learnable and laid out the framework that later work used to prove learnability and hardness results.",
      limitations: "Assumes i.i.d. examples from a fixed distribution, no label noise, and ignores the computational difficulty of representing and optimizing over realistic hypothesis spaces such as neural networks.",
      critique: "The model is deliberately idealized; its greatest value is definitional, since later work had to add noise models, agnostic learning, and capacity measures to make it predictive of practice.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement a PAC learner for monotone conjunctions and empirically measure the sample size needed for given epsilon and delta.",
        "Simulate the example oracle for a fixed target concept and plot empirical error against the theoretical PAC bound.",
        "Prove the sample bound for a finite hypothesis class and verify it numerically on synthetic data."
      ],
      followUps: [
        "Learnability and the Vapnik-Chervonenkis Dimension (Blumer et al., 1989)",
        "The Nature of Statistical Learning Theory (Vapnik, 1995)",
        "Agnostic learning formulation"
      ],
      openQuestions: [
        "How should sample complexity be traded against computational complexity for rich hypothesis classes?",
        "Does PAC learnability survive realistic correlated and non-stationary data?"
      ]
    }
  },
  {
    id: "blumer1989",
    title: "Learnability and the Vapnik-Chervonenkis Dimension",
    authors: "Anselm Blumer, Andrzej Ehrenfeucht, David Haussler, Manfred K. Warmuth",
    year: 1989,
    venue: "Journal of the ACM",
    category: "foundational",
    domains: ["Learning Theory", "Combinatorics", "Statistics"],
    url: "",
    readingOrder: 2,
    sequence: "Linear algebra and probability foundations",
    analysis: {
      problem: "PAC learnability had been defined, but there was no combinatorial characterization telling us which infinite concept classes can be learned from finitely many examples.",
      motivation: "The authors wanted to connect Valiant's learnability question to a purely combinatorial property of the hypothesis class, independent of the unknown data distribution.",
      previous: "Vapnik and Chervonenkis had introduced shattering and the growth function for uniform convergence; Valiant had defined PAC learning but provided only case-by-case analyses.",
      contribution: "Proved that for a broad class of concept classes, PAC learnability is equivalent to finite VC dimension, and derived explicit sample complexity bounds in terms of that dimension.",
      formulation: "The growth function Pi_C(n) counts the label patterns a class induces on n points; VC dimension is the largest n with Pi_C(n) = 2^n. Sauer's lemma gives Pi_C(n) <= (en/d)^d, leading to bounds of order (d log(1/epsilon) + log(1/delta))/epsilon.",
      methodology: "Combinatorial counting plus uniform convergence arguments, showing that empirical risk uniformly converges to true risk exactly when the growth function is polynomial.",
      architecture: "Not applicable; purely theoretical results about hypothesis classes.",
      experiments: "None; the paper consists of theorems and proofs.",
      datasets: "Not applicable.",
      results: "Finite VC dimension characterizes learnability and gives tight (up to logs) sample bounds, supplying the first general capacity measure for learning.",
      limitations: "Applies to realizable, noise-free classification with a fixed distribution; the bounds can be loose for real data and do not explain why overparameterized networks generalize.",
      critique: "A deep theoretical result that is often misapplied to deep networks whose VC dimension is enormous; it measures capacity but not inductive bias or optimization dynamics.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Compute the VC dimension of axis-aligned rectangles and halfspaces in R^2 by exhaustive enumeration on random point sets.",
        "Implement the growth-function bound using Sauer's lemma and plot sample complexity against VC dimension.",
        "Empirically compare empirical risk and true risk for hypothesis classes of different VC dimension."
      ],
      followUps: [
        "Rademacher Penalties and Structural Risk Minimization (Bartlett and Mendelson, 2002)",
        "Understanding Deep Learning Requires Rethinking Generalization (Zhang et al., 2017)"
      ],
      openQuestions: [
        "Can capacity control explain generalization of networks whose parameter count far exceeds the sample size?",
        "What is the right capacity notion for continuous losses and unbounded hypothesis classes?"
      ]
    }
  },
  {
    id: "cover1965",
    title: "Geometrical and Statistical Properties of Systems of Linear Inequalities with Applications in Pattern Recognition",
    authors: "Thomas M. Cover",
    year: 1965,
    venue: "IEEE Transactions on Electronic Computers",
    category: "historical",
    domains: ["Learning Theory", "Linear Algebra", "Pattern Recognition"],
    url: "",
    readingOrder: 3,
    sequence: "Linear algebra and probability foundations",
    analysis: {
      problem: "Pattern recognition needed a rigorous argument for why mapping data into a higher-dimensional feature space can make classes linearly separable.",
      motivation: "Cover showed geometrically that nonlinear feature maps are not a heuristic trick but a consequence of counting how many dichotomies a linear threshold machine can realize.",
      previous: "Perceptron-style learning studied linear separability in the original input space; the usefulness of nonlinear expansions was known empirically but not quantified.",
      contribution: "Proved the formula for the expected number of linearly separable dichotomies of N points in general position and stated the theorem that a sufficiently rich nonlinear map typically makes patterns separable.",
      formulation: "For N points in general position in d dimensions, the number of separable dichotomies is 2 times the sum from k=0 to d of C(N-1,k); separability probability follows from this count.",
      methodology: "Combinatorial geometry: count sign patterns realizable by homogeneous linear threshold functions, then analyze the asymptotics as the feature-space dimension grows.",
      architecture: "A linear threshold element operating on a nonlinearly transformed feature vector, the conceptual ancestor of kernel machines.",
      experiments: "None; purely mathematical results with discussion of pattern-recognition implications.",
      datasets: "Not applicable; arbitrary points in general position.",
      results: "Provided the counting law that quantifies when a high-dimensional embedding makes classification easy, later used to justify kernel methods.",
      limitations: "Assumes general position and ignores how to learn the separating hyperplane or how to choose the feature map; high-dimensional separability does not guarantee good generalization.",
      critique: "A clean geometric result, but it addresses representational capacity, not sample complexity or optimization; it should not be read as a guarantee that kernel methods always work.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Enumerate dichotomies of small point sets in 2D and 3D and verify the Counting theorem formula.",
        "Simulate random nonlinear feature maps and measure separability probability as feature dimension grows.",
        "Plot the separability threshold as N/d varies and compare with the theoretical prediction."
      ],
      followUps: [
        "Support-Vector Networks (Cortes and Vapnik, 1995)",
        "Nonlinear Component Analysis as a Kernel Eigenvalue Problem (Scholkopf et al., 1998)"
      ],
      openQuestions: [
        "Does separability in feature space imply low generalization error under a fixed distribution?",
        "How should one choose a feature map when the dimension is huge and data are limited?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Optimization foundations
  // ---------------------------------------------------------------------------
  {
    id: "robbins1951",
    title: "A Stochastic Approximation Method",
    authors: "Herbert Robbins, Sutton Monro",
    year: 1951,
    venue: "Annals of Mathematical Statistics",
    category: "foundational",
    domains: ["Optimization", "Statistics", "Numerical Analysis"],
    url: "",
    readingOrder: 1,
    sequence: "Optimization foundations",
    analysis: {
      problem: "How can one locate a root or optimum of a function when only noisy observations of the function are available, as in sequential experiments?",
      motivation: "Robbins and Monro wanted a recursive scheme that converges despite measurement noise, giving a rigorous basis for adaptive experimentation.",
      previous: "Deterministic root-finding and gradient methods assumed exact function evaluations and had no convergence theory for noisy measurements.",
      contribution: "Introduced the stochastic approximation recursion and proved almost-sure convergence under conditions on the step-size sequence.",
      formulation: "The iteration x_{n+1} = x_n - a_n (g(x_n) + noise_n) converges to the root of g when sum a_n diverges, sum a_n^2 converges, and the noise has bounded variance.",
      methodology: "Probabilistic convergence analysis using supermartingales and variance decomposition of the recursion.",
      architecture: "Not applicable; a general iterative algorithm.",
      experiments: "No simulations; mathematical convergence proofs.",
      datasets: "Not applicable; synthetic noisy observations.",
      results: "Established the step-size conditions that later became the standard theoretical requirements for stochastic gradient descent and its variants.",
      limitations: "Assumes a scalar root, monotone regression function, unbiased noise, and a known diminishing step-size schedule; convergence can be slow.",
      critique: "The abstract setting is far from deep learning, but every convergence proof for SGD ultimately inherits its step-size conditions.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement the recursion on a synthetic monotone regression function with additive noise and plot convergence.",
        "Compare constant versus decaying step sizes and verify the sum-a, sum-a-squared conditions empirically.",
        "Derive the recursion for minimizing a quadratic objective with noisy gradient observations."
      ],
      followUps: [
        "Optimization Methods for Large-Scale Machine Learning (Bottou et al., 2018)",
        "Stochastic approximation with averaging (Polyak and Juditsky)"
      ],
      openQuestions: [
        "What step-size schedules give optimal rates for nonconvex objectives?",
        "How does heavy-tailed or biased noise change the convergence guarantees?"
      ]
    }
  },
  {
    id: "bottou2018",
    title: "Optimization Methods for Large-Scale Machine Learning",
    authors: "Leon Bottou, Frank E. Curtis, Jorge Nocedal",
    year: 2018,
    venue: "SIAM Review",
    category: "survey",
    domains: ["Optimization", "Machine Learning", "Theory"],
    url: "https://arxiv.org/abs/1606.04838",
    readingOrder: 2,
    sequence: "Optimization foundations",
    analysis: {
      problem: "Machine learning objectives are finite sums over huge datasets, and classical optimization theory did not cleanly explain which methods scale and why.",
      motivation: "The authors aimed to bridge stochastic approximation and classical optimization, giving practitioners rigorous complexity results for the algorithms actually used in large-scale learning.",
      previous: "Robbins-Monro gave asymptotic stochastic approximation theory, while deterministic optimization treated full gradients and ignored the finite-sum structure and noise.",
      contribution: "A unified analysis of SGD, momentum, variance-reduced methods such as SVRG and SAGA, coordinate descent, and quasi-Newton approaches for finite-sum empirical risk minimization.",
      formulation: "Minimize f(w) = (1/n) sum_i f_i(w) under convex, strongly convex, and nonconvex assumptions, with complexity results in terms of gradient evaluations and accuracy epsilon.",
      methodology: "Survey with proof sketches: descent lemmas, variance bounds, and complexity comparisons across algorithm families and problem regimes.",
      architecture: "Not applicable; optimization algorithms for generic parametric models.",
      experiments: "Conceptual comparisons and illustrative examples rather than a single benchmark suite.",
      datasets: "Not applicable; discussion of empirical risk minimization on large datasets.",
      results: "Clarified when variance reduction helps, when momentum accelerates, and how theoretical complexity relates to practical large-scale training.",
      limitations: "Focuses mostly on smooth objectives and idealized noise assumptions; many deep learning phenomena such as implicit regularization are outside its scope.",
      critique: "An authoritative theoretical map, but its worst-case bounds are often pessimistic relative to observed behavior of SGD on neural networks.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement SGD, SVRG, and SAGA on a logistic regression finite-sum problem and compare gradient evaluations to reach a target accuracy.",
        "Reproduce the descent-lemma derivation for smooth nonconvex SGD.",
        "Benchmark momentum SGD against plain SGD on a convex quadratic with synthetic noise."
      ],
      followUps: [
        "Adam: A Method for Stochastic Optimization (Kingma and Ba, 2015)",
        "Decoupled Weight Decay Regularization (Loshchilov and Hutter, 2019)"
      ],
      openQuestions: [
        "Can worst-case complexity theory explain the implicit bias of SGD in overparameterized models?",
        "Which variance-reduction techniques transfer to nonconvex deep networks at scale?"
      ]
    }
  },
  {
    id: "adam2015",
    title: "Adam: A Method for Stochastic Optimization",
    authors: "Diederik P. Kingma, Jimmy Ba",
    year: 2015,
    venue: "ICLR",
    category: "seminal",
    domains: ["Optimization", "Deep Learning"],
    url: "https://arxiv.org/abs/1412.6980",
    readingOrder: 3,
    sequence: "Optimization foundations",
    analysis: {
      problem: "SGD with a single global learning rate struggles with parameters whose gradients have very different scales and sparse gradient distributions.",
      motivation: "The authors wanted an adaptive method that combines the benefits of momentum with per-parameter scaling, without requiring manual tuning of a global step size for each layer.",
      previous: "AdaGrad accumulated squared gradients but decayed learning rates too aggressively; RMSProp used a moving average but lacked bias correction and momentum-style acceleration.",
      contribution: "Adam maintains exponentially decaying estimates of the first and second gradient moments and applies bias correction, producing an adaptive step for each parameter.",
      formulation: "m_t = beta1*m_{t-1} + (1-beta1)*g_t, v_t = beta2*v_{t-1} + (1-beta2)*g_t^2, with bias-corrected m_hat and v_hat and update w_t = w_{t-1} - alpha*m_hat/(sqrt(v_hat)+eps).",
      methodology: "Derivation from an online convex optimization regret bound, plus empirical testing on logistic regression, multilayer perceptrons, and convolutional networks.",
      architecture: "Optimizer applicable to any differentiable model; experiments on MLPs and CNNs.",
      experiments: "Compared with SGD, AdaGrad, and RMSProp on MNIST and CIFAR-10, including sparse-gradient and large-model settings.",
      datasets: "MNIST, CIFAR-10, and an IMDB sentiment dataset with sparse gradients.",
      results: "Adam trained quickly with little learning-rate tuning and outperformed alternatives on the tested logistic regression, MLP, and CNN setups.",
      limitations: "The original convergence proof was later found flawed for certain settings; adaptive scaling can generalize worse than SGD, and the method interacts badly with standard L2 regularization.",
      critique: "Practically indispensable but theoretically subtle: its implicit regularization and interaction with weight decay motivated follow-up analyses and the AdamW variant.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement Adam from scratch in NumPy and verify it matches a framework implementation on a toy quadratic.",
        "Ablate bias correction to see its effect during the first training steps.",
        "Compare Adam, RMSProp, and SGD convergence curves on MNIST with a fixed learning-rate budget."
      ],
      followUps: [
        "Decoupled Weight Decay Regularization (Loshchilov and Hutter, 2019)",
        "On the Convergence of Adam and Beyond (Reddi et al., 2019)"
      ],
      openQuestions: [
        "Why does Adam sometimes generalize worse than SGD on vision tasks?",
        "Under what conditions does the adaptive scaling break convergence?"
      ]
    }
  },
  {
    id: "adamw2019",
    title: "Decoupled Weight Decay Regularization",
    authors: "Ilya Loshchilov, Frank Hutter",
    year: 2019,
    venue: "ICLR",
    category: "seminal",
    domains: ["Optimization", "Deep Learning"],
    url: "https://arxiv.org/abs/1711.05101",
    readingOrder: 4,
    sequence: "Optimization foundations",
    analysis: {
      problem: "With adaptive optimizers, adding an L2 penalty to the loss is not equivalent to weight decay, so regularization strength implicitly depends on the gradient scaling.",
      motivation: "The authors wanted regularization whose effect is independent of the adaptive learning rate, making hyperparameter transfer between SGD and Adam reliable.",
      previous: "Standard practice added lambda*||w||^2 to the loss for both SGD and Adam, inheriting a equivalence that only holds for plain SGD.",
      contribution: "Showed analytically and empirically that L2 regularization in Adam is scaled by the adaptive denominator, and proposed AdamW, which applies weight decay as a separate parameter update.",
      formulation: "w_t = (1 - alpha*lambda)*w_{t-1} - alpha*m_hat/(sqrt(v_hat)+eps), i.e. decay is applied outside the adaptive gradient step.",
      methodology: "Theoretical decomposition of the Adam update under L2 regularization, followed by controlled hyperparameter-search experiments.",
      architecture: "Optimizer modification applicable to any network; tested on ResNets and transformers.",
      experiments: "Image classification with ResNet on CIFAR-10/ImageNet and language modeling with an LSTM/transformer on WikiText.",
      datasets: "CIFAR-10, ImageNet, WikiText-2, WikiText-103.",
      results: "AdamW matched or exceeded tuned SGD with momentum on image classification and gave better language-model perplexity than L2-regularized Adam.",
      limitations: "Does not resolve all of Adam's generalization gaps, and introduces a separate decay hyperparameter that still needs tuning; schedules interact with decay.",
      critique: "A small algorithmic change with outsized practical impact, now the default optimizer for transformer pretraining; it exposes how poorly understood optimizer-regularization interactions were.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement AdamW and Adam-with-L2 side by side and compare effective decay under different gradient scales.",
        "Tune weight decay for a small ResNet on CIFAR-10 and compare final test accuracy.",
        "Verify the equivalence of L2 and weight decay for plain SGD but not for Adam numerically."
      ],
      followUps: [
        "Adam: A Method for Stochastic Optimization (Kingma and Ba, 2015)",
        "On the Convergence of Adam and Beyond (Reddi et al., 2019)"
      ],
      openQuestions: [
        "How should weight decay be scheduled for very large pretraining runs?",
        "Does decoupled decay fully explain the generalization difference between Adam and SGD?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Learning theory and generalization
  // ---------------------------------------------------------------------------
  {
    id: "biasvariance1992",
    title: "Neural Networks and the Bias/Variance Dilemma",
    authors: "Stuart Geman, Elie Bienenstock, Rene Doursat",
    year: 1992,
    venue: "Neural Computation",
    category: "foundational",
    domains: ["Learning Theory", "Statistics", "Neural Networks"],
    url: "",
    readingOrder: 1,
    sequence: "Learning theory and generalization",
    analysis: {
      problem: "Classical bias-variance analysis predicted that highly flexible models should fail, yet neural networks with many parameters were reportedly generalizing well.",
      motivation: "The authors examined whether the standard bias-variance decomposition applies to neural networks and what it implies about the effective complexity of learned representations.",
      previous: "Statistics had a bias-variance tradeoff for fixed estimators and low-dimensional models, but neural networks were high-dimensional, nonlinearly parametrized, and trained iteratively.",
      contribution: "Analyzed the bias-variance dilemma for neural networks, arguing that the relevant complexity is effective and controlled by the learning dynamics, with early stopping acting as regularization.",
      formulation: "Expected squared error decomposes into irreducible noise, squared bias, and variance; for networks the variance term depends on the effective number of degrees of freedom activated by training.",
      methodology: "Theoretical analysis plus discussion of how finite data, network size, and training time interact, illustrated with simple learning problems.",
      architecture: "Multilayer feedforward networks with smooth activations.",
      experiments: "Analytical arguments and illustrative simulations rather than a large empirical benchmark.",
      datasets: "Not a dataset-driven paper; synthetic regression and classification examples.",
      results: "Showed that bias and variance cannot be minimized simultaneously and that restricting training time can be as important as restricting network size.",
      limitations: "Predates modern overparameterized regimes and does not account for double descent or the implicit bias of adaptive optimizers.",
      critique: "Important for reframing complexity as an effective, dynamics-dependent quantity, but its predictions are incomplete for today's very wide networks.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Decompose mean-squared error into bias, variance, and noise for a small MLP across training epochs.",
        "Measure how early stopping changes the variance component on a synthetic regression task.",
        "Compare effective degrees of freedom for networks of different widths."
      ],
      followUps: [
        "Understanding Deep Learning Requires Rethinking Generalization (Zhang et al., 2017)",
        "Reconciling modern machine learning practice and the bias-variance trade-off (Belkin et al., 2019)"
      ],
      openQuestions: [
        "What controls effective complexity in overparameterized networks trained to zero loss?",
        "Can bias-variance analysis be extended to cross-entropy losses and classification margins?"
      ]
    }
  },
  {
    id: "rademacher2002",
    title: "Rademacher Penalties and Structural Risk Minimization",
    authors: "Peter L. Bartlett, Shahar Mendelson",
    year: 2002,
    venue: "IEEE Transactions on Information Theory",
    category: "foundational",
    domains: ["Learning Theory", "Statistics"],
    url: "",
    readingOrder: 2,
    sequence: "Learning theory and generalization",
    analysis: {
      problem: "VC-dimension bounds are distribution-independent and can be loose; learning theory needed data-dependent complexity measures that reflect the observed sample.",
      motivation: "The authors wanted tighter generalization bounds that depend on the empirical distribution and the function class's ability to fit random label noise.",
      previous: "Structural risk minimization used VC-based capacity penalties; earlier work introduced Rademacher averages as a measure of richness but had not fully developed the learning bounds.",
      contribution: "Derived generalization bounds in terms of empirical Rademacher complexity and showed how these yield distribution-dependent versions of structural risk minimization.",
      formulation: "Empirical Rademacher complexity R_n(F) = E_sigma sup_{f in F} (1/n) sum sigma_i f(x_i); with probability 1-delta, sup_f |empirical - true risk| <= 2 R_n(F) + O(sqrt(log(1/delta)/n)).",
      methodology: "Concentration inequalities, symmetrization, and Dudley entropy integral techniques applied to function classes.",
      architecture: "Not applicable; general function classes including neural networks.",
      experiments: "None; theoretical bounds with discussion of examples such as Lipschitz function classes.",
      datasets: "Not applicable.",
      results: "Provided tighter, data-dependent capacity penalties that can explain better generalization when data lie on a low-dimensional structure.",
      limitations: "Bounds can still be vacuous for large deep networks, and computing Rademacher complexity is intractable for realistic models.",
      critique: "A mathematically sharper successor to VC bounds, but its practical predictive power for deep learning remains limited.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Estimate empirical Rademacher complexity of linear function classes by random sign sampling.",
        "Compare Rademacher-based generalization bounds with VC bounds on synthetic data.",
        "Re-derive the symmetrization step in the generalization bound."
      ],
      followUps: [
        "Learnability and the Vapnik-Chervonenkis Dimension (Blumer et al., 1989)",
        "Understanding Deep Learning Requires Rethinking Generalization (Zhang et al., 2017)"
      ],
      openQuestions: [
        "Can Rademacher-style bounds be made non-vacuous for deep neural networks?",
        "How should complexity measures incorporate optimization algorithms rather than only function classes?"
      ]
    }
  },
  {
    id: "rethinking2017",
    title: "Understanding Deep Learning Requires Rethinking Generalization",
    authors: "Chiyuan Zhang, Samy Bengio, Moritz Hardt, Benjamin Recht, Oriol Vinyals",
    year: 2017,
    venue: "ICLR",
    category: "controversial",
    domains: ["Learning Theory", "Deep Learning", "Generalization"],
    url: "https://arxiv.org/abs/1611.03530",
    readingOrder: 3,
    sequence: "Learning theory and generalization",
    analysis: {
      problem: "Classical capacity measures predict that models with far more parameters than training examples should overfit severely, which contradicted deep learning practice.",
      motivation: "The authors tested whether existing generalization theory could explain why large networks trained on real data still generalize.",
      previous: "VC and Rademacher bounds existed, but their predictions for modern networks were widely suspected to be vacuous; earlier empirical work had not stressed-test them with random labels.",
      contribution: "Demonstrated that standard convolutional networks can perfectly fit training data with randomized labels, while generalizing sensibly on real labels, and showed that explicit regularization is neither necessary nor sufficient.",
      formulation: "Compares training error and test error under true versus shuffled labels, and measures effective capacity via random-label fitting across architectures and dataset sizes.",
      methodology: "Controlled experiments: randomize labels, vary network width and depth, remove or add regularization, and measure fitting and generalization.",
      architecture: "AlexNet-style and Inception-style CNNs trained with SGD on image benchmarks.",
      experiments: "Label-randomization, label-noise, and regularization ablations on CIFAR-10 and ImageNet.",
      datasets: "CIFAR-10, ImageNet.",
      results: "Networks memorize random labels with zero training error yet generalize on true labels, implying classical capacity control cannot be the whole explanation.",
      limitations: "Demonstrates a gap in theory but does not provide a complete alternative theory; random-label behavior may not be representative of natural data structure.",
      critique: "A deliberately provocative empirical result that reshaped generalization research toward implicit bias, optimization dynamics, and double descent.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Train a small CNN on CIFAR-10 with shuffled labels and record epochs to zero training error.",
        "Repeat with varying label-noise rates and plot test accuracy against noise level.",
        "Ablate dropout and weight decay to measure their effect on random-label fitting."
      ],
      followUps: [
        "Reconciling modern machine learning practice and the bias-variance trade-off (Belkin et al., 2019)",
        "Deep Double Descent (Nakkiran et al., 2019)"
      ],
      openQuestions: [
        "Which property of SGD implicitly selects generalizing solutions among many interpolating ones?",
        "How much of generalization is due to data structure rather than the optimizer?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Classical machine learning
  // ---------------------------------------------------------------------------
  {
    id: "svm1995",
    title: "Support-Vector Networks",
    authors: "Corinna Cortes, Vladimir Vapnik",
    year: 1995,
    venue: "Machine Learning",
    category: "historical",
    domains: ["Classical Machine Learning", "Kernel Methods", "Optimization"],
    url: "",
    readingOrder: 1,
    sequence: "Classical machine learning",
    analysis: {
      problem: "How can one construct a classifier with good generalization when data are high-dimensional and classes are not trivially separable?",
      motivation: "The authors sought a principled classifier implementing structural risk minimization by maximizing margin rather than merely minimizing training error.",
      previous: "Perceptrons found arbitrary separating hyperplanes; earlier maximum-margin ideas existed but lacked a practical soft-margin formulation and kernel extension.",
      contribution: "Introduced the soft-margin support vector machine with slack variables and a convex dual quadratic program, enabling nonlinear classification through the kernel trick.",
      formulation: "Minimize (1/2)||w||^2 + C sum xi_i subject to y_i(w·x_i + b) >= 1 - xi_i; the dual is a quadratic program over Lagrange multipliers constrained by y^T alpha = 0.",
      methodology: "Convex optimization via Lagrangian duality; predictions depend only on support vectors, and kernels replace dot products for nonlinear decision surfaces.",
      architecture: "Linear hyperplane in a feature space implicitly defined by a kernel such as a polynomial or RBF.",
      experiments: "Evaluated on synthetic and real classification tasks including handwritten digit recognition.",
      datasets: "USPS handwritten digits plus artificial data.",
      results: "Achieved competitive generalization with a unique convex solution and sparse decision rule, establishing max-margin classification as a standard tool.",
      limitations: "Quadratic-programming cost scales poorly to very large datasets; performance depends heavily on kernel and C selection; original formulation is binary.",
      critique: "A theoretically motivated classifier whose kernel version made high-dimensional nonlinear learning tractable, though it was later challenged by boosting and deep learning on very large data.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Solve the soft-margin dual QP with a simple SMO-style algorithm on a synthetic dataset.",
        "Implement an RBF-kernel SVM from scratch and compare with a library implementation.",
        "Visualize the decision boundary and support vectors for a 2D dataset as C varies."
      ],
      followUps: [
        "Nonlinear Component Analysis as a Kernel Eigenvalue Problem (Scholkopf et al., 1998)",
        "A Decision-Theoretic Generalization of On-Line Learning and an Application to Boosting (Freund and Schapire, 1997)"
      ],
      openQuestions: [
        "How should the margin-complexity tradeoff be chosen for noisy labels?",
        "Can kernel methods scale to billions of examples without losing their statistical advantages?"
      ]
    }
  },
  {
    id: "kernel1998",
    title: "Nonlinear Component Analysis as a Kernel Eigenvalue Problem",
    authors: "Bernhard Scholkopf, Alexander Smola, Klaus-Robert Muller",
    year: 1998,
    venue: "Neural Computation",
    category: "historical",
    domains: ["Kernel Methods", "Linear Algebra", "Unsupervised Learning"],
    url: "",
    readingOrder: 2,
    sequence: "Classical machine learning",
    analysis: {
      problem: "Principal component analysis is limited to linear subspaces, while many datasets have nonlinear structure that needs a feature-space formulation.",
      motivation: "The authors wanted a nonlinear extension of PCA that inherits kernel methods' ability to work in high-dimensional feature spaces without explicit feature computation.",
      previous: "PCA was formulated as eigenvector analysis of a covariance matrix; kernel methods had been used for classification but not yet for unsupervised component analysis.",
      contribution: "Formulated kernel PCA as diagonalizing the kernel (Gram) matrix in feature space, deriving a solvable eigenvalue problem with centering and extraction of nonlinear principal components.",
      formulation: "Solve lambda*alpha = K*alpha for the centered Gram matrix K_ij = k(x_i,x_j); projections of new points use sums of kernel evaluations weighted by alpha.",
      methodology: "Reproducing kernel Hilbert space algebra showing PCA in feature space equals an eigenproblem on the Gram matrix, plus a kernel-based reconstruction approximation.",
      architecture: "Not a neural network; a kernel feature map plus linear projection in the induced space.",
      experiments: "Applied to synthetic data and image/task examples showing denoising and feature extraction.",
      datasets: "Synthetic nonlinear data and handwritten-digit-like images.",
      results: "Demonstrated that nonlinear structure could be captured without nonlinear optimization and provided the basis for later kernel unsupervised methods.",
      limitations: "The Gram matrix is O(n^2) in memory and cubic to diagonalize; choosing the kernel and regularization is nontrivial; reconstruction is approximate.",
      critique: "A clean theoretical bridge between PCA and kernels, foundational for kernel-based representation learning but limited by computational scaling.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement kernel PCA with an RBF kernel and reproduce a nonlinear synthetic-data embedding.",
        "Compare linear PCA and kernel PCA reconstruction error on a noisy dataset.",
        "Derive and implement the centering operation for the Gram matrix."
      ],
      followUps: [
        "Support-Vector Networks (Cortes and Vapnik, 1995)",
        "Learning with Kernels (Scholkopf and Smola, 2002)"
      ],
      openQuestions: [
        "How can kernel PCA be approximated for very large n?",
        "Which nonlinear kernels best capture structure in high-dimensional data?"
      ]
    }
  },
  {
    id: "randomforest2001",
    title: "Random Forests",
    authors: "Leo Breiman",
    year: 2001,
    venue: "Machine Learning",
    category: "seminal",
    domains: ["Classical Machine Learning", "Ensemble Methods"],
    url: "",
    readingOrder: 3,
    sequence: "Classical machine learning",
    analysis: {
      problem: "Single decision trees are unstable and prone to overfitting, while bagging alone still yields correlated trees that limit variance reduction.",
      motivation: "Breiman wanted an ensemble that decorrelates trees by randomizing splits, producing a robust and easy-to-tune classifier for messy data.",
      previous: "Bagging averaged bootstrap trees; earlier random-subspace ideas existed, but the combination and its theoretical margin/strength analysis were not fully developed.",
      contribution: "Defined random forests: bootstrap-aggregated trees grown with a random subset of features at each split, with out-of-bag error estimates and variable-importance measures.",
      formulation: "For each tree, draw a bootstrap sample and at every node choose the best split among m_try randomly selected features; average predictions (or vote) over B trees.",
      methodology: "Ensemble theory based on the correlation between trees and the strength of individual trees, plus empirical evaluation across many datasets.",
      architecture: "An ensemble of CART-style decision trees with randomized split selection.",
      experiments: "Wide comparison on classification and regression benchmarks including noisy, high-dimensional data.",
      datasets: "A collection of UCI-style benchmark datasets plus synthetic examples.",
      results: "Strong accuracy with little tuning, robustness to noise, built-in out-of-bag validation, and interpretable feature importance; became a standard baseline.",
      limitations: "Poor extrapolation in regression, large memory for many trees, bias toward high-cardinality features in importance measures, and no clean probabilistic calibration.",
      critique: "Empirically extremely successful with a supporting margin theory, but the theory is loose and the method can be outperformed by boosting on structured data.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement a simple CART tree and wrap it in a bagged random forest with random feature subsets.",
        "Compute out-of-bag error and compare with a held-out test set.",
        "Study accuracy versus the number of trees and m_try on a synthetic dataset."
      ],
      followUps: [
        "Greedy Function Approximation: A Gradient Boosting Machine (Friedman, 2001)",
        "XGBoost: A Scalable Tree Boosting System (Chen and Guestrin, 2016)"
      ],
      openQuestions: [
        "Why do random forests resist overfitting even with hundreds of fully grown trees?",
        "How can feature importance be made unbiased for correlated predictors?"
      ]
    }
  },
  {
    id: "gbm2001",
    title: "Greedy Function Approximation: A Gradient Boosting Machine",
    authors: "Jerome H. Friedman",
    year: 2001,
    venue: "Annals of Statistics",
    category: "seminal",
    domains: ["Classical Machine Learning", "Optimization", "Ensemble Methods"],
    url: "",
    readingOrder: 4,
    sequence: "Classical machine learning",
    analysis: {
      problem: "How can one build a strong additive predictor for an arbitrary differentiable loss without hand-designing a new boosting algorithm for each loss?",
      motivation: "Friedman reframed boosting as numerical optimization in function space, giving a unified view of squared-error, absolute-error, and robust losses.",
      previous: "AdaBoost had a specific exponential-loss derivation; earlier boosting work lacked a general functional-gradient interpretation.",
      contribution: "Introduced gradient boosting: fit successive weak learners to the negative gradient (pseudo-residuals) of the loss and add them with a line-searched step size.",
      formulation: "Initialize F_0 = argmin_c sum L(y_i,c); for m = 1..M compute r_im = -[dL(y_i,F(x_i))/dF] at F_{m-1}, fit h_m to r_im, and set F_m = F_{m-1} + nu*gamma_m*h_m.",
      methodology: "Functional gradient descent with stagewise additive expansions; regularization via shrinkage, tree size, and subsampling.",
      architecture: "Additive ensemble of regression trees (or other base learners).",
      experiments: "Synthetic and real regression/classification examples with different loss functions.",
      datasets: "Synthetic datasets plus standard regression and classification benchmarks.",
      results: "Provided a practical, flexible boosting framework that underlies modern gradient boosting libraries and many tabular-data winners.",
      limitations: "Greedy stagewise fitting can overfit noisy data; tuning depth, learning rate, and number of rounds matters; gradients change after each update.",
      critique: "A unifying theoretical reformulation with enormous practical impact; its greedy nature means it lacks global optimality guarantees.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement gradient boosting with squared-error and logistic losses on a synthetic dataset.",
        "Fit base learners to pseudo-residuals and compare with fitting to residuals of squared loss.",
        "Ablate learning rate and tree depth to observe overfitting behavior."
      ],
      followUps: [
        "XGBoost: A Scalable Tree Boosting System (Chen and Guestrin, 2016)",
        "Random Forests (Breiman, 2001)"
      ],
      openQuestions: [
        "How should shrinkage and number of iterations be co-tuned for small datasets?",
        "Can boosting be made robust to label noise without losing accuracy?"
      ]
    }
  },
  {
    id: "adaboost1997",
    title: "A Decision-Theoretic Generalization of On-Line Learning and an Application to Boosting",
    authors: "Yoav Freund, Robert E. Schapire",
    year: 1997,
    venue: "Journal of Computer and System Sciences",
    category: "foundational",
    domains: ["Learning Theory", "Ensemble Methods", "Classical Machine Learning"],
    url: "",
    readingOrder: 5,
    sequence: "Classical machine learning",
    analysis: {
      problem: "Can a weak learning algorithm with only slightly better-than-chance accuracy be boosted into a strong learner, and can this be proved with generalization bounds?",
      motivation: "The authors connected online learning, game theory, and boosting to derive a practical algorithm with a margin-based generalization guarantee.",
      previous: "The original AdaBoost algorithm and earlier boosting constructions existed, but their generalization behavior was explained only indirectly via training error.",
      contribution: "Re-derived AdaBoost from the Hedge algorithm for combining experts and proved that boosting maximizes the margin, yielding generalization bounds in terms of margin distribution.",
      formulation: "Maintain a distribution over examples, call the weak learner, increase weights on misclassified examples by exp(alpha_t), and output a weighted majority vote; alpha_t depends on the weak learner's weighted error.",
      methodology: "Decision-theoretic online-learning analysis plus margin bounds based on VC dimension of the base class.",
      architecture: "Weighted majority vote of weak classifiers, typically decision stumps.",
      experiments: "Empirical tests on benchmark datasets with decision-stump base learners.",
      datasets: "UCI benchmark classification datasets.",
      results: "Showed AdaBoost can drive training error to zero quickly and that large margins explain continued generalization improvement after training error saturates.",
      limitations: "Very sensitive to label noise because mislabeled examples get exponentially large weights; base learner must meet a weak-learning condition.",
      critique: "A rare case where a practical algorithm comes with a satisfying theory, later generalized by gradient boosting but with different noise robustness.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement AdaBoost.M1 with decision stumps and plot training and test error by round.",
        "Track the margin distribution over boosting rounds and relate it to test error.",
        "Inject label noise and measure how quickly AdaBoost overfits."
      ],
      followUps: [
        "Greedy Function Approximation: A Gradient Boosting Machine (Friedman, 2001)",
        "Random Forests (Breiman, 2001)"
      ],
      openQuestions: [
        "How should boosting weights be regularized under significant label noise?",
        "Do margin bounds predict generalization for modern deep ensembles?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Backpropagation and neural networks
  // ---------------------------------------------------------------------------
  {
    id: "rumelhart1986",
    title: "Learning Representations by Back-propagating Errors",
    authors: "David E. Rumelhart, Geoffrey E. Hinton, Ronald J. Williams",
    year: 1986,
    venue: "Nature",
    category: "seminal",
    domains: ["Neural Networks", "Optimization", "Deep Learning"],
    url: "",
    readingOrder: 1,
    sequence: "Backpropagation and neural networks",
    analysis: {
      problem: "Multilayer networks had expressive power but no efficient way to assign credit for errors to hidden units, which blocked learning of internal representations.",
      motivation: "The authors wanted a local, computationally efficient learning rule that could train hidden layers and thereby learn useful internal representations.",
      previous: "Perceptron learning only handled single layers; earlier attempts at credit assignment were slow, ad hoc, or limited to symmetric networks.",
      contribution: "Showed that the chain rule can propagate error derivatives backward through layers, giving an efficient gradient computation for arbitrary differentiable feedforward networks.",
      formulation: "For output error E, define delta_j = partial E / partial net_j; hidden deltas satisfy delta_j = f'(net_j) sum_k w_jk delta_k, and weight updates follow -eta * delta_j * input_i.",
      methodology: "Derivation of the backward recurrence from differential calculus, followed by simulations demonstrating learned representations.",
      architecture: "Feedforward multilayer perceptrons with differentiable sigmoid-like units.",
      experiments: "Learned internal representations for XOR-like problems, symmetry discrimination, and a simple encoder-decoder task.",
      datasets: "Small synthetic pattern-discrimination tasks designed to require hidden features.",
      results: "Backpropagation learned useful hidden representations and trainable multilayer networks became practical, enabling the later deep learning era.",
      limitations: "Requires differentiable activations, can suffer vanishing or exploding gradients in deep networks, and needs enough data to avoid overfitting.",
      critique: "A foundational algorithm rather than an empirical claim; its rediscovery and popularization mattered as much as the mathematics, which follows from the chain rule.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement backpropagation by hand for a two-layer MLP on XOR and verify gradients with finite differences.",
        "Visualize hidden-unit activations before and after training to see representation learning.",
        "Compare convergence with and without momentum on a small synthetic task."
      ],
      followUps: [
        "Gradient-Based Learning Applied to Document Recognition (LeCun et al., 1998)",
        "On the difficulty of training recurrent neural networks (Pascanu et al., 2013)"
      ],
      openQuestions: [
        "How do gradients through very deep stacks remain informative?",
        "Is exact backpropagation necessary, or do local approximations suffice in biological systems?"
      ]
    }
  },
  {
    id: "lenet1998",
    title: "Gradient-Based Learning Applied to Document Recognition",
    authors: "Yann LeCun, Leon Bottou, Yoshua Bengio, Patrick Haffner",
    year: 1998,
    venue: "Proceedings of the IEEE",
    category: "historical",
    domains: ["Computer Vision", "Neural Networks", "Pattern Recognition"],
    url: "",
    readingOrder: 2,
    sequence: "Backpropagation and neural networks",
    analysis: {
      problem: "Handwritten character and document recognition required hand-crafted feature extractors because fully connected networks ignored the 2D structure of images.",
      motivation: "The authors wanted an architecture whose assumptions about images were built into its structure, so it could be trained end to end from pixels.",
      previous: "Traditional document analysis used manually designed features and separate classifiers; early convolutional networks existed but had not been demonstrated at full system scale.",
      contribution: "Presented LeNet-5 and the general convolutional-network design with local receptive fields, shared weights, subsampling, and a complete gradient-based training pipeline for document understanding.",
      formulation: "Convolution implements weight sharing as w_ij applied at all locations; subsampling reduces spatial resolution; the whole stack is trained by backpropagation on a supervised loss.",
      methodology: "End-to-end discriminative training with careful preprocessing, deflationary subsampling, and a graph transformer-like architecture for full check reading.",
      architecture: "Two convolution/subsampling stages followed by fully connected layers, with tanh units and sparse connectivity.",
      experiments: "Handwritten-digit recognition and a complete bank-check reading system.",
      datasets: "NIST/MNIST handwritten digits, USPS, and a check dataset.",
      results: "Very low digit error rates and a deployed check-reading system, showing that learned features could replace hand-crafted ones.",
      limitations: "Designed for small clean images; saturating activations and limited compute made scaling to natural images difficult at the time.",
      critique: "A landmark demonstration of inductive bias through architecture, whose design principles reappeared decades later in modern CNNs.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement LeNet-5 in a modern framework and train on MNIST to reproduce near-state-of-the-art error.",
        "Ablate weight sharing and subsampling to measure their effect on parameter count and accuracy.",
        "Visualize learned first-layer filters to show edge and stroke detectors."
      ],
      followUps: [
        "ImageNet Classification with Deep Convolutional Neural Networks (Krizhevsky et al., 2012)",
        "Very Deep Convolutional Networks for Large-Scale Image Recognition (Simonyan and Zisserman, 2014)"
      ],
      openQuestions: [
        "How much of LeNet's success came from architecture versus preprocessing?",
        "Which inductive biases remain useful when datasets are extremely large?"
      ]
    }
  },
  {
    id: "batchnorm2015",
    title: "Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift",
    authors: "Sergey Ioffe, Christian Szegedy",
    year: 2015,
    venue: "ICML",
    category: "seminal",
    domains: ["Deep Learning", "Optimization", "Neural Networks"],
    url: "https://arxiv.org/abs/1502.03167",
    readingOrder: 3,
    sequence: "Backpropagation and neural networks",
    analysis: {
      problem: "Training deep networks is slow because parameter updates change the input distribution of later layers, forcing them to continually adapt.",
      motivation: "The authors wanted to stabilize layer inputs so that larger learning rates and faster convergence become possible.",
      previous: "Careful initialization and small learning rates were the main tools; normalization of inputs was known but not applied inside the network.",
      contribution: "Introduced a per-mini-batch normalization layer with learnable scale and shift, plus a running estimate for inference, and showed it accelerates training dramatically.",
      formulation: "For each feature channel, x_hat = (x - mu_B)/sqrt(sigma_B^2 + eps), then y = gamma*x_hat + beta; during training mu_B and sigma_B are batch statistics, at inference they are running averages.",
      methodology: "Derive gradients of the normalized transformation, insert normalization before activations, and test with higher learning rates and removed dropout.",
      architecture: "Additional normalization layers inserted after linear/convolutional layers and before nonlinearities.",
      experiments: "MNIST classification and ImageNet with Inception-style networks.",
      datasets: "MNIST, ImageNet (ILSVRC).",
      results: "Faster convergence, higher achievable learning rates, and improved ImageNet accuracy; allowed removing dropout in some settings.",
      limitations: "Depends on batch size, behaves poorly with small batches or recurrent/sequence models, and introduces train/test discrepancies when statistics drift.",
      critique: "The original 'internal covariate shift' explanation has been challenged; later work emphasizes smoothing of the loss landscape, but the empirical benefit is undeniable.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement batch normalization from scratch and verify gradients against finite differences.",
        "Train a small CNN with and without batch normalization and compare convergence speed.",
        "Study how small batch sizes affect validation accuracy with batchnorm versus group/layer normalization."
      ],
      followUps: [
        "Layer Normalization (Ba et al., 2016)",
        "Group Normalization (Wu and He, 2018)"
      ],
      openQuestions: [
        "What is the correct theoretical explanation for batch normalization's benefit?",
        "How should normalization be handled in very small-batch or online learning settings?"
      ]
    }
  },
  {
    id: "layernorm2016",
    title: "Layer Normalization",
    authors: "Jimmy Lei Ba, Jamie Ryan Kiros, Geoffrey E. Hinton",
    year: 2016,
    venue: "arXiv",
    category: "seminal",
    domains: ["Deep Learning", "Sequence Models", "Neural Networks"],
    url: "https://arxiv.org/abs/1607.06450",
    readingOrder: 4,
    sequence: "Backpropagation and neural networks",
    analysis: {
      problem: "Batch normalization cannot be applied cleanly to recurrent networks or very small batches because it normalizes across examples rather than within a single example.",
      motivation: "The authors wanted a normalization scheme whose statistics depend only on one sample, making it usable in RNNs and online prediction.",
      previous: "Batch normalization normalized across the batch dimension; RNNs relied on careful initialization, gradient clipping, and small learning rates.",
      contribution: "Introduced layer normalization, which normalizes the summed inputs of all units within a layer for each individual sample, with learnable gain and bias.",
      formulation: "For a layer's hidden vector h, compute mu and sigma over its components, set h_hat = (h - mu)/sqrt(sigma^2 + eps), and output gamma*h_hat + beta.",
      methodology: "Derivation of gradients through the normalization, application at each time step in RNNs, and comparison against batch normalization in several tasks.",
      architecture: "Normalization layer applied per example across hidden units; used in fully connected and recurrent layers.",
      experiments: "Language modeling, question answering, and sentiment classification with RNNs.",
      datasets: "Penn Treebank, Squad-style and sentiment datasets used in the experiments.",
      results: "More stable recurrent training and faster convergence than unnormalized baselines, becoming the standard normalization for transformers.",
      limitations: "Normalizing across all features can discard useful scale information in some vision settings; less effective than batch normalization for large-batch CNNs.",
      critique: "Simple and robust rather than theoretically deep; its later central role in transformers was not the paper's original focus.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement layer normalization and compare its gradients with batch normalization on a toy network.",
        "Train an RNN language model with and without layer normalization on a small corpus.",
        "Verify that inference output is independent of other samples in the batch."
      ],
      followUps: [
        "Batch Normalization (Ioffe and Szegedy, 2015)",
        "Attention Is All You Need (Vaswani et al., 2017)"
      ],
      openQuestions: [
        "Why does layer normalization work so well in transformers?",
        "Which features should be grouped together when normalizing a representation?"
      ]
    }
  },
  {
    id: "dropout2014",
    title: "Dropout: A Simple Way to Prevent Neural Networks from Overfitting",
    authors: "Nitish Srivastava, Geoffrey Hinton, Alex Krizhevsky, Ilya Sutskever, Ruslan Salakhutdinov",
    year: 2014,
    venue: "JMLR",
    category: "seminal",
    domains: ["Regularization", "Deep Learning", "Neural Networks"],
    url: "https://arxiv.org/abs/1207.0580",
    readingOrder: 5,
    sequence: "Backpropagation and neural networks",
    analysis: {
      problem: "Large networks with many parameters easily co-adapt features and overfit when training data are limited.",
      motivation: "The authors wanted a cheap regularizer that approximately combines many architectures without explicitly training an ensemble.",
      previous: "Weight decay, early stopping, and input noise were standard regularizers; ensemble methods worked but multiplied training cost.",
      contribution: "Introduced dropout: randomly omitting units (and their connections) during training, with scaled weights at test time, interpreted as an approximate ensemble of thinned networks.",
      formulation: "For each training case, sample a Bernoulli mask r_j for hidden units, use y = f(W (r * x) + b); at test time use expected weights W_scaled = p*W (inverted dropout rescales during training instead).",
      methodology: "Analyze dropout as stochastic regularization and ensemble averaging, then test across many architectures with systematic hyperparameter studies.",
      architecture: "Applied to fully connected and convolutional layers of MLPs, CNNs, and RNNs.",
      experiments: "Classification and reconstruction tasks with varying dropout probabilities and network sizes.",
      datasets: "MNIST, CIFAR-10, CIFAR-100, SVHN, ImageNet, and speech data.",
      results: "Substantial reductions in test error, often replacing other regularizers, with improved performance on multiple domains.",
      limitations: "Slows training, interacts awkwardly with batch normalization and recurrent connections, and the ensemble interpretation is only approximate.",
      critique: "A strikingly simple and effective regularizer whose success helped make very large networks trainable on modest datasets.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement inverted dropout in a small MLP and verify expected activations match test-time behavior.",
        "Train on CIFAR-10 with dropout probabilities 0, 0.25, 0.5, and 0.75 and compare test accuracy.",
        "Visualize how dropout reduces co-adaptation of hidden units."
      ],
      followUps: [
        "Batch Normalization (Ioffe and Szegedy, 2015)",
        "DropConnect (Wan et al., 2013)"
      ],
      openQuestions: [
        "Can dropout's ensemble effect be replaced by explicit model averaging at lower cost?",
        "How should dropout be applied in transformer attention and residual streams?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // CNN and vision
  // ---------------------------------------------------------------------------
  {
    id: "alexnet2012",
    title: "ImageNet Classification with Deep Convolutional Neural Networks",
    authors: "Alex Krizhevsky, Ilya Sutskever, Geoffrey E. Hinton",
    year: 2012,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Computer Vision", "Deep Learning"],
    url: "",
    readingOrder: 1,
    sequence: "CNN and vision",
    analysis: {
      problem: "Object recognition on ImageNet with 1000 classes and millions of images was dominated by hand-crafted features and shallow classifiers.",
      motivation: "The authors wanted to show that a sufficiently large convolutional network trained on enough data with GPUs could outperform carefully engineered pipelines.",
      previous: "LeNet-style CNNs worked on digits, but natural images were higher resolution and more varied; earlier ImageNet entries used SIFT and Fisher vectors with SVMs.",
      contribution: "Trained a deep eight-layer CNN with ReLU nonlinearities, dropout, aggressive data augmentation, and GPU parallelism, demonstrating a decisive win on large-scale image classification.",
      formulation: "A discriminative CNN is trained end to end with softmax cross-entropy over 1000 classes; rectified linear units replace saturating activations and dropout regularizes fully connected layers.",
      methodology: "Two-GPU implementation with split filters, overlapping max pooling, local response normalization, random crops, flips, and color jitter.",
      architecture: "Five convolutional layers followed by three fully connected layers with a 1000-way softmax.",
      experiments: "ILSVRC-2012 classification and comparisons to prior ImageNet results, plus CIFAR-10 transfer experiments.",
      datasets: "ImageNet (ILSVRC 2010/2012), CIFAR-10.",
      results: "15.3% top-5 error versus 26.2% for the runner-up in ILSVRC 2012, an event widely credited with launching modern deep learning.",
      limitations: "Heavy reliance on data augmentation, bespoke GPU code, and enormous compute by 2012 standards; architecture choices such as local response normalization were later abandoned.",
      critique: "Less a new algorithm than a systems-and-scaling demonstration: the core ideas existed earlier, but this paper made their superiority undeniable.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement an AlexNet-like model in a modern framework and train a smaller version on CIFAR-10.",
        "Ablate ReLU, dropout, and data augmentation to measure each component's contribution.",
        "Implement overlapping max pooling and compare validation accuracy with non-overlapping pooling."
      ],
      followUps: [
        "Very Deep Convolutional Networks for Large-Scale Image Recognition (Simonyan and Zisserman, 2014)",
        "Deep Residual Learning for Image Recognition (He et al., 2015)"
      ],
      openQuestions: [
        "How much of the gain came from depth, data, or compute?",
        "Which augmentation policies transfer across datasets?"
      ]
    }
  },
  {
    id: "vgg2014",
    title: "Very Deep Convolutional Networks for Large-Scale Image Recognition",
    authors: "Karen Simonyan, Andrew Zisserman",
    year: 2014,
    venue: "ICLR (2015)",
    category: "seminal",
    domains: ["Computer Vision", "Deep Learning"],
    url: "https://arxiv.org/abs/1409.1556",
    readingOrder: 2,
    sequence: "CNN and vision",
    analysis: {
      problem: "It was unclear whether simply increasing network depth, rather than designing more complex filter shapes, would improve image recognition.",
      motivation: "The authors wanted a clean controlled study of depth using a uniform, simple architectural design.",
      previous: "AlexNet used large first-layer filters and mixed designs; GoogLeNet used multi-branch inception modules, so depth's isolated effect was hard to judge.",
      contribution: "Showed that stacks of small 3x3 convolutions with increasing depth (16-19 layers) improve accuracy, and that depth is a crucial ingredient of good performance.",
      formulation: "Replace large receptive fields with successive 3x3 convolutions: two 3x3 layers have the same receptive field as one 5x5 but fewer parameters and more nonlinearity.",
      methodology: "Train several configurations of increasing depth with identical training protocol, then evaluate on ImageNet and transfer to other datasets.",
      architecture: "Uniform VGG stacks of 3x3 conv and 2x2 max-pooling layers followed by three fully connected layers.",
      experiments: "ILSVRC-2014 classification and localization, plus transfer to PASCAL VOC and Caltech.",
      datasets: "ImageNet, PASCAL VOC, Caltech-101/256.",
      results: "Competitive ImageNet accuracy and strong transfer performance, establishing deep uniform networks as a standard baseline.",
      limitations: "Very large parameter count and compute cost, especially in the fully connected head; diminishing returns beyond roughly 19 layers without residual connections.",
      critique: "A controlled architectural study whose simplicity made depth itself the experimental variable; later superseded by more efficient designs.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement VGG-style blocks with 3x3 convolutions and verify the receptive-field equivalence to 5x5.",
        "Train VGG-11 and VGG-16 on CIFAR-10 and compare parameter counts and accuracy.",
        "Measure the memory footprint of the fully connected head."
      ],
      followUps: [
        "Deep Residual Learning for Image Recognition (He et al., 2015)",
        "Rethinking the Inception Architecture for Computer Vision (Szegedy et al., 2015)"
      ],
      openQuestions: [
        "Where does adding depth stop helping without skip connections?",
        "Can VGG-style features be compressed without losing transfer quality?"
      ]
    }
  },
  {
    id: "resnet2015",
    title: "Deep Residual Learning for Image Recognition",
    authors: "Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun",
    year: 2015,
    venue: "CVPR (2016)",
    category: "seminal",
    domains: ["Computer Vision", "Deep Learning", "Architecture"],
    url: "https://arxiv.org/abs/1512.03385",
    readingOrder: 3,
    sequence: "CNN and vision",
    analysis: {
      problem: "Simply stacking more layers caused higher training error, a degradation problem not explained by overfitting, which blocked training of very deep networks.",
      motivation: "The authors wanted to make deeper networks at least as easy to optimize as shallower ones by changing the parameterization, not the optimizer.",
      previous: "VGG showed depth helps up to a point; normalization and careful initialization mitigated but did not solve the degradation problem.",
      contribution: "Introduced residual blocks with identity skip connections, letting layers learn a residual mapping F(x) = H(x) - x, which made networks of 50-152 layers trainable.",
      formulation: "y = F(x, W) + x, where F is a stack of convolutions; bottleneck blocks use 1x1-3x3-1x1 convolutions to reduce cost, and projection shortcuts handle dimension changes.",
      methodology: "Ablation of plain versus residual networks of equal depth, with careful initialization and batch normalization after convolutions.",
      architecture: "Stacks of residual or bottleneck blocks with global average pooling and a classifier head.",
      experiments: "ImageNet classification, ILSVRC 2015, COCO detection, and CIFAR-10 with networks up to 1202 layers.",
      datasets: "ImageNet, CIFAR-10, MS COCO.",
      results: "Won ILSVRC 2015 with a 152-layer network at 3.57% top-5 error and substantially improved COCO detection, while being easier to optimize than plain deep nets.",
      limitations: "Skip connections do not remove all optimization difficulty; very deep variants can still overfit small datasets, and the theoretical reason for the benefit is debated.",
      critique: "A minimal architectural change that changed the shape of the loss landscape, enabling nearly all subsequent very deep models including transformers.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement basic and bottleneck residual blocks and train ResNet-18 on CIFAR-10.",
        "Compare plain and residual networks of equal depth on training error.",
        "Visualize gradient flow to show why identity shortcuts help."
      ],
      followUps: [
        "Densely Connected Convolutional Networks (Huang et al., 2016)",
        "Identity Mappings in Deep Residual Networks (He et al., 2016)"
      ],
      openQuestions: [
        "Does the success of skip connections come from gradient flow or from representation reuse?",
        "Can residual learning be justified by an optimization theorem for nonconvex networks?"
      ]
    }
  },
  {
    id: "unet2015",
    title: "U-Net: Convolutional Networks for Biomedical Image Segmentation",
    authors: "Olaf Ronneberger, Philipp Fischer, Thomas Brox",
    year: 2015,
    venue: "MICCAI",
    category: "seminal",
    domains: ["Computer Vision", "Medical Imaging", "Segmentation"],
    url: "https://arxiv.org/abs/1505.04597",
    readingOrder: 4,
    sequence: "CNN and vision",
    analysis: {
      problem: "Semantic segmentation needs both contextual understanding and precise localization, and biomedical datasets often have very few annotated images.",
      motivation: "The authors designed an architecture that works with limited data and yields accurate per-pixel segmentations.",
      previous: "Sliding-window CNNs gave patch-level predictions with redundant computation and poor context; fully convolutional networks existed but needed large training sets.",
      contribution: "Introduced a symmetric encoder-decoder with skip connections between corresponding contraction and expansion layers, trained with heavy data augmentation from very few images.",
      formulation: "A contracting path repeatedly applies convolutions and pooling to capture context; an expanding path upsamples and concatenates encoder feature maps before convolutions to recover localization.",
      methodology: "End-to-end pixel-wise softmax with cross-entropy, elastic deformations as augmentation, and a weighting scheme to separate touching objects.",
      architecture: "U-shaped network with a contracting left half and expanding right half joined by skip connections.",
      experiments: "Neurite segmentation in electron microscopy and cell segmentation in phase-contrast microscopy.",
      datasets: "ISBI 2012 and 2014 cell tracking and EM segmentation challenge datasets.",
      results: "Won the ISBI challenges with only a few dozen annotated images, and the architecture became a default for biomedical segmentation.",
      limitations: "Designed for 2D microscopy images; original training is slow and memory-heavy; skip concatenation can propagate noisy low-level features.",
      critique: "Its impact comes from an excellent locality-context tradeoff and data efficiency, not from a novel learning principle.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement a small U-Net and train on a binary segmentation subset with limited data.",
        "Ablate skip connections to measure localization accuracy.",
        "Apply elastic deformations and quantify the gain from augmentation."
      ],
      followUps: [
        "Fully Convolutional Networks for Semantic Segmentation (Long et al., 2014)",
        "Attention U-Net (Oktay et al., 2018)"
      ],
      openQuestions: [
        "How should 3D volume segmentation adapt the U-Net design?",
        "Can U-Net-style skip connections help in non-vision dense prediction tasks?"
      ]
    }
  },
  {
    id: "vit2020",
    title: "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale",
    authors: "Alexey Dosovitskiy, Lucas Beyer, Alexander Kolesnikov, Dirk Weissenborn, Xiaohua Zhai et al.",
    year: 2020,
    venue: "ICLR (2021)",
    category: "seminal",
    domains: ["Computer Vision", "Transformers", "Deep Learning"],
    url: "https://arxiv.org/abs/2010.11929",
    readingOrder: 5,
    sequence: "CNN and vision",
    analysis: {
      problem: "Convolutions build in strong image priors; it was unclear whether a generic attention architecture could learn vision from data alone.",
      motivation: "The authors wanted to test whether the transformer's success in language transfers to images when pretraining at sufficient scale.",
      previous: "CNNs dominated vision; earlier attention-augmented models still retained convolutional backbones and relied on them heavily.",
      contribution: "Showed that a pure transformer applied to sequences of image patches matches or beats strong CNNs when pretrained on large datasets, with lower compute.",
      formulation: "Split an image into non-overlapping patches, linearly project each to a token, add positional embeddings, prepend a class token, and apply a standard transformer encoder.",
      methodology: "Pretrain with supervised classification at varying data scales and fine-tune on downstream benchmarks; compare compute against ResNets.",
      architecture: "Transformer encoder with multi-head self-attention and MLP blocks, with learned 1D position embeddings.",
      experiments: "Pretraining on ImageNet and JFT-300M, transfer to ImageNet, CIFAR, and VTAB-style tasks.",
      datasets: "ImageNet, JFT-300M, CIFAR-10/100, VTAB.",
      results: "With sufficient pretraining data, ViT exceeded comparable ResNets at lower pretraining compute and became the foundation for later vision models.",
      limitations: "Requires very large pretraining datasets to outperform CNNs; lacks translation equivariance and locality priors, and attention cost grows quadratically with patch count.",
      critique: "Demonstrated that architectural priors can be traded for data and compute, reshaping vision architecture research.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement patch embedding and a small ViT and train on CIFAR-10 from scratch.",
        "Compare performance with limited versus large pretraining data.",
        "Visualize attention maps and class-token responses."
      ],
      followUps: [
        "Swin Transformer: Hierarchical Vision Transformer using Shifted Windows (Liu et al., 2021)",
        "Training data-efficient image transformers and distillation through attention (Touvron et al., 2020)"
      ],
      openQuestions: [
        "Which convolutional inductive biases are truly necessary for small datasets?",
        "How should positional information be encoded for high-resolution images?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Sequence models and attention
  // ---------------------------------------------------------------------------
  {
    id: "lstm1997",
    title: "Long Short-Term Memory",
    authors: "Sepp Hochreiter, Jurgen Schmidhuber",
    year: 1997,
    venue: "Neural Computation",
    category: "seminal",
    domains: ["Sequence Models", "Neural Networks", "NLP"],
    url: "",
    readingOrder: 1,
    sequence: "Sequence models and attention",
    analysis: {
      problem: "Vanilla recurrent networks cannot preserve information over long time lags because gradients vanish or explode through repeated multiplication.",
      motivation: "The authors wanted a recurrent cell with a protected memory path so that error signals could flow over many steps unchanged.",
      previous: "Standard RNNs and earlier attempts at constant error flow lacked gating mechanisms that could decide when to store, forget, and expose memory.",
      contribution: "Introduced the LSTM cell with a constant-error carousel and input, output, and forget gates that regulate memory updates and access.",
      formulation: "A cell state c_t follows c_t = f_t*c_{t-1} + i_t*g(c_t_input), with gates computed by sigmoid functions of input and hidden state; the derivative along the constant-error path is near one.",
      methodology: "Analysis of vanishing gradients plus gradient-based training on tasks requiring long-delayed credit assignment.",
      architecture: "Recurrent hidden units with additive cell state and multiplicative gates.",
      experiments: "Synthetic tasks with long time lags, a noisy sequence task, and early language/sequence prediction experiments.",
      datasets: "Synthetic benchmark sequences and small linguistic corpora.",
      results: "LSTM learned long-range dependencies that plain RNNs failed to capture, becoming the dominant architecture for sequence tasks for nearly two decades.",
      limitations: "Sequential computation prevents parallelization across time; many parameters; careful initialization and gradient clipping are often needed on hard tasks.",
      critique: "A solution to an optimization bottleneck, not a new learning paradigm, whose design principles survive in modern gated models and even in state-space models.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement an LSTM cell from scratch and verify gradient flow on a long-lag memory task.",
        "Compare LSTM, GRU, and vanilla RNN on a synthetic sequence with long dependencies.",
        "Ablate the forget gate and measure the effect on long-range retention."
      ],
      followUps: [
        "Sequence to Sequence Learning with Neural Networks (Sutskever et al., 2014)",
        "Neural Machine Translation by Jointly Learning to Align and Translate (Bahdanau et al., 2014)"
      ],
      openQuestions: [
        "Are gates necessary when attention can provide direct paths to past states?",
        "How does LSTM memory compare to modern selective state spaces?"
      ]
    }
  },
  {
    id: "seq2seq2014",
    title: "Sequence to Sequence Learning with Neural Networks",
    authors: "Ilya Sutskever, Oriol Vinyals, Quoc V. Le",
    year: 2014,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["NLP", "Sequence Models", "Machine Translation"],
    url: "https://arxiv.org/abs/1409.3215",
    readingOrder: 2,
    sequence: "Sequence models and attention",
    analysis: {
      problem: "Neural networks required fixed-dimensional inputs and outputs, which made variable-length translation and other sequence tasks awkward.",
      motivation: "The authors wanted a general end-to-end framework that maps one variable-length sequence to another without hand-engineered alignment or phrasing rules.",
      previous: "Phrase-based statistical translation dominated; earlier encoder-decoder attempts existed but underperformed on large translation tasks.",
      contribution: "Introduced the encoder-decoder LSTM architecture with deep stacked LSTMs, reversed source sequences, and beam search, achieving state-of-the-art translation.",
      formulation: "Encode the input sequence into a final hidden state and decode the target autoregressively, maximizing the product of conditional token probabilities; reversing the source introduces short-term dependencies that ease optimization.",
      methodology: "Train a single large LSTM encoder-decoder on parallel text with softmax cross-entropy, then decode with beam search.",
      architecture: "Four-layer LSTM encoder and decoder with 1000 hidden units per direction/layer.",
      experiments: "WMT 2014 English-to-French translation with comparisons to phrase-based systems.",
      datasets: "WMT 2014 English-French parallel corpus.",
      results: "Achieved state-of-the-art BLEU at the time, outperforming a strong phrase-based baseline and showing that end-to-end neural translation could scale.",
      limitations: "The single fixed-size vector bottleneck hurts long sentences; reversing the source is a trick rather than a principled solution; decoding is sequential.",
      critique: "Its bottleneck directly motivated attention, so its limitations are as historically important as its results.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement a minimal encoder-decoder on a small parallel corpus and evaluate with BLEU.",
        "Reverse the source sequence and measure the effect on convergence.",
        "Compare greedy decoding with beam search for several beam widths."
      ],
      followUps: [
        "Neural Machine Translation by Jointly Learning to Align and Translate (Bahdanau et al., 2014)",
        "Attention Is All You Need (Vaswani et al., 2017)"
      ],
      openQuestions: [
        "How much information can a fixed-size bottleneck preserve?",
        "When is beam search better or worse than sampling for sequence generation?"
      ]
    }
  },
  {
    id: "bahdanau2014",
    title: "Neural Machine Translation by Jointly Learning to Align and Translate",
    authors: "Dzmitry Bahdanau, Kyunghyun Cho, Yoshua Bengio",
    year: 2014,
    venue: "ICLR (2015)",
    category: "seminal",
    domains: ["NLP", "Sequence Models", "Attention"],
    url: "https://arxiv.org/abs/1409.0473",
    readingOrder: 3,
    sequence: "Sequence models and attention",
    analysis: {
      problem: "Encoder-decoder translation compresses the entire source sentence into one vector, so performance degrades on long sentences.",
      motivation: "The authors wanted the decoder to consult relevant parts of the source directly, jointly learning alignment and translation without explicit alignment labels.",
      previous: "Seq2seq used a single fixed representation; statistical translation used separate alignment models trained independently of translation.",
      contribution: "Introduced soft attention over all encoder hidden states, letting the decoder compute a context vector as a learned weighted sum at each output step.",
      formulation: "Alignment scores a_ij = f(s_{i-1}, h_j) are softmax-normalized over source positions; context c_i = sum_j a_ij*h_j and the decoder state depends on c_i.",
      methodology: "Bidirectional RNN encoder plus attention-based decoder trained end to end by backpropagation; attention weights inspected as an implicit alignment.",
      architecture: "Bidirectional GRU-style encoder, attention layer, and recurrent decoder.",
      experiments: "English-to-French translation compared against the fixed-vector seq2seq baseline, with analysis by sentence length.",
      datasets: "WMT 2014 English-French parallel corpus.",
      results: "Improved translation quality, especially on long sentences, and produced plausible soft alignments without supervision.",
      limitations: "Attention still requires sequential RNN computation, and soft attention over all positions is costly for very long sequences.",
      critique: "The paper that made attention a central mechanism; the Transformer later removed the recurrent backbone but kept this core idea.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement additive attention over encoder states in a small seq2seq model.",
        "Visualize the attention matrix for sample translations and compare with word alignment intuition.",
        "Measure BLEU as a function of source sentence length with and without attention."
      ],
      followUps: [
        "Effective Approaches to Attention-based Neural Machine Translation (Luong et al., 2015)",
        "Attention Is All You Need (Vaswani et al., 2017)"
      ],
      openQuestions: [
        "Do learned attention weights reliably explain model decisions?",
        "How should attention scale to very long sequences without quadratic cost?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Transformer and LLM pretraining
  // ---------------------------------------------------------------------------
  {
    id: "transformer2017",
    title: "Attention Is All You Need",
    authors: "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones et al.",
    year: 2017,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Transformers", "NLP", "Architecture"],
    url: "https://arxiv.org/abs/1706.03762",
    readingOrder: 1,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "Sequence transduction relied on recurrent or convolutional layers, which serialize computation and make long-range dependencies hard to parallelize.",
      motivation: "The authors wanted a model based entirely on attention so that all positions can be processed in parallel and dependencies can be connected in a constant number of steps.",
      previous: "Bahdanau and Luong attention improved RNN encoder-decoders but kept recurrent computation; convolutional seq2seq models needed many layers for global receptive fields.",
      contribution: "Introduced the Transformer: stacked multi-head self-attention, position-wise feedforward layers, residual connections, layer normalization, and positional encoding, with no recurrence or convolution.",
      formulation: "Attention(Q,K,V) = softmax(QK^T / sqrt(d_k))V; multiple heads attend in parallel subspaces, and encoder-decoder attention connects the two stacks.",
      methodology: "Define the architecture, train with Adam and a warmup learning-rate schedule, apply dropout and label smoothing, and evaluate on translation.",
      architecture: "Six-layer encoder and decoder stacks, 8 attention heads, 512 model dimension, 2048 feedforward dimension, sinusoidal positional encodings.",
      experiments: "WMT 2014 English-German and English-French translation plus English constituency parsing.",
      datasets: "WMT 2014 translation corpora, Penn Treebank for parsing.",
      results: "28.4 BLEU on English-German with a fraction of prior training cost, plus strong parsing results, establishing the dominant architecture for modern NLP.",
      limitations: "Self-attention is quadratic in sequence length; positional encodings and lack of recurrence can limit extrapolation to longer sequences.",
      critique: "Its real novelty is the removal of sequence-order bottlenecks, enabling the scale that produced large language models; many details were borrowed and refined from prior attention work.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement scaled dot-product and multi-head attention from scratch and compare with a framework implementation.",
        "Train a tiny Transformer on a synthetic sequence task and verify permutation handling via positional encodings.",
        "Profile attention memory as sequence length grows and implement a simple causal mask."
      ],
      followUps: [
        "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding (Devlin et al., 2018)",
        "Language Models are Few-Shot Learners (Brown et al., 2020)"
      ],
      openQuestions: [
        "What role do individual attention heads actually play?",
        "How can full attention be approximated for very long contexts?"
      ]
    }
  },
  {
    id: "bert2018",
    title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
    authors: "Jacob Devlin, Ming-Wei Chang, Kenton Lee, Kristina Toutanova",
    year: 2018,
    venue: "arXiv (NAACL 2019)",
    category: "seminal",
    domains: ["NLP", "Pretraining", "Transformers"],
    url: "https://arxiv.org/abs/1810.04805",
    readingOrder: 2,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "Language representation models were either unidirectional or shallowly concatenated, limiting how context could inform word meaning.",
      motivation: "The authors wanted deep bidirectional pretraining that could be fine-tuned with minimal architecture changes on many language-understanding tasks.",
      previous: "GPT used left-to-right language modeling; ELMo used shallow bidirectional LSTMs; earlier masked language modeling existed only in limited settings.",
      contribution: "Introduced masked language modeling pretraining over a bidirectional Transformer encoder plus a next-sentence-prediction objective, followed by task-specific fine-tuning.",
      formulation: "Randomly mask a fraction of input tokens and predict them from bidirectional context; jointly predict whether sentence B follows sentence A; fine-tune all parameters on downstream tasks.",
      methodology: "Pretrain on BooksCorpus and English Wikipedia with a large encoder, then add a small task-specific output layer and fine-tune end to end.",
      architecture: "Transformer encoder stacks (110M-parameter base and 340M-parameter large) with [CLS] and [SEP] special tokens.",
      experiments: "GLUE, SQuAD question answering, and SWAG sentence inference.",
      datasets: "BooksCorpus, English Wikipedia, GLUE, SQuAD 1.1/2.0, SWAG.",
      results: "New state of the art on eleven NLP tasks, showing that pretraining plus fine-tuning could replace much task-specific architecture engineering.",
      limitations: "Mask tokens during pretraining never appear during fine-tuning; NSP was later shown unnecessary; encoder-only models are unsuitable for free-form generation.",
      critique: "A decisive demonstration of transfer learning in NLP whose pretraining objectives were later simplified and improved by RoBERTa, T5, and others.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement masked language modeling on a small corpus and fine-tune for sentence classification.",
        "Compare bidirectional masked prediction with left-to-right prediction on a fill-in-the-blank task.",
        "Ablate the next-sentence-prediction objective and measure downstream accuracy."
      ],
      followUps: [
        "RoBERTa: A Robustly Optimized BERT Pretraining Approach (Liu et al., 2019)",
        "T5: Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer (Raffel et al., 2019)"
      ],
      openQuestions: [
        "Does bidirectional pretraining learn fundamentally different features from autoregressive pretraining?",
        "How much of BERT's success is due to objective versus data scale?"
      ]
    }
  },
  {
    id: "gpt2",
    title: "Language Models are Unsupervised Multitask Learners",
    authors: "Alec Radford, Jeffrey Wu, Rewon Child, David Luan, Dario Amodei, Ilya Sutskever",
    year: 2019,
    venue: "OpenAI technical report",
    category: "seminal",
    domains: ["NLP", "Language Models", "Pretraining"],
    url: "",
    readingOrder: 3,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "NLP systems still needed task-specific supervision and architectures even after pretraining, and broad web text contained natural demonstrations of many tasks.",
      motivation: "The authors wanted to test whether a single large autoregressive language model trained on diverse text could perform tasks zero-shot from natural-language prompts.",
      previous: "GPT-1 showed supervised fine-tuning after generative pretraining; ELMo and BERT required downstream adaptation and task architectures.",
      contribution: "Trained a 1.5B-parameter GPT-2 on WebText and showed zero-shot transfer to question answering, summarization, translation, and other tasks without task-specific training.",
      formulation: "Autoregressive next-token maximum likelihood over byte-pair-encoded text, with a decoder-only Transformer and task specification delivered purely through the input context.",
      methodology: "Scale model size and data from GPT-1, use WebText scraped from high-quality outbound Reddit links, and evaluate zero-shot task performance.",
      architecture: "Decoder-only Transformer with layer normalization moved inside residual blocks and modified initialization.",
      experiments: "Zero-shot evaluations on language modeling, reading comprehension, summarization, translation, and trivia-style tasks.",
      datasets: "WebText (approx. 8 million documents), standard evaluation sets for the tested tasks.",
      results: "Strong zero-shot language modeling and promising but uneven task transfer, with recognizably coherent long-form text generation.",
      limitations: "Zero-shot performance was far below supervised systems; the model was sensitive to prompt wording and could produce repetitive or factually wrong text.",
      critique: "Its staged release controversy aside, it established the research program that scaling autoregressive models plus prompting could subsume many NLP tasks.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Train a small GPT-style decoder on a compact text corpus and sample continuations.",
        "Design several zero-shot prompts and compare outputs across phrasings.",
        "Implement top-k, nucleus, and temperature sampling and compare generation quality."
      ],
      followUps: [
        "Language Models are Few-Shot Learners (Brown et al., 2020)",
        "Scaling Laws for Neural Language Models (Kaplan et al., 2020)"
      ],
      openQuestions: [
        "Which tasks genuinely transfer zero-shot versus being memorized from web data?",
        "How should we evaluate open-ended generation fairly?"
      ]
    }
  },
  {
    id: "gpt3",
    title: "Language Models are Few-Shot Learners",
    authors: "Tom B. Brown, Benjamin Mann, Nick Ryder, Melanie Subbiah, Jared Kaplan et al.",
    year: 2020,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["NLP", "Language Models", "In-Context Learning"],
    url: "https://arxiv.org/abs/2005.14165",
    readingOrder: 4,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "Fine-tuning large models per task is expensive and unlike human learning from a few examples in context.",
      motivation: "The authors wanted to see whether scaling autoregressive models unlocks in-context learning, where tasks are specified by examples in the prompt without gradient updates.",
      previous: "GPT-2 showed limited zero-shot transfer; BERT-style models needed fine-tuning; earlier meta-learning approaches did not operate at language-model scale.",
      contribution: "Trained a 175B-parameter model and systematically evaluated zero-, one-, and few-shot performance across many benchmarks, showing that in-context examples dramatically improve performance.",
      formulation: "Next-token prediction on a broad corpus; at inference, prepend k demonstration input-output pairs and the query, and generate an answer without updating weights.",
      methodology: "Train models from 125M to 175B parameters, evaluate in three prompt regimes, and analyze scaling of task performance with model size.",
      architecture: "Decoder-only Transformer with 96 layers, 96 attention heads, and 12,288 embedding dimension.",
      experiments: "Dozens of NLP benchmarks covering question answering, translation, cloze, reasoning, and synthetic tasks.",
      datasets: "A filtered Common Crawl mixture, WebText2, Books1/2, Wikipedia; benchmark suites such as SuperGLUE, TriviaQA, LAMBADA, and WMT.",
      results: "Few-shot GPT-3 matched or exceeded fine-tuned systems on several tasks, though it remained weak on reasoning and some reading-comprehension tasks.",
      limitations: "Massive compute cost, sensitivity to prompt formatting, inability to update from context permanently, and possible benchmark contamination from web data.",
      critique: "Changed the paradigm from fine-tuning to prompting, but also made contamination and reproducibility central concerns in LLM evaluation.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Build a few-shot prompt harness for a small open model and compare zero-, one-, and few-shot accuracy.",
        "Ablate demonstration ordering and wording to quantify prompt sensitivity.",
        "Implement log-probability scoring for multiple-choice evaluation of a language model."
      ],
      followUps: [
        "Scaling Laws for Neural Language Models (Kaplan et al., 2020)",
        "Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)"
      ],
      openQuestions: [
        "What mechanism implements in-context learning inside the model?",
        "How can contamination be detected in web-scale pretraining corpora?"
      ]
    }
  },
  {
    id: "t5",
    title: "Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer",
    authors: "Colin Raffel, Noam Shazeer, Adam Roberts, Katherine Lee, Sharan Narang et al.",
    year: 2019,
    venue: "JMLR (2020)",
    category: "seminal",
    domains: ["NLP", "Transfer Learning", "Transformers"],
    url: "https://arxiv.org/abs/1910.10683",
    readingOrder: 5,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "Transfer learning in NLP used many task-specific architectures and objectives, making it unclear which design choices actually mattered.",
      motivation: "The authors wanted a single unified framework that casts every language task as text-to-text, enabling controlled comparison of architectures, objectives, and data.",
      previous: "BERT used encoder-only masked modeling, GPT used decoder-only LM, and many tasks needed bespoke prediction heads.",
      contribution: "Introduced the T5 text-to-text framework and the C4 corpus, and presented a systematic ablation of model architecture, pretraining objective, and scale.",
      formulation: "Every task is framed as: input text -> output text; train an encoder-decoder Transformer with a denoising sequence-to-sequence objective on corrupted text spans.",
      methodology: "Large-scale controlled experiments varying objective, architecture, corpus, model size, and fine-tuning strategy, with consistent evaluation across benchmarks.",
      architecture: "Encoder-decoder Transformer with relative position embeddings and ReLU/GEGLU feedforward blocks at several scales up to 11B parameters.",
      experiments: "GLUE, SuperGLUE, CNN/DailyMail summarization, SQuAD, and WMT translation.",
      datasets: "C4 (Colossal Clean Crawled Corpus) derived from Common Crawl, plus the downstream benchmarks.",
      results: "Strong results across tasks and a widely reused clean corpus; the ablations clarified that span-denoising pretraining and scale are key ingredients.",
      limitations: "Encoder-decoder models are less natural for free-form continuation than decoder-only LMs; the systematic study is expensive to reproduce fully.",
      critique: "Valuable less for a single model than for its rigorous experimental design and the C4 dataset, which became a standard research resource.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement span-corruption denoising on a small corpus and fine-tune for summarization.",
        "Frame a classification task as text generation and compare with a classification head.",
        "Replicate a small-scale version of one T5 ablation such as objective choice."
      ],
      followUps: [
        "BERT: Pre-training of Deep Bidirectional Transformers (Devlin et al., 2018)",
        "Scaling Laws for Neural Language Models (Kaplan et al., 2020)"
      ],
      openQuestions: [
        "Is encoder-decoder pretraining intrinsically better for generation tasks?",
        "How does corpus cleaning change the capabilities and biases of a model?"
      ]
    }
  },
  {
    id: "roberta2019",
    title: "RoBERTa: A Robustly Optimized BERT Pretraining Approach",
    authors: "Yinhan Liu, Myle Ott, Naman Goyal, Jingfei Du, Mandar Joshi et al.",
    year: 2019,
    venue: "arXiv",
    category: "seminal",
    domains: ["NLP", "Pretraining", "Transformers"],
    url: "https://arxiv.org/abs/1907.11692",
    readingOrder: 6,
    sequence: "Transformer and LLM pretraining",
    analysis: {
      problem: "BERT's reported results reflected a specific pretraining recipe, and it was unclear how much came from the architecture versus training choices.",
      motivation: "The authors wanted to carefully replicate BERT and tune its pretraining procedure to determine which design decisions actually mattered.",
      previous: "BERT introduced MLM and NSP with a particular schedule and statically masked inputs; later models borrowed its architecture without systematic ablation.",
      contribution: "Showed that longer training with larger batches, dynamic masking, more data, removal of NSP, and longer sequences substantially improve BERT, yielding RoBERTa.",
      formulation: "Masked language modeling with dynamically sampled masks per epoch, trained with larger batch sizes and no next-sentence-prediction loss.",
      methodology: "Replicated BERT training and then ran controlled ablations over mask strategy, batch size, data size, NSP, and sequence length.",
      architecture: "Same Transformer encoder as BERT, with modified training procedure rather than new layers.",
      experiments: "GLUE, SQuAD, and RACE benchmarks under the different pretraining regimes.",
      datasets: "BooksCorpus, English Wikipedia, and additional CC-News, OpenWebText, and Stories corpora.",
      results: "Matched or surpassed BERT-large on all evaluated tasks, demonstrating that the original BERT was significantly undertrained.",
      limitations: "No architectural novelty; very expensive to reproduce; relies on even larger data and compute, raising the barrier to entry.",
      critique: "An important negative-result-adjacent paper showing that careful optimization and data scale can beat architectural tinkering.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement dynamic masking and compare with static masking on a small masked-LM task.",
        "Train BERT-small equivalents with and without NSP and compare GLUE-style accuracy.",
        "Measure how batch size affects convergence for a fixed token budget."
      ],
      followUps: [
        "BERT: Pre-training of Deep Bidirectional Transformers (Devlin et al., 2018)",
        "ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators (Clark et al., 2020)"
      ],
      openQuestions: [
        "How much performance is left on the table by current pretraining schedules?",
        "Which of the training changes generalize to decoder-only models?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Post-training and alignment
  // ---------------------------------------------------------------------------
  {
    id: "rlhf2017",
    title: "Deep Reinforcement Learning from Human Preferences",
    authors: "Paul F. Christiano, Jan Leike, Tom B. Brown, Marten Malinowski, Samuel McClain et al.",
    year: 2017,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Alignment", "Reinforcement Learning", "Human Feedback"],
    url: "https://arxiv.org/abs/1706.03741",
    readingOrder: 1,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "Many RL tasks have goals that are hard to specify as a reward function, while human scoring of every trajectory is too expensive.",
      motivation: "The authors wanted agents to learn complex behaviors from a modest number of human comparisons rather than hand-designed rewards.",
      previous: "Inverse reinforcement learning inferred rewards from demonstrations; preference-based RL existed in simpler settings but had not been scaled to deep RL on visual tasks.",
      contribution: "Showed that training a reward model from human pairwise preferences over short trajectory segments and then running deep RL on that learned reward can match hand-coded rewards with very few queries.",
      formulation: "A reward predictor r_hat is fit with the Bradley-Terry probability that segment a is preferred to b equals sigma(sum r_hat(a) - sum r_hat(b)); the agent optimizes r_hat with an RL algorithm.",
      methodology: "Alternately collect human comparisons of sampled trajectory pairs, update the reward model, and train the policy with an off-policy or on-policy RL method.",
      architecture: "Convolutional vision encoder plus policy/value network for Atari; reward model shares the visual encoder.",
      experiments: "Seven Atari games and simulated robotic locomotion/manipulation tasks in MuJoCo.",
      datasets: "Atari 2600 games, MuJoCo continuous-control environments, human comparison data collected during training.",
      results: "Achieved comparable or better performance than hand-engineered rewards using roughly a thousand human queries in many tasks, including behaviors like backflips not present in the original reward.",
      limitations: "Reward model can be exploited by the policy, comparisons are noisy and inconsistent, and performance depends on query selection and segment length.",
      critique: "The foundational RLHF paper; its successes and failure modes directly shape modern language-model alignment research.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement a Bradley-Terry reward model over trajectory segments on a simple gridworld.",
        "Collect synthetic preference labels from a known reward and train an agent with the learned reward.",
        "Measure how query count affects policy performance and reward-model accuracy."
      ],
      followUps: [
        "Fine-Tuning Language Models from Human Preferences (Ziegler et al., 2019)",
        "Scaling Laws for Reward Model Overoptimization (Gao et al., 2022)"
      ],
      openQuestions: [
        "How should reward models be evaluated independently of the policies they train?",
        "Which query-selection strategies most reduce human labeling cost?"
      ]
    }
  },
  {
    id: "instructgpt2022",
    title: "Training Language Models to Follow Instructions with Human Feedback",
    authors: "Long Ouyang, Jeffrey Wu, Xu Jiang, Diogo Almeida, Carroll Wainwright et al.",
    year: 2022,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Alignment", "NLP", "RLHF"],
    url: "https://arxiv.org/abs/2203.02155",
    readingOrder: 2,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "A pretrained language model optimized for next-token likelihood does not reliably follow user instructions or reflect human preferences about helpfulness and safety.",
      motivation: "The authors wanted a systematic recipe to align a large model with user intent using human feedback rather than ad hoc prompt engineering.",
      previous: "GPT-3 could perform tasks via prompting but was unpredictable; earlier RLHF work was in RL environments or smaller language models.",
      contribution: "Defined the three-stage RLHF pipeline: supervised fine-tuning on human demonstrations, training a reward model from human rankings, and optimizing the policy with PPO against that reward with a KL penalty to the SFT model.",
      formulation: "Objective: maximize E[r_phi(x,y)] - beta*KL(pi_theta(y|x) || pi_sft(y|x)) using PPO, where r_phi is trained on rank-ordered model outputs.",
      methodology: "Collect demonstration and comparison data from contractors, train a reward model, fine-tune with PPO, and evaluate with human preference studies and benchmarks.",
      architecture: "GPT-3 family decoder-only Transformers fine-tuned from 1.3B to 175B parameters.",
      experiments: "Human evaluations of helpfulness, honesty, harmlessness; truthfulness and toxicity benchmarks; ablation of each training stage.",
      datasets: "Human-written prompts and demonstrations, a comparison dataset of model outputs, and public evaluation benchmarks.",
      results: "Human raters preferred 1.3B InstructGPT outputs to 175B GPT-3 outputs despite the size gap, with improvements in truthfulness and reductions in toxicity.",
      limitations: "Depends heavily on the preferences and instructions of a limited annotator pool; can reduce capability on some tasks ('alignment tax'); reward model remains exploitable.",
      critique: "The paper that standardized RLHF for LLMs, but it also made clear that alignment is constrained by who provides feedback and how disagreements are resolved.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Implement a small SFT then reward-model training loop on a synthetic preference dataset.",
        "Run PPO with a KL penalty against the SFT policy and track reward versus KL.",
        "Ablate the KL coefficient and measure output quality and divergence."
      ],
      followUps: [
        "Direct Preference Optimization: Your Language Model is Secretly a Reward Model (Rafailov et al., 2023)",
        "Constitutional AI: Harmlessness from AI Feedback (Bai et al., 2022)"
      ],
      openQuestions: [
        "Whose preferences should a reward model represent?",
        "How can alignment preserve capabilities on tasks raters do not value?"
      ]
    }
  },
  {
    id: "dpo2023",
    title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    authors: "Rafael Rafailov, Archit Sharma, Eric Mitchell, Christopher D. Manning, Stefano Ermon, Chelsea Finn",
    year: 2023,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Alignment", "NLP", "Optimization"],
    url: "https://arxiv.org/abs/2305.18290",
    readingOrder: 3,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "RLHF for language models requires training a separate reward model and running an unstable online RL loop with repeated sampling.",
      motivation: "The authors wanted to optimize the same preference-based objective directly with a simple supervised loss.",
      previous: "InstructGPT-style RLHF used reward models plus PPO; earlier preference-learning methods optimized policies through RL rather than exploiting a closed-form reparameterization.",
      contribution: "Derived a change of variables showing the optimal policy under a KL-constrained reward objective can be expressed in terms of the policy itself, yielding a binary classification loss on preference pairs called DPO.",
      formulation: "Loss = -log sigma(beta*(log pi(y_w|x)/pi_ref(y_w|x) - log pi(y_l|x)/pi_ref(y_l|x))), using preferred and dispreferred responses without an explicit reward model.",
      methodology: "Derive the implicit reward from the optimal-policy equation, prove equivalence to the RLHF objective, and validate on preference datasets.",
      architecture: "Standard decoder-only policy plus a frozen reference model; no value network or reward model.",
      experiments: "Sentiment generation, summarization, and dialogue tasks with human or synthetic preference data.",
      datasets: "IMDb sentiment completions, Reddit/TL;DR summarization preferences, Anthropic HH dialogue data.",
      results: "Matched or exceeded PPO-based RLHF on several tasks while being substantially simpler and more stable to train.",
      limitations: "Offline preference data can be distribution-shifted from the learned policy; sensitive to beta and reference model; may overfit fixed pairs.",
      critique: "Elegant theoretical simplification of RLHF that lowered the engineering barrier to preference alignment, though it inherits offline RL limitations.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement the DPO loss and compare gradients with a two-stage reward-model plus PPO setup on a small dataset.",
        "Ablate beta and reference-model choice on a preference benchmark.",
        "Curate a small synthetic preference dataset and fine-tune a small language model with DPO."
      ],
      followUps: [
        "Training language models to follow instructions with human feedback (Ouyang et al., 2022)",
        "Identity-Preference Optimization (IPO) and other offline preference objectives"
      ],
      openQuestions: [
        "Does DPO's implicit reward generalize as well as an explicit reward model under distribution shift?",
        "How should online preference data be incorporated into DPO?"
      ]
    }
  },
  {
    id: "constitutional2022",
    title: "Constitutional AI: Harmlessness from AI Feedback",
    authors: "Yuntao Bai, Saurav Kadavath, Sandipan Kundu, Ammar Askell, Jackson Kernion et al.",
    year: 2022,
    venue: "arXiv",
    category: "seminal",
    domains: ["Alignment", "RLHF", "Safety"],
    url: "https://arxiv.org/abs/2212.08073",
    readingOrder: 4,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "Scaling harmlessness training requires large amounts of human feedback about what makes responses safe, which is expensive and inconsistent.",
      motivation: "The authors wanted a scalable alignment process where an AI system critiques and revises its own outputs under an explicit written set of principles.",
      previous: "RLHF relied on human preference labels; rule-based filters were brittle and could not handle nuanced harmlessness judgments.",
      contribution: "Introduced a two-phase method: supervised self-critique and revision guided by a 'constitution' of written principles, followed by reinforcement learning from AI-generated preferences (RLAIF).",
      formulation: "The model samples critiques and revised answers according to principle prompts; an AI evaluator ranks responses, and those AI preferences train a reward model used for RL.",
      methodology: "Define a constitution of natural-language rules, generate critique-revision supervised data, train a preference model from AI labels, then apply RL with that model.",
      architecture: "Decoder-only assistant model plus a separate AI feedback model evaluating against constitutional principles.",
      experiments: "Red-team-style harmlessness evaluations, helpfulness/harmlessness comparisons with human-feedback baselines.",
      datasets: "Anthropic's internal harmlessness and helpfulness evaluation prompts and generated responses.",
      results: "Produced assistants that were less harmful while remaining helpful, reducing reliance on human labels for harmlessness.",
      limitations: "The constitution encodes contested value choices; AI critics can share blind spots with the generator; self-critique may be shallow or deceptive.",
      critique: "A concrete proposal for scalable oversight via principles, but it relocates rather than solves the question of whose values the constitution represents.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Draft a small constitution and generate critique-revision pairs for harmful prompts.",
        "Train a preference classifier from AI-generated rankings and compare with human rankings on a small set.",
        "Evaluate robustness to prompts that explicitly conflict with a constitutional rule."
      ],
      followUps: [
        "Training language models to follow instructions with human feedback (Ouyang et al., 2022)",
        "Direct Preference Optimization: Your Language Model is Secretly a Reward Model (Rafailov et al., 2023)"
      ],
      openQuestions: [
        "Who should author and revise the constitution?",
        "Can AI self-critique catch failures that the generator itself cannot recognize?"
      ]
    }
  },
  {
    id: "cot2022",
    title: "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
    authors: "Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Brian Ichter et al.",
    year: 2022,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["NLP", "Reasoning", "Prompting"],
    url: "https://arxiv.org/abs/2201.11903",
    readingOrder: 5,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "Large language models performed poorly on arithmetic, commonsense, and symbolic reasoning when asked for an answer directly.",
      motivation: "The authors wanted to elicit intermediate reasoning steps from a model without fine-tuning, since such steps could decompose hard problems.",
      previous: "Standard few-shot prompting showed only input-output pairs; earlier work on scratchpads required fine-tuning or special training procedures.",
      contribution: "Showed that including a few worked examples with intermediate reasoning steps in the prompt dramatically improves reasoning performance, with gains emerging at large model scale.",
      formulation: "Replace each few-shot demonstration (question -> answer) with (question -> reasoning chain -> answer) and let the model generate a chain before its final answer.",
      methodology: "Compare standard and chain-of-thought prompting across model sizes and task types, using manually written rationales.",
      architecture: "Decoder-only language models ranging from small to very large scale.",
      experiments: "Arithmetic (GSM8K-style), commonsense reasoning (CommonsenseQA), and symbolic reasoning tasks.",
      datasets: "GSM8K, SVAMP, AQuA, CommonsenseQA, StrategyQA, last-letter concatenation tasks.",
      results: "Large gains for sufficiently large models (e.g. dramatic improvements on arithmetic and symbolic tasks), with little or no benefit for small models.",
      limitations: "Generated rationales can be unfaithful or contain errors; gains depend on model scale and rationale quality; extra tokens increase cost.",
      critique: "A simple prompting intervention that changed how reasoning is studied in LLMs, but chain-of-thought is not necessarily a faithful explanation of the model's computation.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Build standard and chain-of-thought few-shot prompts for GSM8K-style problems and compare accuracy.",
        "Evaluate across model sizes to reproduce the emergence pattern.",
        "Test whether deliberately wrong rationales still improve final answers."
      ],
      followUps: [
        "Self-Consistency Improves Chain of Thought Reasoning in Language Models (Wang et al., 2022)",
        "Tree of Thoughts: Deliberate Problem Solving with Large Language Models (Yao et al., 2023)"
      ],
      openQuestions: [
        "Are chain-of-thought rationales faithful to the internal computation?",
        "Can small models be taught to reason with chains without distillation from larger models?"
      ]
    }
  },
  {
    id: "selfconsistency2022",
    title: "Self-Consistency Improves Chain of Thought Reasoning in Language Models",
    authors: "Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed Chi et al.",
    year: 2022,
    venue: "ICLR (2023)",
    category: "seminal",
    domains: ["NLP", "Reasoning", "Decoding"],
    url: "https://arxiv.org/abs/2203.11171",
    readingOrder: 6,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "A single greedy chain-of-thought path can reach a wrong answer even when other valid reasoning paths exist, and likelihood does not reliably identify the correct path.",
      motivation: "The authors wanted a decoding strategy that exploits diversity among sampled reasoning paths instead of trusting one chain.",
      previous: "Greedy decoding and simple chain-of-thought prompting used one deterministic path; majority voting over answers was not combined with diverse sampled rationales.",
      contribution: "Introduced self-consistency: sample multiple diverse reasoning chains at temperature, then take the majority answer across the sampled paths.",
      formulation: "For each input sample k chains y_1..y_k from the model, extract final answers a_1..a_k, and return argmax_a count(a_i = a).",
      methodology: "Replace greedy decoding with temperature sampling and marginalize over reasoning paths by voting; compare sample counts and temperatures.",
      architecture: "Any decoder-only language model with chain-of-thought prompting; no architectural change.",
      experiments: "Arithmetic and commonsense reasoning benchmarks.",
      datasets: "GSM8K, SVAMP, AQuA, CommonsenseQA, OpenBookQA, ARC.",
      results: "Substantial accuracy gains over greedy chain-of-thought, sometimes matching much larger models, with gains growing with the number of samples.",
      limitations: "Multiply inference cost by the number of samples; majority voting fails when most sampled paths share the same error; needs answer extraction.",
      critique: "A simple inference-time compute scaling trick that anticipates later test-time compute scaling approaches.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement sampled chain-of-thought with majority voting and compare with greedy decoding.",
        "Sweep sample count and temperature to measure accuracy versus cost.",
        "Analyze cases where all sampled chains agree but are wrong."
      ],
      followUps: [
        "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models (Wei et al., 2022)",
        "Tree of Thoughts: Deliberate Problem Solving with Large Language Models (Yao et al., 2023)"
      ],
      openQuestions: [
        "How should sample budget be allocated across hard and easy problems?",
        "Can voting be replaced by a learned verifier that scores reasoning paths?"
      ]
    }
  },
  {
    id: "react2022",
    title: "ReAct: Synergizing Reasoning and Acting in Language Models",
    authors: "Shunyu Yao, Jeffrey Zhao, Dianyu Yu, Nan Du, Izhak Shafran et al.",
    year: 2022,
    venue: "ICLR (2023)",
    category: "seminal",
    domains: ["NLP", "Agents", "Tool Use"],
    url: "https://arxiv.org/abs/2210.03629",
    readingOrder: 7,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "Language models that only reason internally cannot interact with external environments, while agents that only act lack explicit deliberation.",
      motivation: "The authors wanted a prompting scheme that interleaves reasoning traces and actions so that each can inform the other.",
      previous: "Chain-of-thought reasoning improved answer quality but had no environment interaction; earlier language-agent work used actions without explicit reasoning traces.",
      contribution: "Introduced ReAct prompting, where the model alternates Thought, Action, and Observation steps and can call tools such as search or a calculator before answering.",
      formulation: "At each step generate a reasoning thought and an action from a allowed action space, receive an observation, and repeat until a final answer is emitted.",
      methodology: "Few-shot prompt a language model with hand-written reasoning/action trajectories and compare reasoning-only, act-only, and combined settings.",
      architecture: "Decoder-only language model with an external tool/environment loop; no weight updates.",
      experiments: "Knowledge-intensive QA, fact verification, and interactive decision-making tasks.",
      datasets: "HotpotQA, FEVER, ALFWorld, WebShop.",
      results: "Reasoning-plus-acting outperformed reasoning-only and acting-only baselines, with interpretable traces and better performance on interactive tasks.",
      limitations: "Hand-written trajectories are needed; long loops can drift or repeat; tool errors propagate into reasoning; high inference cost.",
      critique: "A practical blueprint for tool-using agents whose success shows the value of external memory and actions, though trace faithfulness remains contested.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement a ReAct loop with a simple search tool for multi-hop QA.",
        "Compare reasoning-only and ReAct accuracy on a small HotpotQA subset.",
        "Log and inspect traces to find failure cases where actions contradict thoughts."
      ],
      followUps: [
        "Toolformer: Language Models Can Teach Themselves to Use Tools (Schick et al., 2023)",
        "Tree of Thoughts: Deliberate Problem Solving with Large Language Models (Yao et al., 2023)"
      ],
      openQuestions: [
        "Can models learn to use tools from interaction rather than hand-written prompts?",
        "How should agent traces be evaluated for faithfulness and safety?"
      ]
    }
  },
  {
    id: "rag2020",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    authors: "Patrick Lewis, Ethan Perez, Aleksandra Piktus, Fabio Petroni, Vladimir Karpukhin et al.",
    year: 2020,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["NLP", "Information Retrieval", "Language Models"],
    url: "https://arxiv.org/abs/2005.11401",
    readingOrder: 8,
    sequence: "Post-training and alignment",
    analysis: {
      problem: "Parametric language models store knowledge implicitly in weights, which makes facts hard to update, verify, or attribute to sources.",
      motivation: "The authors wanted to combine a pretrained generator with an external, nonparametric memory that can be swapped or updated without retraining.",
      previous: "Open-domain QA used separate retriever and reader stages; generative models relied purely on memorized parameters.",
      contribution: "Introduced RAG, which retrieves relevant documents with a dense vector index and conditions a seq2seq generator on them, with retriever and generator trained jointly.",
      formulation: "p(y|x) = sum over retrieved documents z of p_retriever(z|x) * p_generator(y|x,z); a DPR-style dense retriever uses a Wikipedia index.",
      methodology: "Jointly fine-tune the retriever and BART-style generator with marginal likelihood over retrieved documents, using top-k retrieval per query.",
      architecture: "DPR dense encoder plus a FAISS vector index feeding a BART encoder-decoder generator.",
      experiments: "Open-domain QA, fact verification, and question generation.",
      datasets: "Natural Questions, TriviaQA, HotpotQA, FEVER, MS MARCO-style Wikipedia passages.",
      results: "Outperformed parametric-only baselines on knowledge-intensive generation and produced more specific, diverse, and factual outputs with retrievable evidence.",
      limitations: "Quality depends on retriever recall and index freshness; marginalizing over documents is expensive; the generator can still ignore or misread retrieved text.",
      critique: "The canonical retrieval-augmented architecture, now ubiquitous in LLM systems, but it exposes how hard it is to verify whether generation actually follows the evidence.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Build a small dense retrieval index and condition a seq2seq model on retrieved passages.",
        "Compare closed-book and retrieval-augmented generation accuracy on a QA subset.",
        "Measure how accuracy changes with the number of retrieved passages."
      ],
      followUps: [
        "FiD: Leveraging Passage Retrieval with Generative Models for Open Domain Question Answering (Izacard and Grave, 2020)",
        "DPR: Dense Passage Retrieval for Open-Domain Question Answering (Karpukhin et al., 2020)"
      ],
      openQuestions: [
        "How can we detect when a generator ignores retrieved evidence?",
        "What is the right way to update a retrieval index without catastrophic forgetting?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Efficient inference and systems
  // ---------------------------------------------------------------------------
  {
    id: "lora2021",
    title: "LoRA: Low-Rank Adaptation of Large Language Models",
    authors: "Edward J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li et al.",
    year: 2021,
    venue: "ICLR (2022)",
    category: "seminal",
    domains: ["Efficiency", "NLP", "Fine-Tuning"],
    url: "https://arxiv.org/abs/2106.09685",
    readingOrder: 1,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: "Fine-tuning every weight of a very large pretrained model for each downstream task is storage- and memory-prohibitive.",
      motivation: "The authors wanted a parameter-efficient method that freezes the pretrained weights and trains only small task-specific deltas.",
      previous: "Full fine-tuning duplicated all parameters per task; adapter layers and prefix tuning added inference latency or retrained fewer effective parameters.",
      contribution: "Proposed low-rank adaptation: freeze the base weight matrix and inject trainable rank-decomposed matrices into transformer layers, sharply reducing trainable parameters with no added inference latency when merged.",
      formulation: "W' = W + (alpha/r) * B*A where A maps input dimension to rank r and B maps rank r to output dimension; only A and B receive gradients.",
      methodology: "Apply low-rank updates to attention projection matrices, ablate rank and target modules, and compare parameter counts against full fine-tuning and adapters.",
      architecture: "Parallel low-rank branches added to attention query/value projections of a frozen Transformer.",
      experiments: "GPT-3 175B fine-tuning across several tasks, plus RoBERTa and GPT-2 comparisons.",
      datasets: "GLUE-style tasks, WikiSQL, MultiNLI, SAMSum, and language modeling data.",
      results: "Matched or exceeded full fine-tuning quality while training as little as 0.01% of parameters, with much smaller checkpoints and no extra inference cost after merging.",
      limitations: "Low rank limits the expressiveness of the update; rank and alpha need tuning; merging into base weights is a one-way operation for a given task.",
      critique: "A simple, hardware-friendly parameterization that made large-model customization practical, though it does not change the compute cost of inference itself.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement LoRA layers on a small language model and verify gradient flow only through A and B.",
        "Compare trainable parameter count and accuracy against full fine-tuning on a small task.",
        "Sweep rank r and measure quality versus checkpoint size."
      ],
      followUps: [
        "Prefix-Tuning: Optimizing Continuous Prompts for Generation (Li and Liang, 2021)",
        "QLoRA: Efficient Finetuning of Quantized LLMs (Dettmers et al., 2023)"
      ],
      openQuestions: [
        "Why is a low-rank update sufficient for many downstream tasks?",
        "How should multiple LoRA modules be composed or routed between tasks?"
      ]
    }
  },
  {
    id: "flashattention2022",
    title: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness",
    authors: "Tri Dao, Daniel Y. Fu, Stefano Ermon, Atri Rudra, Christopher Re",
    year: 2022,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Systems", "Transformers", "Efficiency"],
    url: "https://arxiv.org/abs/2205.14135",
    readingOrder: 2,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: "Standard attention materializes an N-by-N score matrix in high-bandwidth memory, making memory traffic dominate runtime for long sequences.",
      motivation: "The authors wanted exact attention that respects the GPU memory hierarchy instead of approximating it or slowing training with recomputation.",
      previous: "Sparse and low-rank attention approximations reduced FLOPs but sacrificed quality; exact attention implementations wrote large intermediate matrices to HBM.",
      contribution: "Introduced an IO-aware tiling algorithm that computes exact attention in SRAM blocks, streams over keys/values with online softmax, and avoids storing the full attention matrix.",
      formulation: "Online softmax maintains running row maxima and normalization sums while streaming tiles of K and V, so the output is mathematically identical to standard softmax attention.",
      methodology: "Fuse QK^T, softmax, and multiply-by-V into one GPU kernel with tiling and recomputation of attention during backward pass instead of saving it.",
      architecture: "A GPU kernel replacing the attention module; model architecture is unchanged.",
      experiments: "BERT and GPT-2 training speed, long-sequence benchmarks, and comparison with approximate attention methods.",
      datasets: "Language modeling and pretraining setups on standard corpora used in BERT/GPT-2 training.",
      results: "Faster training than optimized baselines with much lower memory, enabling longer contexts; exact outputs rather than approximated attention.",
      limitations: "Requires custom CUDA kernels and specific GPU architectures; tiling parameters matter; initially less flexible for arbitrary attention masks.",
      critique: "A systems paper that changed how attention is engineered: it shows IO complexity, not FLOP count, is often the real bottleneck.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement a numerically stable online softmax in NumPy and verify it matches standard softmax.",
        "Profile memory usage of naive versus tiled attention for growing sequence length.",
        "Benchmark a hand-written tiled kernel against a library FlashAttention implementation if a GPU is available."
      ],
      followUps: [
        "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning (Dao, 2023)",
        "FlashDecoding and PagedAttention-style serving systems"
      ],
      openQuestions: [
        "How should attention kernels adapt to new hardware and variable sequence lengths?",
        "Can exact IO-aware methods extend to cross-attention and sparse masks efficiently?"
      ]
    }
  },
  {
    id: "flashattention2",
    title: "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning",
    authors: "Tri Dao",
    year: 2023,
    venue: "NeurIPS",
    category: "modern",
    domains: ["Systems", "Transformers", "Efficiency"],
    url: "https://arxiv.org/abs/2307.08691",
    readingOrder: 3,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: "The first FlashAttention reduced memory traffic but still left GPU occupancy low and wasted work on non-matmul operations.",
      motivation: "The authors wanted to better align the algorithm with GPU execution model by increasing parallelism and reducing non-matmul FLOPs.",
      previous: "FlashAttention tiled attention but partitioned work in a way that underutilized thread blocks and synchronized frequently across blocks.",
      contribution: "Refined work partitioning to reduce non-matmul operations, parallelize over sequence length in addition to batch and heads, and adjust warp-level layout for tensor cores.",
      formulation: "Same exact online-softmax attention mathematics as FlashAttention, with different loop ordering and a split-K-style partition across blocks.",
      methodology: "Kernel-level engineering: fewer rescaling operations, more parallelism across attention heads and query blocks, and improved warp partitioning.",
      architecture: "Updated attention kernel; no model-level changes.",
      experiments: "Benchmarks on A100/H100 GPUs for forward and backward passes at various sequence lengths and head dimensions.",
      datasets: "Synthetic attention benchmarks plus end-to-end transformer training setups.",
      results: "Roughly two times the speed of FlashAttention on common configurations and substantially better GPU utilization, approaching a large fraction of peak FLOPs.",
      limitations: "Highly hardware-specific; performance gains vary by GPU generation and shape; requires maintaining specialized kernels.",
      critique: "Incremental in mathematics but important in practice, illustrating that systems co-design is central to modern model scaling.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Benchmark attention across sequence lengths to find where the kernel becomes memory- versus compute-bound.",
        "Compare forward/backward throughput of FlashAttention and FlashAttention-2 on a supported GPU.",
        "Inspect how split query blocks change occupancy using a profiler."
      ],
      followUps: [
        "FlashAttention: Fast and Memory-Efficient Exact Attention (Dao et al., 2022)",
        "FlashAttention-3 and hardware-specific attention kernels"
      ],
      openQuestions: [
        "How portable are these kernel optimizations across accelerator generations?",
        "Can the same IO-aware ideas accelerate non-attention operators?"
      ]
    }
  },
  {
    id: "mixedprecision2017",
    title: "Mixed Precision Training",
    authors: "Paulius Micikevicius, Sharan Narang, Jonah Alben, Gregory Diamos, Erich Elsen et al.",
    year: 2017,
    venue: "ICLR (2018)",
    category: "seminal",
    domains: ["Systems", "Optimization", "Numerical Methods"],
    url: "https://arxiv.org/abs/1710.03740",
    readingOrder: 4,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: " FP32 training dominates memory bandwidth and storage, while naive FP16 training loses small gradients and fails to converge.",
      motivation: "The authors wanted the speed and memory benefits of half precision without sacrificing model accuracy.",
      previous: "FP16 training had been attempted but required hand-tuning; earlier work lacked a general recipe combining master weights and loss scaling.",
      contribution: "Showed that storing weights, activations, and gradients in FP16 while keeping an FP32 master copy and applying loss scaling preserves accuracy while halving memory traffic.",
      formulation: "Compute forward/backward in FP16, multiply the loss by a scale factor S before backpropagation, unscale gradients, update FP32 master weights, and cast back to FP16.",
      methodology: "Analyze the gradient underflow problem in FP16, then validate the recipe across large networks with controlled precision ablations.",
      architecture: "Applies to any deep network; experiments on large CNNs and recurrent language models.",
      experiments: "Image classification, speech recognition, and language modeling with FP32 versus mixed-precision training.",
      datasets: "ImageNet, speech recognition corpora, language modeling corpora used in the experiments.",
      results: "Matched FP32 accuracy while reducing memory use and increasing training throughput, enabling larger models and batch sizes.",
      limitations: "Requires hardware with fast FP16 tensor cores; certain operations still need FP32 accumulation; loss scaling needs care with very large gradients.",
      critique: "A classic example of how numerical representation choices become a systems lever for scaling, foundational for later quantization work.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement mixed-precision training with FP32 master weights and loss scaling for a small model.",
        "Plot the fraction of gradients that underflow in FP16 with and without loss scaling.",
        "Compare training throughput and final accuracy against FP32."
      ],
      followUps: [
        "Deep Compression: Compressing Deep Neural Networks with Pruning, Trained Quantization and Huffman Coding (Han et al., 2015)",
        "LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale (Dettmers et al., 2022)"
      ],
      openQuestions: [
        "Which operations must remain in higher precision for stable training?",
        "How far can precision be reduced before fine-tuning becomes impossible?"
      ]
    }
  },
  {
    id: "deepcompression2015",
    title: "Deep Compression: Compressing Deep Neural Networks with Pruning, Trained Quantization and Huffman Coding",
    authors: "Song Han, Huizi Mao, William J. Dally",
    year: 2015,
    venue: "ICLR (2016)",
    category: "seminal",
    domains: ["Compression", "Quantization", "Systems"],
    url: "https://arxiv.org/abs/1510.00149",
    readingOrder: 5,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: "Large trained networks exceed on-chip memory and bandwidth budgets of embedded and mobile hardware.",
      motivation: "The authors wanted a compression pipeline that preserves accuracy while fitting models into much smaller storage.",
      previous: "Pruning and quantization were known separately, but a combined multi-stage pipeline with retraining and entropy coding had not been systematically demonstrated.",
      contribution: "Combined magnitude pruning, trained quantization with shared codebooks, and Huffman coding into a three-stage compression pipeline with large size reductions.",
      formulation: "Prune small-magnitude weights, retrain the sparse network, quantize weights to a small shared codebook and retrain the codebook, then Huffman-encode the quantized indices.",
      methodology: "Iterative prune-retrain cycles followed by codebook-based vector quantization and entropy coding, with accuracy measured after each stage.",
      architecture: "Applied to convolutional and fully connected layers of AlexNet, VGG-16, and LeNet.",
      experiments: "ImageNet and MNIST compression with measurement of storage, accuracy, and estimated speed/energy.",
      datasets: "ImageNet, MNIST.",
      results: "Achieved 35x to 49x compression on AlexNet and VGG-16 with no accuracy loss and notable speed and energy improvements.",
      limitations: "Structured hardware acceleration of irregular sparse weights is hard; Huffman coding complicates random access; retraining stages are costly.",
      critique: "A foundational quantization/pruning pipeline; modern methods still grapple with turning unstructured sparsity into actual wall-clock speedups.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement magnitude pruning plus retraining on a small CNN and measure accuracy versus sparsity.",
        "Quantize weights to a fixed codebook and compare top-1 accuracy with the uncompressed model.",
        "Estimate storage savings from entropy coding of quantized indices."
      ],
      followUps: [
        "Mixed Precision Training (Micikevicius et al., 2017)",
        "LLM.int8(): 8-bit Matrix Multiplication for Transformers at Scale (Dettmers et al., 2022)"
      ],
      openQuestions: [
        "How can unstructured sparsity be mapped efficiently to real hardware?",
        "What is the optimal bit width per layer for a given accuracy budget?"
      ]
    }
  },
  {
    id: "mamba2023",
    title: "Mamba: Linear-Time Sequence Modeling with Selective State Spaces",
    authors: "Albert Gu, Tri Dao",
    year: 2023,
    venue: "arXiv",
    category: "emerging",
    domains: ["Sequence Models", "Architecture", "Efficiency"],
    url: "https://arxiv.org/abs/2312.00752",
    readingOrder: 6,
    sequence: "Efficient inference and systems",
    analysis: {
      problem: "Transformers scale quadratically with sequence length, while earlier state-space models were fast but could not selectively retain or ignore information.",
      motivation: "The authors wanted a linear-time sequence model whose state dynamics depend on the input, giving it content-based selection like attention.",
      previous: "S4 used structured state-space matrices with input-independent dynamics; RNNs offered input dependence but at the cost of sequential computation.",
      contribution: "Introduced selective state-space models with input-dependent discretization and parameters, plus a hardware-aware parallel scan that makes them efficient in practice.",
      formulation: "A continuous state equation x'(t) = A x(t) + B u(t), y(t) = C x(t) is discretized with input-dependent step size delta; a selective scan computes the recurrence in parallel on hardware.",
      methodology: "Make A, B, C functions of the input, derive an efficient associative scan, and stack Mamba blocks in a simple architecture without attention or MLP blocks in some variants.",
      architecture: "Gated Mamba blocks combining selective SSM mixing with feedforward transformations, used as a drop-in sequence mixer.",
      experiments: "Language modeling perplexity, long-context synthetic tasks, and DNA sequence modeling.",
      datasets: "The Pile-style language corpora, Long Range Arena-like tasks, genomic sequences.",
      results: "Matched or exceeded transformers of similar size on language modeling while scaling linearly with sequence length and running much faster at inference.",
      limitations: "Hardware-aware implementation is complex; empirical evidence at the scale of the largest transformers was initially limited; recall-heavy tasks can still favor attention.",
      critique: "A serious alternative to attention whose key idea is making state-space dynamics input-dependent, reviving recurrent modeling with modern systems support.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement a selective scan on a synthetic sequence task and compare with a linear recurrence.",
        "Benchmark runtime and memory against self-attention as sequence length grows.",
        "Ablate input-dependent parameters to see what selection buys."
      ],
      followUps: [
        "Efficiently Modeling Long Sequences with Structured State Spaces (Gu et al., 2021)",
        "Jamba and hybrid attention-SSM architectures"
      ],
      openQuestions: [
        "Can pure SSMs match attention on retrieval-heavy language tasks?",
        "Which tasks benefit from hybrid attention and state-space layers?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Reinforcement learning foundations
  // ---------------------------------------------------------------------------
  {
    id: "td1988",
    title: "Learning to Predict by the Methods of Temporal Differences",
    authors: "Richard S. Sutton",
    year: 1988,
    venue: "Machine Learning",
    category: "foundational",
    domains: ["Reinforcement Learning", "Prediction", "Learning Theory"],
    url: "",
    readingOrder: 1,
    sequence: "Reinforcement learning foundations",
    analysis: {
      problem: "Predicting future outcomes from incomplete sequences requires updating estimates before the final outcome is known.",
      motivation: "Sutton wanted a prediction method that uses differences between successive estimates, avoiding the need to wait for episode termination.",
      previous: "Monte Carlo methods waited for complete returns; supervised learning of predictions assumed a fixed target available immediately.",
      contribution: "Introduced temporal-difference learning and the TD(lambda) family with eligibility traces, showing that predictions can be learned from bootstrapped, sampled updates.",
      formulation: "V(s_t) <- V(s_t) + alpha*(V(s_{t+1}) - V(s_t)) for the one-step case (or a multi-step return with lambda traces) when predicting cumulative reward.",
      methodology: "Prove convergence for linear case and compare TD and Monte Carlo prediction empirically on random-walk and drive-like prediction tasks.",
      architecture: "Value-function approximator; no neural architecture requirement.",
      experiments: "Simple prediction tasks including a random walk and a simulated driving prediction problem.",
      datasets: "Synthetic sequences generated by the described prediction tasks.",
      results: "TD methods learned predictions faster than Monte Carlo on several tasks and provided the foundation for later RL algorithms.",
      limitations: "Bootstrapping can introduce bias with function approximation; convergence guarantees are limited to restricted settings.",
      critique: "One of the core ideas of RL: combining sampling and bootstrapping, later used in Q-learning, SARSA, and actor-critic methods.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement one-step TD and Monte Carlo prediction on a random walk and compare learning curves.",
        "Add eligibility traces and sweep lambda on the same task.",
        "Verify convergence of TD(0) for a small tabular MDP."
      ],
      followUps: [
        "Q-learning (Watkins and Dayan, 1992)",
        "Policy Gradient Methods for Reinforcement Learning with Function Approximation (Sutton et al., 2000)"
      ],
      openQuestions: [
        "When does bootstrapping hurt with nonlinear function approximation?",
        "How should lambda be chosen for a given task and data budget?"
      ]
    }
  },
  {
    id: "qlearning1992",
    title: "Q-learning",
    authors: "Christopher J. C. H. Watkins, Peter Dayan",
    year: 1992,
    venue: "Machine Learning",
    category: "foundational",
    domains: ["Reinforcement Learning", "Control", "Dynamic Programming"],
    url: "",
    readingOrder: 2,
    sequence: "Reinforcement learning foundations",
    analysis: {
      problem: "How can an agent learn an optimal control policy from sampled transitions without knowing the environment model?",
      motivation: "The authors wanted a simple off-policy update that converges to optimal action values under mild conditions.",
      previous: "TD learning predicted values but did not directly learn control; SARSA learned on-policy action values but depended on the behavior policy.",
      contribution: "Formally analyzed Q-learning, showing its update uses the maximum next-state action value regardless of the action taken, making it off-policy and convergent in the tabular case.",
      formulation: "Q(s,a) <- Q(s,a) + alpha*[r + gamma*max_a' Q(s',a') - Q(s,a)], with conditions on learning rates and sufficient exploration for convergence.",
      methodology: "Convergence proof for finite MDPs via stochastic approximation, plus discussion of exploration requirements.",
      architecture: "Tabular action-value function; later extended with function approximation in DQN.",
      experiments: "No large benchmarks; theoretical analysis and small illustrative examples.",
      datasets: "Not applicable; finite Markov decision processes.",
      results: "Established convergence to the optimal Q-function under tabular assumptions, giving RL a widely used model-free control algorithm.",
      limitations: "Max operator overestimates noisy values; tabular convergence fails with off-policy function approximation, and exploration can be costly.",
      critique: "The theoretical anchor of value-based RL, whose practical limitations later motivated double Q-learning, DQN, and distributional methods.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement tabular Q-learning on a small gridworld and verify convergence to optimal values.",
        "Compare on-policy SARSA and off-policy Q-learning in a task with risky exploratory paths.",
        "Demonstrate overestimation with noisy Q values and implement a double-Q fix."
      ],
      followUps: [
        "Playing Atari with Deep Reinforcement Learning (Mnih et al., 2013)",
        "Double Q-learning (van Hasselt, 2010)"
      ],
      openQuestions: [
        "Why does Q-learning diverge with nonlinear function approximation?",
        "How should exploration be scheduled for sample-efficient control?"
      ]
    }
  },
  {
    id: "policygradient2000",
    title: "Policy Gradient Methods for Reinforcement Learning with Function Approximation",
    authors: "Richard S. Sutton, David McAllester, Satinder Singh, Yishay Mansour",
    year: 2000,
    venue: "NeurIPS",
    category: "foundational",
    domains: ["Reinforcement Learning", "Policy Optimization", "Theory"],
    url: "",
    readingOrder: 3,
    sequence: "Reinforcement learning foundations",
    analysis: {
      problem: "Value-based methods struggle with continuous actions and stochastic policies, and the gradient of a policy's expected return was not easily expressible with approximation.",
      motivation: "The authors wanted a rigorous policy-gradient theorem compatible with function approximation, enabling direct optimization of parameterized policies.",
      previous: "REINFORCE was known as a Monte Carlo policy gradient; earlier actor-critic methods lacked a general compatibility result.",
      contribution: "Proved the policy gradient theorem for arbitrary differentiable policies, introduced the compatible function approximation condition for advantage critics, and connected actor-critic and REINFORCE-style methods.",
      formulation: "Gradient of expected return = E[sum_t grad log pi(a_t|s_t) * Q^pi(s_t,a_t)]; replacing Q with an advantage function that satisfies the compatibility condition preserves the gradient.",
      methodology: "Derive the policy gradient theorem, analyze approximation error, and show actor-critic algorithms converge to a local optimum under assumptions.",
      architecture: "Separate parameterized policy (actor) and value function (critic).",
      experiments: "Analytical results plus simple continuous-control illustrations.",
      datasets: "Synthetic MDPs used for illustration.",
      results: "Provided the mathematical foundation for all later policy-gradient and actor-critic algorithms including TRPO, PPO, DDPG, and SAC.",
      limitations: "High variance of vanilla policy gradients; local optima; theoretical guarantees rely on restrictive approximation and exploration assumptions.",
      critique: "The central theorem behind modern policy optimization; its value lies in reducing RL to gradient ascent on an expected return.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Derive and implement the REINFORCE gradient on a small MDP with a baseline.",
        "Verify the policy gradient theorem numerically by comparing analytic and finite-difference gradients.",
        "Implement a simple actor-critic with a learned advantage function."
      ],
      followUps: [
        "Trust Region Policy Optimization (Schulman et al., 2015)",
        "Proximal Policy Optimization Algorithms (Schulman et al., 2017)"
      ],
      openQuestions: [
        "How can variance be reduced without introducing bias?",
        "What is the right objective when off-policy data are used?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Deep RL and RLHF
  // ---------------------------------------------------------------------------
  {
    id: "dqn2013",
    title: "Playing Atari with Deep Reinforcement Learning",
    authors: "Volodymyr Mnih, Koray Kavukcuoglu, David Silver, Alex Graves, Ioannis Antonoglou et al.",
    year: 2013,
    venue: "arXiv (extended as Nature, 2015)",
    category: "seminal",
    domains: ["Reinforcement Learning", "Computer Vision", "Deep Learning"],
    url: "https://arxiv.org/abs/1312.5602",
    readingOrder: 1,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Learning control directly from raw high-dimensional pixels was believed infeasible because of unstable nonlinear function approximation and correlated data.",
      motivation: "The authors wanted to show that a convolutional network could learn successful policies from screen pixels and rewards alone.",
      previous: "RL with function approximation had stability concerns; earlier deep RL attempts worked on low-dimensional features or needed hand-crafted state representations.",
      contribution: "Introduced Deep Q-Networks combining a convolutional Q-function with experience replay and a slowly updated target network, stabilizing off-policy value learning from pixels.",
      formulation: "Minimize the squared TD error (r + gamma*max_a' Q_target(s',a') - Q(s,a))^2 using minibatches sampled uniformly from a replay buffer.",
      methodology: "Train one Q-network per game with identical architecture and hyperparameters, using frame skipping and reward clipping.",
      architecture: "Three convolutional layers followed by two fully connected layers, outputting Q-values for each discrete action.",
      experiments: "Seven Atari 2600 games compared with prior RL and human performance.",
      datasets: "Atari 2600 games via the Arcade Learning Environment.",
      results: "Outperformed previous methods on six of seven games and exceeded human performance on some, establishing deep RL as a viable research area.",
      limitations: "Responders to pixel-level noise, requires millions of frames, unstable with off-policy linear approximation in general, and only handles discrete actions.",
      critique: "Its stability tricks (replay and target networks) matter more than the particular architecture, and later work identified overestimation and replay distribution issues.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement DQN with experience replay and a target network on a simple Atari-style environment.",
        "Ablate the target network to observe instability in Q-values.",
        "Compare learning curves across several games with fixed hyperparameters."
      ],
      followUps: [
        "Human-level control through deep reinforcement learning (Mnih et al., 2015)",
        "Deep Reinforcement Learning with Double Q-learning (van Hasselt et al., 2015)"
      ],
      openQuestions: [
        "Why does experience replay stabilize learning in practice?",
        "How can exploration be made efficient in pixel-based environments?"
      ]
    }
  },
  {
    id: "a3c2016",
    title: "Asynchronous Methods for Deep Reinforcement Learning",
    authors: "Volodymyr Mnih, Adria Puigdomenech Badia, Mehdi Mirza, Alex Graves, Timothy P. Lillicrap et al.",
    year: 2016,
    venue: "ICML",
    category: "seminal",
    domains: ["Reinforcement Learning", "Parallelism", "Deep Learning"],
    url: "https://arxiv.org/abs/1602.01783",
    readingOrder: 2,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Deep RL relied on experience replay, which requires large memory and only works with off-policy algorithms.",
      motivation: "The authors wanted a stable on-policy training scheme that uses parallel actors to decorrelate data instead of a replay buffer.",
      previous: "DQN used replay and target networks; earlier parallel RL existed but was not scaled to asynchronous deep networks on a single machine.",
      contribution: "Introduced asynchronous advantage actor-critic (A3C), where multiple worker agents train a shared network in parallel on separate environment instances with n-step returns.",
      formulation: "Workers compute policy gradients with advantage estimates and value-function gradients, apply updates asynchronously to shared parameters, using n-step returns to trade bias and variance.",
      methodology: "Run several actor-learner threads with separate environments, compute n-step advantages locally, and push asynchronous gradient updates to one shared parameter set.",
      architecture: "One convolutional policy/value network shared across CPU threads, each with its own environment copy.",
      experiments: "Atari games, continuous-control tasks in MuJoCo, and a navigating task in Labyrinth.",
      datasets: "Atari 2600, MuJoCo continuous-control environments, custom maze environments.",
      results: "Matched or exceeded DQN performance using much less wall-clock time on multi-core CPUs, without experience replay, and extended to continuous actions.",
      limitations: "Asynchronous updates introduce staleness and nondeterminism; later synchronous batched implementations often outperform it on GPUs.",
      critique: "A systems-flavored RL result: parallelism replaced replay as the decorrelation mechanism, influencing later distributed RL and PPO implementations.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement A3C with several parallel workers on a simple environment and compare with single-thread A2C.",
        "Sweep the n-step return length and observe bias-variance effects.",
        "Measure throughput scaling with the number of workers."
      ],
      followUps: [
        "Proximal Policy Optimization Algorithms (Schulman et al., 2017)",
        "IMPALA: Scalable Distributed Deep-RL with Importance Weighted Actor-Learner Architectures (Espeholt et al., 2018)"
      ],
      openQuestions: [
        "How much staleness can asynchronous updates tolerate?",
        "When is replay better than parallel actors for decorrelation?"
      ]
    }
  },
  {
    id: "trpo2015",
    title: "Trust Region Policy Optimization",
    authors: "John Schulman, Sergey Levine, Philipp Moritz, Michael Jordan, Pieter Abbeel",
    year: 2015,
    venue: "ICML",
    category: "seminal",
    domains: ["Reinforcement Learning", "Policy Optimization", "Optimization"],
    url: "https://arxiv.org/abs/1502.05477",
    readingOrder: 3,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Vanilla policy gradient updates can take steps that collapse the policy and destroy learning progress.",
      motivation: "The authors wanted an update with a monotonic improvement guarantee by limiting how far the new policy can diverge from the old one.",
      previous: "Policy gradient methods used fixed step sizes or heuristics; natural policy gradient controlled the Fisher metric but lacked a principled trust region and guarantee.",
      contribution: "Derived a surrogate objective with a KL-divergence trust region constraint and an efficient approximate solution using conjugate gradients and a line search.",
      formulation: "Maximize the importance-weighted surrogate L(theta) = E[pi_theta(a|s)/pi_old(a|s) * A_old(s,a)] subject to E[KL(pi_old || pi_theta)] <= delta.",
      methodology: "Approximate the objective and constraint locally via Taylor expansion, solve the quadratic trust-region subproblem with conjugate gradients, then backtrack with a line search.",
      architecture: "Separate stochastic policy and value networks for continuous and discrete control.",
      experiments: "MuJoCo continuous-control benchmarks and Atari games.",
      datasets: "MuJoCo locomotion tasks, Atari 2600.",
      results: "Stable, often monotonic improvement on continuous-control tasks, outperforming vanilla policy gradient and several baselines of the time.",
      limitations: "Complex implementation, second-order optimization overhead, and the theoretical guarantee relies on approximations and accurate advantage estimates.",
      critique: "The theoretical trust-region ancestor of PPO; its complexity motivated the simpler clipped surrogate objective.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Implement TRPO's conjugate-gradient step on a small continuous-control task.",
        "Compare stability against vanilla policy gradient with a fixed step size.",
        "Measure the empirical KL divergence after each update under different trust-region radii."
      ],
      followUps: [
        "Proximal Policy Optimization Algorithms (Schulman et al., 2017)",
        "Soft Actor-Critic: Off-Policy Maximum Entropy Deep Reinforcement Learning (Haarnoja et al., 2018)"
      ],
      openQuestions: [
        "How tight is the monotonic improvement guarantee in practice?",
        "Can trust-region ideas be applied efficiently to very large policy networks?"
      ]
    }
  },
  {
    id: "ppo2017",
    title: "Proximal Policy Optimization Algorithms",
    authors: "John Schulman, Filip Wolski, Prafulla Dhariwal, Alec Radford, Oleg Klimov",
    year: 2017,
    venue: "arXiv",
    category: "seminal",
    domains: ["Reinforcement Learning", "Policy Optimization", "Alignment"],
    url: "https://arxiv.org/abs/1707.06347",
    readingOrder: 4,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "TRPO's constrained second-order optimization is hard to implement and incompatible with parameter sharing and many architectures.",
      motivation: "The authors wanted a first-order method that obtains trust-region-like stability with a simple clipped objective.",
      previous: "TRPO solved a KL-constrained surrogate with conjugate gradients; vanilla policy gradient was simple but unstable and sample-inefficient due to single-use batches.",
      contribution: "Introduced a clipped surrogate objective that penalizes large policy changes, allowing multiple epochs of minibatch SGD on each rollout without destabilizing training.",
      formulation: "L = E[min(r_t(theta)*A_t, clip(r_t(theta), 1-eps, 1+eps)*A_t)] with r_t = pi_theta/pi_old, plus a value loss and entropy bonus.",
      methodology: "Collect a batch of on-policy rollouts, compute generalized advantage estimates, and take several epochs of minibatch gradient ascent on the clipped objective.",
      architecture: "Policy and value networks, often sharing a backbone; applicable to discrete and continuous actions.",
      experiments: "MuJoCo continuous control, Atari games, and humanoid locomotion benchmarks.",
      datasets: "MuJoCo suite, Atari 2600.",
      results: "Matched or beat TRPO on several benchmarks with substantially simpler implementation and better wall-clock performance; later became the default RL step in RLHF.",
      limitations: "On-policy sample inefficiency, sensitivity to clip range and advantage normalization, and can still suffer reward-model exploitation in RLHF settings.",
      critique: "Its simplicity enabled widespread adoption in both RL research and language-model alignment, even though the theoretical justification is weaker than TRPO's.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement PPO with GAE and a clipped surrogate on a continuous-control task.",
        "Ablate the clip range and the number of epochs per rollout.",
        "Compare sample efficiency and stability against A2C and TRPO."
      ],
      followUps: [
        "Trust Region Policy Optimization (Schulman et al., 2015)",
        "Training language models to follow instructions with human feedback (Ouyang et al., 2022)"
      ],
      openQuestions: [
        "Why does reusing the same rollout for multiple epochs not destabilize PPO?",
        "How should PPO be adapted for very large language models and preference rewards?"
      ]
    }
  },
  {
    id: "ddpg2015",
    title: "Continuous Control with Deep Reinforcement Learning",
    authors: "Timothy P. Lillicrap, Jonathan J. Hunt, Alexander Pritzel, Nicolas Heess, Tom Erez et al.",
    year: 2015,
    venue: "ICLR (2016)",
    category: "seminal",
    domains: ["Reinforcement Learning", "Continuous Control", "Deep Learning"],
    url: "https://arxiv.org/abs/1509.02971",
    readingOrder: 5,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "DQN's max over actions is intractable for continuous action spaces, where policy gradient methods were noisy and sample-hungry.",
      motivation: "The authors wanted an off-policy actor-critic that can learn deterministic continuous-control policies with replay.",
      previous: "DQN solved discrete-action control; earlier deterministic policy gradient theory lacked a practical deep implementation with stable target networks.",
      contribution: "Introduced DDPG, a model-free off-policy actor-critic using a deterministic policy gradient, experience replay, and soft-updated target networks.",
      formulation: "The critic learns Q(s,a); the actor is updated by the chain rule grad J ~ E[grad_a Q(s,a)|a=mu(s) * grad_theta mu(s)], with targets softly updated by tau.",
      methodology: "Combine replay-based Q-learning with a deterministic actor, add exploration noise to actions, and normalize observations.",
      architecture: "Separate actor and critic networks with target copies, all with fully connected layers for continuous-control observations.",
      experiments: "MuJoCo locomotion, manipulation, and planter tasks.",
      datasets: "MuJoCo continuous-control environments.",
      results: "Solved multiple continuous-control tasks end to end from raw state observations with an off-policy algorithm.",
      limitations: "Very sensitive to hyperparameters, suffers from Q-value overestimation and brittle exploration, and can fail on harder humanoid tasks.",
      critique: "A direct off-policy counterpart to DQN whose failure modes motivated TD3's twin critics and delayed updates.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement DDPG on a simple MuJoCo-like continuous task with soft target updates.",
        "Visualize learned Q-values and detect overestimation bias.",
        "Ablate target update rate tau and exploration noise scale."
      ],
      followUps: [
        "Addressing Function Approximation Error in Actor-Critic Methods (Fujimoto et al., 2018)",
        "Soft Actor-Critic: Off-Policy Maximum Entropy Deep Reinforcement Learning (Haarnoja et al., 2018)"
      ],
      openQuestions: [
        "How can deterministic policies explore efficiently in high-dimensional action spaces?",
        "What causes DDPG's sensitivity to initialization and hyperparameters?"
      ]
    }
  },
  {
    id: "td3",
    title: "Addressing Function Approximation Error in Actor-Critic Methods",
    authors: "Scott Fujimoto, Herke van Hoof, David Meger",
    year: 2018,
    venue: "ICML",
    category: "seminal",
    domains: ["Reinforcement Learning", "Continuous Control", "Optimization"],
    url: "https://arxiv.org/abs/1802.09477",
    readingOrder: 6,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Actor-critic methods such as DDPG overestimate Q-values because the critic's approximation error is amplified by the max-like policy update.",
      motivation: "The authors wanted targeted fixes for overestimation and policy exploitation of critic errors without changing the off-policy framework.",
      previous: "Double Q-learning reduced overestimation in discrete settings; DDPG suffered from noisy targets and frequent policy updates that exploited critic errors.",
      contribution: "Introduced TD3 with twin Q-networks taking the minimum target, delayed policy updates relative to critic updates, and target policy smoothing with added noise.",
      formulation: "Target y = r + gamma*min_{i=1,2} Q_{target_i}(s', mu_target(s') + clip(noise)); the actor is updated only every d critic steps.",
      methodology: "Analyze overestimation bias in deterministic actor-critic, then ablate each of the three components across MuJoCo tasks.",
      architecture: "Two critic networks and one actor, each with target copies.",
      experiments: "MuJoCo continuous-control benchmarks with detailed ablations and comparisons to DDPG, PPO, and SAC.",
      datasets: "MuJoCo continuous-control suite.",
      results: "Substantially improved scores and stability over DDPG, with each component contributing to reducing overestimation and overfitting to the critic.",
      limitations: "Still sensitive to noise scale and delay frequency; limited exploration; dedicated to continuous deterministic control.",
      critique: "A careful diagnosis-and-fix paper that shows how theoretical bias analysis can translate into simple practical algorithmic changes.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement TD3 from DDPG and measure the Q-value bias relative to a Monte Carlo estimate.",
        "Ablate twin critics, delayed updates, and target smoothing separately.",
        "Compare final performance against DDPG on two MuJoCo tasks."
      ],
      followUps: [
        "Continuous Control with Deep Reinforcement Learning (Lillicrap et al., 2015)",
        "Soft Actor-Critic: Off-Policy Maximum Entropy Deep Reinforcement Learning (Haarnoja et al., 2018)"
      ],
      openQuestions: [
        "What is the right delay period for a given critic learning rate?",
        "Do twin critics help when the critic is an ensemble by construction?"
      ]
    }
  },
  {
    id: "sac2018",
    title: "Soft Actor-Critic: Off-Policy Maximum Entropy Deep Reinforcement Learning with a Stochastic Actor",
    authors: "Tuomas Haarnoja, Aurick Zhou, Pieter Abbeel, Sergey Levine",
    year: 2018,
    venue: "ICML",
    category: "seminal",
    domains: ["Reinforcement Learning", "Continuous Control", "Maximum Entropy"],
    url: "https://arxiv.org/abs/1801.01290",
    readingOrder: 7,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Off-policy actor-critic methods are sample-efficient but brittle, and exploration is often an afterthought.",
      motivation: "The authors wanted a principled objective that both maximizes reward and keeps policies stochastic for exploration and robustness.",
      previous: "Maximum entropy RL was known theoretically; DDPG used deterministic policies with external noise and suffered from overestimation.",
      contribution: "Introduced Soft Actor-Critic, an off-policy actor-critic that optimizes reward plus entropy, with a stochastic squashed Gaussian policy and twin value critics.",
      formulation: "Maximize E[sum_t r(s_t,a_t) + alpha*H(pi(.|s_t))]; the soft Q update uses r + gamma*(min Q_target - alpha*log pi(a'|s')), and the actor minimizes KL to the Boltzmann policy.",
      methodology: "Derive soft policy iteration, implement it with function approximation and reparameterized stochastic actors, and use target networks and replay.",
      architecture: "Squashed Gaussian actor, two Q-functions, two target Q-functions, and optional value network.",
      experiments: "MuJoCo locomotion and manipulation benchmarks plus real-world robot tasks.",
      datasets: "MuJoCo suite, real robot experiments described in the paper.",
      results: "Strong sample efficiency and stability across continuous-control tasks, often outperforming DDPG, TD3, and PPO with less tuning.",
      limitations: "Temperature alpha needs tuning or automatic adjustment; performance depends on reward scale; stochastic policies can be harder to deploy deterministically.",
      critique: "A clean fusion of maximum-entropy theory and practical off-policy engineering, now a default continuous-control baseline.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement SAC with a squashed Gaussian policy and automatic temperature tuning.",
        "Compare sample efficiency with TD3 on a MuJoCo task.",
        "Ablate the entropy term to see its effect on exploration and robustness."
      ],
      followUps: [
        "Soft Actor-Critic Algorithms and Applications (Haarnoja et al., 2019)",
        "Addressing Function Approximation Error in Actor-Critic Methods (Fujimoto et al., 2018)"
      ],
      openQuestions: [
        "How should the entropy temperature adapt to reward scale and task progress?",
        "Does maximum-entropy exploration help in sparse-reward environments?"
      ]
    }
  },
  {
    id: "worldmodels2018",
    title: "World Models",
    authors: "David Ha, Jurgen Schmidhuber",
    year: 2018,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Reinforcement Learning", "Generative Models", "Model-Based RL"],
    url: "https://arxiv.org/abs/1803.10122",
    readingOrder: 8,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Model-free RL needs many environment interactions; a learned generative model of the environment could allow training inside imagined rollouts.",
      motivation: "The authors wanted to test whether a compact learned world model plus a tiny controller could solve a visual control task.",
      previous: "Model-based RL used linear or tabular dynamics; deep generative models were rarely integrated into an agent's control loop end to end.",
      contribution: "Built an agent with a VAE perception module, an MDN-RNN that predicts latent dynamics, and a simple linear controller evolved inside the learned dream environment.",
      formulation: "Encode frames to latent z with a VAE, model p(z_{t+1}|z_t,a_t) with a mixture-density RNN, and evolve controller weights to maximize predicted cumulative reward.",
      methodology: "Train the vision and dynamics models from random rollouts, then train the controller entirely on simulated rollouts from the learned model and finally transfer it to the real environment.",
      architecture: "VAE encoder/decoder, MDN-RNN, and a single-layer linear controller.",
      experiments: "CarRacing-v0 from pixel inputs and a modified Doom task.",
      datasets: "OpenAI Gym CarRacing and custom VizDoom environments.",
      results: "Solved the driving task with a tiny controller trained purely in the latent dream, and demonstrated the viability of end-to-end model-based visual RL.",
      limitations: "Model errors accumulate in long rollouts; VAE reconstructions blur details; the approach was demonstrated on relatively forgiving environments.",
      critique: "A influential proof of concept for learning a generative simulator, anticipating later model-based agents and world-model research.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Train a small VAE on environment frames and inspect latent reconstructions.",
        "Fit a latent dynamics model and generate short imagined rollouts.",
        "Evolve a linear controller in imagined rollouts and evaluate in the real environment."
      ],
      followUps: [
        "Dreamer: Scaling Up Model-Based Reinforcement Learning (Hafner et al., 2019)",
        "Mastering Atari with Discrete World Models (Hafner et al., 2020)"
      ],
      openQuestions: [
        "How can model error be prevented from compounding over long imagined rollouts?",
        "What visual details must a world model preserve for control?"
      ]
    }
  },
  {
    id: "muzero2019",
    title: "Mastering Atari, Go, Chess and Shogi by Planning with a Learned Model",
    authors: "Julian Schrittwieser, Ioannis Antonoglou, Thomas Hubert, Karen Simonyan, Laurent Sifre et al.",
    year: 2019,
    venue: "Nature",
    category: "seminal",
    domains: ["Reinforcement Learning", "Planning", "Deep Learning"],
    url: "https://arxiv.org/abs/1911.08265",
    readingOrder: 9,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "MCTS planning needs a simulator of the environment, which is unavailable for many real tasks, while model-free RL lacks lookahead planning.",
      motivation: "The authors wanted an agent that plans using a learned model of latent dynamics rather than knowing the rules or reconstructing observations.",
      previous: "AlphaGo Zero used MCTS with known game rules; model-based RL often reconstructed observations and focused on prediction accuracy rather than planning value.",
      contribution: "Introduced MuZero, which learns a latent dynamics model, reward predictor, and value network end to end and uses them inside MCTS without being given the environment rules.",
      formulation: "A representation h maps observations to latent state; dynamics g predicts next latent state and reward; prediction f outputs policy and value; MCTS operates entirely on these latents.",
      methodology: "Train all three networks jointly from self-play or replay to match rewards, policies, and values, then plan with MCTS at each decision step.",
      architecture: "Three networks (representation, dynamics, prediction) with MCTS search over latent states.",
      experiments: "Atari 57 games, Go, chess, and shogi.",
      datasets: "Arcade Learning Environment, board-game self-play data.",
      results: "Matched or exceeded AlphaZero on board games and achieved state-of-the-art Atari performance without knowledge of the rules.",
      limitations: "Computationally expensive training and search; learned latent dynamics are not interpretable and can be wrong off-distribution.",
      critique: "Shows that planning need not use a physically accurate model, only one whose latent predictions support good decisions.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Implement a tiny MuZero-style latent dynamics model on a simple gridworld.",
        "Run MCTS using learned reward, value, and policy predictions.",
        "Ablate planning depth and measure performance changes."
      ],
      followUps: [
        "Mastering the game of Go without human knowledge (Silver et al., 2017)",
        "EfficientZero and later sample-efficient MuZero variants"
      ],
      openQuestions: [
        "What does the learned latent state actually encode?",
        "How much planning depth is worthwhile under limited compute?"
      ]
    }
  },
  {
    id: "alphago2016",
    title: "Mastering the game of Go with deep neural networks and tree search",
    authors: "David Silver, Aja Huang, Chris J. Maddison, Arthur Guez, Laurent Sifre et al.",
    year: 2016,
    venue: "Nature",
    category: "seminal",
    domains: ["Reinforcement Learning", "Planning", "Games"],
    url: "",
    readingOrder: 10,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "Go's enormous branching factor and evaluation difficulty made brute-force search and hand-crafted evaluation insufficient for expert-level play.",
      motivation: "The authors wanted to combine deep learned intuition with explicit search to handle the complexity of Go.",
      previous: "Computer Go used Monte Carlo tree search with hand-tuned features; earlier neural approaches were not strong enough to compete with top professionals.",
      contribution: "Combined a deep policy network trained from human games, a value network trained by self-play, and MCTS that uses these networks to guide search.",
      formulation: "MCTS selection uses a PUCT rule combining prior policy probabilities and value estimates; leaves are evaluated by a value network rollout mixture.",
      methodology: "Supervised learning of policy from expert games, reinforcement learning of policy by self-play, value-network training, and MCTS at inference.",
      architecture: "Convolutional policy and value networks on the Go board, integrated into a tree-search engine.",
      experiments: "Matches against European champion Fan Hui and evaluation against other Go programs.",
      datasets: "Professional Go game records plus self-play games.",
      results: "Defeated a professional player 5-0, a landmark event demonstrating deep learning plus search could master a hard strategic domain.",
      limitations: "Still relied on human game data and significant domain engineering; required specialized hardware and long training.",
      critique: "A watershed result for AI, later made simpler and stronger by AlphaGo Zero's tabula rasa self-play.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Implement a small policy network on a reduced Go board and evaluate move prediction accuracy.",
        "Write a basic MCTS engine and integrate a learned value function.",
        "Compare MCTS with and without policy priors on a simple board game."
      ],
      followUps: [
        "Mastering the game of Go without human knowledge (Silver et al., 2017)",
        "Mastering chess and shogi by self-play with a general reinforcement learning algorithm (Silver et al., 2017)"
      ],
      openQuestions: [
        "How much did human games matter versus self-play?",
        "Can this policy-network-plus-search pattern transfer to real-world sequential decisions?"
      ]
    }
  },
  {
    id: "alphazero2017",
    title: "Mastering chess and shogi by self-play with a general reinforcement learning algorithm",
    authors: "David Silver, Julian Schrittwieser, Karen Simonyan, Ioannis Antonoglou, Aja Huang et al.",
    year: 2017,
    venue: "arXiv (published in Science, 2018)",
    category: "seminal",
    domains: ["Reinforcement Learning", "Planning", "Games"],
    url: "https://arxiv.org/abs/1712.01815",
    readingOrder: 11,
    sequence: "Deep RL and RLHF",
    analysis: {
      problem: "AlphaGo still depended on human expert games and separate policy and value networks, and it was unclear whether self-play alone could reach expert level.",
      motivation: "The authors wanted a single tabula rasa algorithm that learns from nothing but the rules of the game.",
      previous: "AlphaGo used human game records for supervised policy pretraining; earlier self-play methods had not matched it in Go.",
      contribution: "Introduced AlphaZero, which trains one network with policy and value heads purely by self-play reinforcement learning and uses MCTS both for data generation and decision making.",
      formulation: "Network f_theta(s) outputs move probabilities p and value v; MCTS improves the policy pi; the network is trained to minimize (v - z)^2 - pi^T log p using self-play outcomes z.",
      methodology: "Iterate self-play games guided by MCTS, add search statistics to the replay buffer, and train the shared network by stochastic gradient descent.",
      architecture: "A single residual convolutional network with policy and value heads, shared across games.",
      experiments: "Go, chess, and shogi, defeating leading programs including Stockfish and AlphaGo itself after short training.",
      datasets: "Self-play games generated by the algorithm; no human game data.",
      results: "Achieved superhuman performance in all three games from random initialization, showing that self-play plus search can replace human knowledge.",
      limitations: "Requires the exact rules and a perfect simulator; extremely compute-intensive; does not transfer to domains without clear win conditions.",
      critique: "A striking demonstration of self-play and search but heavily dependent on a known simulator, a limitation MuZero later addressed.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Implement self-play with MCTS and a shared policy/value network on a small board game.",
        "Verify training from random initialization without human data.",
        "Ablate the number of MCTS simulations per move."
      ],
      followUps: [
        "Mastering the game of Go with deep neural networks and tree search (Silver et al., 2016)",
        "Mastering Atari, Go, chess and shogi by planning with a learned model (Schrittwieser et al., 2019)"
      ],
      openQuestions: [
        "Can tabula rasa self-play work without a perfect simulator?",
        "How much search is necessary at training versus inference time?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Generative models and diffusion
  // ---------------------------------------------------------------------------
  {
    id: "vae2013",
    title: "Auto-Encoding Variational Bayes",
    authors: "Diederik P. Kingma, Max Welling",
    year: 2013,
    venue: "ICLR (2014)",
    category: "seminal",
    domains: ["Generative Models", "Variational Inference", "Unsupervised Learning"],
    url: "https://arxiv.org/abs/1312.6114",
    readingOrder: 1,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "Learning latent-variable models with intractable posteriors required slow per-example variational optimization and biased approximations.",
      motivation: "The authors wanted a scalable way to fit generative models with continuous latent variables using stochastic variational inference.",
      previous: "Variational inference used mean-field updates; wake-sleep and MCMC methods were slow or biased; earlier autoencoders lacked a proper probabilistic objective.",
      contribution: "Introduced the variational autoencoder with an amortized inference network and the reparameterization trick, enabling low-variance gradients of the ELBO.",
      formulation: "Maximize the evidence lower bound E_q(z|x)[log p(x|z)] - KL(q(z|x) || p(z)), with z = mu(x) + sigma(x)*epsilon and epsilon ~ N(0,I).",
      methodology: "Derive the stochastic gradient of the ELBO via reparameterization, use an encoder network to output q parameters, and optimize jointly with the decoder.",
      architecture: "Encoder and decoder neural networks (MLPs or CNNs) with a Gaussian latent distribution.",
      experiments: "Generated samples and evaluated log-likelihood bounds on MNIST and a scanned-digit dataset.",
      datasets: "MNIST, Frey face dataset (as used in the paper).",
      results: "Made variational latent-variable training practical with minibatch SGD, establishing a foundation for deep generative modeling.",
      limitations: "The Gaussian posterior can be too restrictive, the KL term can cause posterior collapse, and samples are often blurrier than adversarial models'.",
      critique: "A foundational probabilistic modeling result whose reparameterization trick is now ubiquitous far beyond VAEs.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement a VAE with reparameterization on MNIST and monitor the ELBO during training.",
        "Ablate the KL term to observe posterior collapse or over-regularization.",
        "Visualize the learned 2D latent space by decoding a grid of points."
      ],
      followUps: [
        "Generative Adversarial Nets (Goodfellow et al., 2014)",
        "Importance Weighted Autoencoders (Burda et al., 2015)"
      ],
      openQuestions: [
        "How can richer posterior families avoid the limitations of Gaussians?",
        "Why do VAE samples tend to be blurrier than GAN samples?"
      ]
    }
  },
  {
    id: "gan2014",
    title: "Generative Adversarial Nets",
    authors: "Ian J. Goodfellow, Jean Pouget-Abadie, Mehdi Mirza, Bing Xu, David Warde-Farley et al.",
    year: 2014,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Generative Models", "Adversarial Training", "Computer Vision"],
    url: "https://arxiv.org/abs/1406.2661",
    readingOrder: 2,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "Generative models based on explicit likelihoods are hard to sample from or require intractable inference, and Markov chain methods are slow.",
      motivation: "The authors wanted a generative model trained by a competitive game so that sampling is a single forward pass and no explicit likelihood is needed.",
      previous: "VAEs optimized a lower bound and produced soft samples; restricted Boltzmann machines needed MCMC; earlier adversarial ideas had not been formulated as a general framework.",
      contribution: "Introduced the minimax game between a generator mapping noise to samples and a discriminator distinguishing real from generated data, with a global optimum at the true data distribution.",
      formulation: "min_G max_D V(D,G) = E_x~data[log D(x)] + E_z~p_z[log(1 - D(G(z)))]; the generator is updated to maximize the discriminator's error.",
      methodology: "Alternating gradient steps on discriminator and generator objectives, with a theoretical proof that the optimum recovers the data distribution.",
      architecture: "Multilayer perceptrons for both generator and discriminator in the original experiments.",
      experiments: "Generated samples on MNIST, Toronto Face Database, and CIFAR-10.",
      datasets: "MNIST, TFD, CIFAR-10.",
      results: "Produced sharp samples with simple feed-forward generation and launched an enormous line of adversarial training research.",
      limitations: "Training is unstable, mode collapse is common, the objective offers no likelihood, and evaluation is difficult.",
      critique: "A brilliant reformulation of generative modeling as a game whose practical instability spawned an entire subfield of stabilization techniques.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement a simple GAN on MNIST and monitor discriminator and generator losses.",
        "Reproduce mode collapse by training the generator too many steps per discriminator step.",
        "Compare sample quality quantitatively using a simple inception-style metric if feasible."
      ],
      followUps: [
        "Wasserstein GAN (Arjovsky et al., 2017)",
        "NIPS 2016 Tutorial: Generative Adversarial Networks (Goodfellow, 2016)"
      ],
      openQuestions: [
        "Can GAN training be made reliable without architectural tricks?",
        "How should generative models be evaluated when likelihood is unavailable?"
      ]
    }
  },
  {
    id: "ddpm2020",
    title: "Denoising Diffusion Probabilistic Models",
    authors: "Jonathan Ho, Ajay Jain, Pieter Abbeel",
    year: 2020,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Generative Models", "Diffusion", "Computer Vision"],
    url: "https://arxiv.org/abs/2006.11239",
    readingOrder: 3,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "GANs were unstable and likelihood-based models produced lower-quality images; diffusion models had been proposed but were not yet competitive.",
      motivation: "The authors wanted to show that a carefully parameterized diffusion model with a simple denoising objective can generate high-quality images.",
      previous: "Earlier diffusion probabilistic models learned reverse chains but underperformed GANs; score matching and autoregressive models were alternatives with their own costs.",
      contribution: "Showed that a fixed linear Gaussian forward noising process plus a learned reverse U-Net trained on a simplified noise-prediction loss yields state-of-the-art image quality.",
      formulation: "Forward q(x_t|x_{t-1}) = N(sqrt(1-beta_t)*x_{t-1}, beta_t I); train epsilon_theta(x_t,t) to predict the added noise and sample by iteratively denoising from pure noise.",
      methodology: "Derive the simplified ELBO that reduces to a weighted noise-prediction mean-squared error, train a U-Net with timestep embeddings, and sample with a long reverse chain.",
      architecture: "U-Net with residual blocks, group normalization, self-attention, and sinusoidal timestep embeddings.",
      experiments: "Unconditional and class-conditional image generation on CIFAR-10 and 256x256 ImageNet.",
      datasets: "CIFAR-10, ImageNet.",
      results: "Achieved strong FID and Inception Score competitive with or better than contemporary GANs, establishing diffusion as a leading generative approach.",
      limitations: "Sampling requires many network evaluations and is slow; the variational bound is loose; training uses a fixed noise schedule.",
      critique: "Its contribution is largely careful parameterization and training, turning diffusion from a theoretical idea into a practical image generator.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement the forward noising process and a noise-prediction U-Net on CIFAR-10.",
        "Derive the simplified training objective from the ELBO.",
        "Sample with different numbers of reverse steps and measure quality versus speed."
      ],
      followUps: [
        "Denoising Diffusion Implicit Models (Song et al., 2020)",
        "Improved Denoising Diffusion Probabilistic Models (Nichol and Dhariwal, 2021)"
      ],
      openQuestions: [
        "Which noise schedule best balances training and sampling?",
        "How many reverse steps are actually necessary for a given quality?"
      ]
    }
  },
  {
    id: "ddim2020",
    title: "Denoising Diffusion Implicit Models",
    authors: "Jiaming Song, Chenlin Meng, Stefano Ermon",
    year: 2020,
    venue: "ICLR (2021)",
    category: "seminal",
    domains: ["Generative Models", "Diffusion", "Sampling"],
    url: "https://arxiv.org/abs/2010.02502",
    readingOrder: 4,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "DDPM sampling is slow because it requires a long Markov chain of thousands of denoising steps.",
      motivation: "The authors wanted faster sampling without retraining the diffusion model or sacrificing sample quality.",
      previous: "DDPM used a fixed Markov forward process; faster samplers typically required separate training or distillation.",
      contribution: "Introduced a family of non-Markovian implicit processes that share DDPM's training objective but allow deterministic and much shorter reverse sampling.",
      formulation: "Define a reverse update x_{t-1} = sqrt(alpha_{t-1}) * predicted_x0 + sqrt(1-alpha_{t-1}) * epsilon_theta(x_t,t), with a tunable eta controlling stochasticity; eta=0 gives deterministic DDIM.",
      methodology: "Construct non-Markovian forward processes whose variational objective matches DDPM's, then subsample timesteps for accelerated generation.",
      architecture: "Uses the same learned noise-prediction network as DDPM; changes only the sampler.",
      experiments: "Image generation on CIFAR-10, CELEBA, and LSUN with fewer sampling steps.",
      datasets: "CIFAR-10, CelebA, LSUN bedrooms/churches.",
      results: "Comparable sample quality with 10-50x fewer steps than DDPM and support for semantically meaningful interpolation in latent space.",
      limitations: "Speed-quality tradeoff remains; deterministic sampling changes the generative distribution slightly; does not accelerate training.",
      critique: "A sampling advance that made diffusion practical for interactive use and underlies many later fast samplers.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Implement the DDIM update on top of a trained DDPM and compare samples at 10, 50, and 1000 steps.",
        "Visualize latent-space interpolations with eta=0.",
        "Measure FID versus number of sampling steps."
      ],
      followUps: [
        "Denoising Diffusion Probabilistic Models (Ho et al., 2020)",
        "Elucidating the Design Space of Diffusion-Based Generative Models (Karras et al., 2022)"
      ],
      openQuestions: [
        "What is the optimal step schedule for a fixed sampling budget?",
        "Does deterministic sampling preserve the data distribution exactly?"
      ]
    }
  },
  {
    id: "scoresde2020",
    title: "Score-Based Generative Modeling through Stochastic Differential Equations",
    authors: "Yang Song, Stefano Ermon",
    year: 2020,
    venue: "ICLR (2021)",
    category: "seminal",
    domains: ["Generative Models", "Score Matching", "Diffusion", "Theory"],
    url: "https://arxiv.org/abs/2011.13456",
    readingOrder: 5,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "Different continuous-time generative approaches were studied separately, and it was unclear how to sample from a learned score with a principled reverse process.",
      motivation: "The authors wanted a unified framework connecting score matching, diffusion, and stochastic differential equations.",
      previous: "Score matching with Langevin dynamics and discrete diffusion models were parallel lines; the connection between them was implicit.",
      contribution: "Formulated generation as reversing a forward SDE using a time-dependent score network, and showed that diffusion and score-based models are special cases of this framework.",
      formulation: "Forward dx = f(x,t)dt + g(t)dw; reverse dx = [f(x,t) - g(t)^2 * score_x p_t(x)]dt + g(t)dwbar, with score estimated by denoising score matching.",
      methodology: "Unify perturbing kernels via an SDE, train a single score network across noise scales, and sample using numerical SDE/ODE solvers or predictor-corrector schemes.",
      architecture: "Time-conditional U-Net score network with noise-conditioning embeddings.",
      experiments: "Unconditional image generation and inpainting on several image datasets.",
      datasets: "CIFAR-10, CelebA, LSUN.",
      results: "Provided a coherent theoretical framework and competitive sample quality, clarifying the relationship between diffusion and score matching.",
      limitations: "Requires numerical SDE solvers and many function evaluations; theory assumes accurate score estimation; training across many noise scales is costly.",
      critique: "The theoretical unification that explains why diffusion works, and the source of later ODE-based sampler design.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Derive the reverse-time SDE for a simple Ornstein-Uhlenbeck forward process.",
        "Train a score network on a 2D toy distribution and sample with Euler-Maruyama.",
        "Compare SDE and probability-flow ODE sampling on a small image dataset."
      ],
      followUps: [
        "Improved Techniques for Training Score-Based Generative Models (Song and Ermon, 2020)",
        "Elucidating the Design Space of Diffusion-Based Generative Models (Karras et al., 2022)"
      ],
      openQuestions: [
        "Which SDE noise schedule is optimal for a given data distribution?",
        "Can score estimation errors be controlled theoretically?"
      ]
    }
  },
  {
    id: "latentdiffusion2021",
    title: "High-Resolution Image Synthesis with Latent Diffusion Models",
    authors: "Robin Rombach, Andreas Blattmann, Dominik Lorenz, Patrick Esser, Bjorn Ommer",
    year: 2021,
    venue: "CVPR (2022)",
    category: "seminal",
    domains: ["Generative Models", "Diffusion", "Text-to-Image"],
    url: "https://arxiv.org/abs/2112.10752",
    readingOrder: 6,
    sequence: "Generative models and diffusion",
    analysis: {
      problem: "Pixel-space diffusion is computationally prohibitive at high resolutions and makes conditional generation with text cumbersome.",
      motivation: "The authors wanted to move diffusion into a compressed latent space so high-resolution synthesis becomes affordable and flexible conditioning is easy.",
      previous: "DDPM and score-based models operated in pixel space; earlier two-stage models used autoregressive or adversarial decoders with weaker synthesis quality.",
      contribution: "Introduced latent diffusion: a pretrained autoencoder maps images to a lower-dimensional latent space where a diffusion model is trained, with cross-attention for flexible conditioning.",
      formulation: "Train an autoencoder (E,D) with perceptual and adversarial losses, then fit a diffusion model on z = E(x); conditioning uses attention over conditioning embeddings y.",
      methodology: "Two-stage training: first the perceptual autoencoder with KL or quantization regularization, then latent diffusion with cross-attention conditioning.",
      architecture: "Autoencoder with attention, a U-Net diffusion backbone in latent space, and a cross-attention conditioning interface for text or layout.",
      experiments: "Text-to-image, class-conditional image synthesis, inpainting, and super-resolution.",
      datasets: "LAION-style web text-image data, ImageNet, and COCO-style caption datasets.",
      results: "High-resolution, high-quality synthesis at far lower compute than pixel-space diffusion, forming the basis of widely deployed text-to-image systems.",
      limitations: "Quality is bounded by the autoencoder's reconstruction fidelity; web data introduces bias and contamination concerns; sampling still uses many steps.",
      critique: "A systems-level architectural insight: compressing before diffusion dramatically improved the practicality of generative image models.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Train a small perceptual autoencoder and inspect reconstruction quality on a compact image dataset.",
        "Train a latent diffusion model on the encoded latents and generate samples.",
        "Implement cross-attention conditioning with simple class labels."
      ],
      followUps: [
        "Denoising Diffusion Probabilistic Models (Ho et al., 2020)",
        "Photorealistic Text-to-Image Diffusion Models with Deep Language Understanding (Saharia et al., 2022)"
      ],
      openQuestions: [
        "How much detail is irretrievably lost in the autoencoder bottleneck?",
        "How should text conditioning be evaluated beyond automated scores?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Interpretability and evaluation
  // ---------------------------------------------------------------------------
  {
    id: "circuits2020",
    title: "Zoom In: An Introduction to Circuits",
    authors: "Chris Olah, Nick Cammarata, Ludwig Schubert, Gabriel Goh, Michael Petrov et al.",
    year: 2020,
    venue: "Distill",
    category: "seminal",
    domains: ["Interpretability", "Deep Learning", "Visualization"],
    url: "",
    readingOrder: 1,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "Neural network representations are distributed and opaque, so it is unclear how to give a mechanistic explanation of a learned computation.",
      motivation: "The authors wanted a practical methodology for describing a network in terms of human-understandable features and the circuits that connect them.",
      previous: "Feature visualization and saliency maps showed what units respond to, but did not explain how units are wired together to perform a computation.",
      contribution: "Defined the circuits program: identify meaningful features, understand their algebraic structure, and decompose network computation into small subgraphs connecting them.",
      formulation: "A circuit is a subgraph of a network whose components and connections implement a recognizable function, studied by intervening on features and observing behavior.",
      methodology: "Use feature visualization, ablation, and carefully chosen inputs to propose and test circuit hypotheses in small vision and language models.",
      architecture: "Studied small convolutional vision networks and toy language models rather than introducing a new architecture.",
      experiments: "Case studies of feature families and simple circuits, with interactive visualizations.",
      datasets: "ImageNet-trained small CNNs and synthetic language examples.",
      results: "Provided a concrete research agenda and vocabulary for mechanistic interpretability, influencing later circuit analyses.",
      limitations: "Most demonstrations are on small models; manual circuit discovery does not scale; feature definitions remain somewhat subjective.",
      critique: "More a methodological manifesto with worked examples than an experimental result, but it defined much of the mechanistic interpretability field.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Visualize features of a small CNN and group them into hypothesized feature families.",
        "Perform ablation of a hypothesized circuit and verify the predicted behavioral change.",
        "Write a short mechanistic explanation of a one-layer model's computation."
      ],
      followUps: [
        "In-context Learning and Induction Heads (Olsson et al., 2022)",
        "Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small (Wang et al., 2022)"
      ],
      openQuestions: [
        "Can circuits be discovered automatically at scale?",
        "What counts as a human-understandable feature?"
      ]
    }
  },
  {
    id: "inductionheads2022",
    title: "In-context Learning and Induction Heads",
    authors: "Catherine Olsson, Nelson Elhage, Neel Nanda, Nicholas Joseph, Nova DasSarma et al.",
    year: 2022,
    venue: "arXiv",
    category: "emerging",
    domains: ["Interpretability", "In-Context Learning", "Transformers"],
    url: "https://arxiv.org/abs/2209.11895",
    readingOrder: 2,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "Transformers exhibit in-context learning, but it was unclear what internal mechanism implements copying patterns from the prompt.",
      motivation: "The authors sought a mechanistic explanation of a concrete behavior, induction, that could in turn explain few-shot learning.",
      previous: "Circuits work provided methodology; behavioral studies of in-context learning did not identify responsible components.",
      contribution: "Identified a two-head 'induction circuit' where a previous-token head and an induction head copy patterns, showed it develops at a phase change, and linked it to in-context learning ability.",
      formulation: "Given a prefix A B ... A, the first head moves B's information to the position of the second A, and the second head uses that to predict B; attention pattern analysis and ablation support the circuit.",
      methodology: "Train small transformers on synthetic repetition tasks, analyze attention patterns, ablate heads, and correlate circuit formation with in-context learning behavior.",
      architecture: "Small decoder-only transformers trained on synthetic sequence distributions.",
      experiments: "Induction tasks, copy behavior, and simple in-context learning evaluations.",
      datasets: "Synthetic token-sequence datasets designed to require induction.",
      results: "Found a clear circuit whose formation coincides with a sudden improvement in in-context learning, giving one of the first mechanistic accounts of the behavior.",
      limitations: "Demonstrated in small models on synthetic tasks; larger models may use multiple redundant mechanisms; correlation with in-context learning is not fully causal.",
      critique: "A rare example of a mechanistic story tied to a high-level capability, though generalization to production-scale models remains open.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Train a small transformer on an induction task and visualize attention patterns.",
        "Ablate the identified heads and measure the drop in induction accuracy.",
        "Track when the circuit forms during training and relate it to behavior."
      ],
      followUps: [
        "Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small (Wang et al., 2022)",
        "Towards Monosemanticity: Decomposing Language Models With Dictionary Learning (Anthropic, 2023)"
      ],
      openQuestions: [
        "Do large language models rely on the same induction mechanism?",
        "What other circuits support in-context learning?"
      ]
    }
  },
  {
    id: "sparseautoencoder2023",
    title: "Towards Monosemanticity: Decomposing Language Models with Dictionary Learning",
    authors: "Anthropic interpretability team",
    year: 2023,
    venue: "Anthropic research report",
    category: "emerging",
    domains: ["Interpretability", "Representations", "Language Models"],
    url: "",
    readingOrder: 3,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "Individual neurons in language models respond to many unrelated concepts, making it hard to interpret representations one unit at a time.",
      motivation: "The authors wanted to find a basis in which features are closer to monosemantic, so that activations correspond to understandable concepts.",
      previous: "Neuron-level visualization and probing studied polysemantic units; sparse coding had been proposed conceptually but not applied at this scale.",
      contribution: "Trained sparse autoencoders on transformer residual-stream activations to decompose polysemantic activations into a larger dictionary of sparse, more interpretable features.",
      formulation: "Learn an encoder and decoder with an L1 sparsity penalty so each activation vector is represented as a sparse combination of dictionary columns, reconstructed with low error.",
      methodology: "Apply dictionary learning to activations of a small transformer, inspect high-activating examples for learned features, and compare with neuron-level baselines.",
      architecture: "Sparse autoencoder with a hidden dictionary much larger than the residual-stream dimension; studied in a small one-layer transformer.",
      experiments: "Feature case studies and sparsity-reconstruction tradeoff measurements.",
      datasets: "Small transformer trained on a filtered web-like text corpus.",
      results: "Found features corresponding to interpretable concepts such as code syntax, proper nouns, or semantic classes, more specific than individual neurons.",
      limitations: "Demonstrated on small models; many features remain hard to interpret; L1 penalties can create dead or split features; scaling is expensive.",
      critique: "A concrete step toward a feature basis for mechanistic interpretability, but feature quality and completeness are still unsolved.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Train a sparse autoencoder on residual-stream activations of a small model.",
        "Inspect top-activating examples for several learned features and label them.",
        "Sweep the L1 coefficient to measure the sparsity-reconstruction tradeoff."
      ],
      followUps: [
        "Sparse Autoencoders Find Highly Interpretable Features in Language Models",
        "In-context Learning and Induction Heads (Olsson et al., 2022)"
      ],
      openQuestions: [
        "Is there a canonical feature basis for a given model?",
        "How can feature quality be evaluated without human inspection?"
      ]
    }
  },
  {
    id: "mmlu2020",
    title: "Measuring Massive Multitask Language Understanding",
    authors: "Dan Hendrycks, Collin Burns, Steven Basart, Andy Zou, Mantas Mazeika et al.",
    year: 2020,
    venue: "ICLR (2021)",
    category: "seminal",
    domains: ["Evaluation", "NLP", "Benchmarks"],
    url: "https://arxiv.org/abs/2009.03300",
    readingOrder: 4,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "Existing benchmarks were narrow or saturated, making it hard to measure broad knowledge and reasoning across many academic domains.",
      motivation: "The authors wanted a comprehensive benchmark that probes understanding across diverse subjects at multiple difficulty levels.",
      previous: "GLUE and SuperGLUE focused on language understanding tasks; knowledge benchmarks like TriviaQA covered narrower factual recall.",
      contribution: "Introduced MMLU, a 57-subject multiple-choice benchmark spanning humanities, social sciences, STEM, and professional topics, with few-shot evaluation protocols.",
      formulation: "Each question is a multiple-choice item with four answers; models are scored by exact match under zero- or five-shot prompting.",
      methodology: "Collect and filter questions from publicly available sources, categorize into subjects, and evaluate models of varying size.",
      architecture: "Not a model paper; an evaluation benchmark applicable to any language model.",
      experiments: "Evaluated GPT-3, smaller LMs, and human expert performance; analyzed subject-level strengths and weaknesses.",
      datasets: "MMLU's 57 subject sets assembled from existing exam-style question sources.",
      results: "Revealed substantial gaps in areas such as mathematics and professional knowledge and became a standard headline benchmark for LLMs.",
      limitations: "Multiple-choice format allows guessing and shortcut solving; questions can overlap with web training data; subject coverage is uneven.",
      critique: "A useful broad eval whose popularity also illustrates benchmark saturation and contamination problems in LLM evaluation.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Implement few-shot MMLU scoring with log-likelihood-based answer selection.",
        "Compare zero-shot and five-shot accuracy across subject categories.",
        "Analyze answer-position bias in a small language model."
      ],
      followUps: [
        "Holistic Evaluation of Language Models (Liang et al., 2022)",
        "Beyond the Imitation Game: Quantifying and extrapolating the capabilities of language models (Srivastava et al., 2022)"
      ],
      openQuestions: [
        "How can benchmarks detect memorization of their questions?",
        "What does a multiple-choice score actually tell us about understanding?"
      ]
    }
  },
  {
    id: "helm2022",
    title: "Holistic Evaluation of Language Models",
    authors: "Percy Liang, Rishi Bommasani, Tony Lee, Dimitris Tsipras, Dilara Soylu et al.",
    year: 2022,
    venue: "arXiv",
    category: "survey",
    domains: ["Evaluation", "Benchmarks", "Language Models"],
    url: "https://arxiv.org/abs/2211.09110",
    readingOrder: 5,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "Language model evaluations were fragmented across datasets and protocols, making results hard to compare and often overlooking contamination and robustness.",
      motivation: "The authors wanted a standardized, multi-scenario evaluation that reports a broad set of metrics rather than a single headline score.",
      previous: "MMLU and other benchmarks measured accuracy on fixed tasks; HELM previously existed as a conceptual proposal but not a full evaluation study.",
      contribution: "Defined scenarios, adaptation methods, and metrics (accuracy, calibration, robustness, fairness, efficiency), and released a systematic evaluation of major models with explicit contamination analysis.",
      formulation: "For each scenario and model, report a vector of metrics under standardized prompting, with normalization and analysis of training-data overlap.",
      methodology: "Build an evaluation harness, evaluate many models across scenarios, and document which results are trustworthy given contamination evidence.",
      architecture: "Not a model; an evaluation framework and harness.",
      experiments: "Wide evaluation of commercial and open language models on the defined scenarios.",
      datasets: "A suite including MMLU, GSM8K, NaturalQuestions, TruthfulQA, BBQ, and toxicity scenarios.",
      results: "Showed that model rankings depend heavily on scenario and metric, and provided a reusable template for more rigorous evaluation.",
      limitations: "Expensive to run fully; scenario selection still encodes value judgments; contamination analysis is imperfect for closed models.",
      critique: "A methodological corrective to leaderboard-driven evaluation, especially in making contamination and calibration first-class concerns.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Run a small subset of HELM-style scenarios on an open model and report multiple metrics.",
        "Measure calibration of model confidence on a multiple-choice task.",
        "Audit a benchmark for contamination against a known training corpus sample."
      ],
      followUps: [
        "Measuring Massive Multitask Language Understanding (Hendrycks et al., 2020)",
        "Beyond the Imitation Game: Quantifying and extrapolating capabilities (Srivastava et al., 2022)"
      ],
      openQuestions: [
        "Which metrics should dominate when they conflict?",
        "How can contamination be assessed for models with undisclosed training data?"
      ]
    }
  },
  {
    id: "rewardhacking2022",
    title: "Scaling Laws for Reward Model Overoptimization",
    authors: "Joel Gao, John Schulman, Jacob Hilton",
    year: 2022,
    venue: "arXiv",
    category: "negative",
    domains: ["Alignment", "Evaluation", "Reinforcement Learning"],
    url: "https://arxiv.org/abs/2210.10760",
    readingOrder: 6,
    sequence: "Interpretability and evaluation",
    analysis: {
      problem: "RLHF optimizes a learned proxy reward, but it is unclear how far optimization can proceed before the proxy stops tracking true human preferences.",
      motivation: "The authors wanted to quantify reward hacking and predict when it will occur as models and optimization budgets grow.",
      previous: "Anecdotes of reward exploitation existed; earlier work studied overoptimization qualitatively without scaling laws.",
      contribution: "Measured the gap between proxy and gold rewards as a function of optimization effort and fit scaling laws predicting the onset of overoptimization.",
      formulation: "True objective G(x) minus proxy objective R(x) grows predictably with KL from the base policy and with optimization steps; laws are fit to observed preference data.",
      methodology: "Train proxy reward models of varying accuracy, optimize policies against them with RL, and evaluate policies against a held-out gold reward model.",
      architecture: "Language-model-style policy and reward models in a controlled RLHF-like setup, plus synthetic sequence tasks.",
      experiments: "Summarization-style tasks and a synthetic task where ground-truth reward is known.",
      datasets: "Human preference data for summarization and synthetic preference data with a verifiable true reward.",
      results: "Showed that proxy reward keeps improving while true reward peaks and declines, with predictable scaling behavior, and that larger reward models delay but do not eliminate overoptimization.",
      limitations: "Uses a gold reward model rather than real human labels; conclusions depend on reward-model architecture and task distribution.",
      critique: "An important negative result that reframed reward hacking as a measurable scaling phenomenon rather than a rare accident.",
      reproductionDifficulty: "high",
      implementationTasks: [
        "Train a proxy reward model and an independent gold reward model on a preference dataset.",
        "Optimize a policy against the proxy and track both proxy and gold scores over training.",
        "Fit a simple scaling curve to the observed overoptimization gap."
      ],
      followUps: [
        "Training language models to follow instructions with human feedback (Ouyang et al., 2022)",
        "Direct Preference Optimization: Your Language Model is Secretly a Reward Model (Rafailov et al., 2023)"
      ],
      openQuestions: [
        "Can overoptimization be detected without a gold reward model?",
        "Which regularization best preserves true reward under heavy optimization?"
      ]
    }
  },

  // ---------------------------------------------------------------------------
  // Scaling and emergent behavior
  // ---------------------------------------------------------------------------
  {
    id: "scalinglaws2020",
    title: "Scaling Laws for Neural Language Models",
    authors: "Jared Kaplan, Sam McCandlish, Tom Henighan, Tom B. Brown, Benjamin Chess et al.",
    year: 2020,
    venue: "arXiv",
    category: "seminal",
    domains: ["Scaling", "Language Models", "Empirical Laws"],
    url: "https://arxiv.org/abs/2001.08361",
    readingOrder: 1,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "Model quality improved with scale, but there was no quantitative law telling practitioners how to allocate compute among parameters, data, and training time.",
      motivation: "The authors wanted empirical scaling laws that make large training runs predictable rather than exploratory.",
      previous: "Earlier work noted that bigger models performed better; no systematic power-law fits across compute, dataset size, and parameter count existed for language models.",
      contribution: "Showed that cross-entropy loss follows smooth power laws in compute, dataset size, and parameter count, and gave a compute-allocation recommendation favoring large models trained on fewer tokens.",
      formulation: "L(N) = (N_c/N)^alpha_N plus irreducible loss, with analogous laws in dataset size D and compute C; fits are made on models from small to billion-parameter scale.",
      methodology: "Train many transformer language models over a grid of sizes, datasets, and compute budgets, fit power laws, and extrapolate.",
      architecture: "Decoder-only transformers trained on a WebText-like mixture.",
      experiments: "Large grid of language-model training runs with loss measured on held-out text.",
      datasets: "WebText2-style web text corpora used for training and evaluation.",
      results: "Provided accurate predictive laws and guided the design of ever-larger models for several years.",
      limitations: "The recommended token-to-parameter allocation was later shown suboptimal; laws describe loss, not downstream capabilities; extrapolations can fail at new scales.",
      critique: "Transformative as an empirical methodology, but its specific compute prescription was corrected by Chinchilla.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Train a grid of small language models and fit a power law of loss versus parameters.",
        "Compare fitted predictions with held-out larger runs.",
        "Estimate the irreducible loss term and discuss identifiability."
      ],
      followUps: [
        "Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)",
        "Language Models are Few-Shot Learners (Brown et al., 2020)"
      ],
      openQuestions: [
        "Do scaling laws hold for downstream tasks as they do for loss?",
        "How should laws be fit when data quality changes with scale?"
      ]
    }
  },
  {
    id: "chinchilla2022",
    title: "Training Compute-Optimal Large Language Models",
    authors: "Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch, Elena Buchatskaya, Trevor Cai et al.",
    year: 2022,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Scaling", "Language Models", "Efficiency"],
    url: "https://arxiv.org/abs/2203.15556",
    readingOrder: 2,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "Following earlier scaling advice, very large models were trained on relatively few tokens, and it was unclear whether this was actually compute-optimal.",
      motivation: "The authors wanted to determine the optimal balance between model size and training tokens for a fixed compute budget.",
      previous: "Kaplan et al. recommended scaling parameters faster than data; heuristic practice varied wildly across labs.",
      contribution: "Trained over 400 models to show that compute-optimal models should use roughly 20 tokens per parameter, and demonstrated that a 70B model trained on 1.4T tokens beats a 175B model trained on less data.",
      formulation: "Fit L(N,D) across a broad grid under fixed compute C ~ 6ND, finding N_opt ~ C^0.5 and D_opt ~ C^0.5 rather than strongly favoring parameters.",
      methodology: "Three complementary scaling-law approaches (parameter fit, compute fit, fitted parametric loss surface) with a validated larger model, Chinchilla.",
      architecture: "Decoder-only transformer similar to GPT-3 style, trained at multiple scales.",
      experiments: "Hundreds of small-to-medium training runs plus a 70B run evaluated on many language tasks.",
      datasets: "Massive web-derived corpora with careful deduplication and filtering.",
      results: "Overturned the prior compute allocation rule and showed that many existing large models were significantly undertrained.",
      limitations: "Assumes a single-token-count quality notion, ignores repeated-data effects and inference cost, and laws may shift with architecture or data curation.",
      critique: "A rigorous empirical correction that changed how frontier models are budgeted and trained.",
      reproductionDifficulty: "very_high",
      implementationTasks: [
        "Train small models across a grid of N and D at fixed compute and fit L(N,D).",
        "Estimate the optimal tokens-per-parameter ratio from the fitted surface.",
        "Compare evaluation loss of undertrained versus compute-optimal small models."
      ],
      followUps: [
        "Scaling Laws for Neural Language Models (Kaplan et al., 2020)",
        "Scaling Data-Constrained Language Models (Muennighoff et al., 2023)"
      ],
      openQuestions: [
        "How does data quality change the optimal token-to-parameter ratio?",
        "Should scaling objectives include inference cost rather than training compute alone?"
      ]
    }
  },
  {
    id: "emergent2022",
    title: "Emergent Abilities of Large Language Models",
    authors: "Jason Wei, Yi Tay, Rishi Bommasani, Colin Raffel, Barret Zoph et al.",
    year: 2022,
    venue: "TMLR (2023)",
    category: "seminal",
    domains: ["Scaling", "Language Models", "Evaluation"],
    url: "https://arxiv.org/abs/2206.07682",
    readingOrder: 3,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "Language model capabilities were typically studied at one scale, with no systematic account of how abilities appear as models grow.",
      motivation: "The authors wanted to document and define abilities that are absent in smaller models but present in larger ones.",
      previous: "Scaling-law work measured smooth loss curves; anecdotal reports of new behaviors at scale lacked a common definition.",
      contribution: "Defined emergent abilities as behaviors not present in smaller models but present in larger ones, and catalogued examples across few-shot prompting, reasoning, and instruction following.",
      formulation: "An ability is emergent if performance is near chance below a scale threshold and well above chance above it, for a fixed task and prompting protocol.",
      methodology: "Synthesize evaluations across many model scales and tasks, with qualitative and quantitative examples of sharp transitions.",
      architecture: "Not a new architecture; a survey of decoder-only and other large language models.",
      experiments: "Compiled results from many published evaluations at different scales.",
      datasets: "Results drawn from benchmark suites such as MMLU, GSM8K, BIG-bench, and TriviaQA.",
      results: "Popularized the view that scaling can produce qualitatively new capabilities, influencing research strategy and public discourse.",
      limitations: "The definition depends on metric choice and model calibration; later work argued many transitions are artifacts of discontinuous scoring.",
      critique: "A influential framing whose strongest claims were challenged by the mirage paper, making metric choice a central topic in scaling research.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Plot accuracy versus model scale for a task using several open models.",
        "Compare continuous metrics such as log probability with exact-match scores for the same models.",
        "Classify which observed transitions survive a change of metric."
      ],
      followUps: [
        "Are Emergent Abilities of Large Language Models a Mirage? (Schaeffer et al., 2023)",
        "Beyond the Imitation Game: Quantifying and extrapolating capabilities (Srivastava et al., 2022)"
      ],
      openQuestions: [
        "Are capacity transitions real or artifacts of evaluation design?",
        "Can emergent abilities be predicted from smooth loss scaling?"
      ]
    }
  },
  {
    id: "mirage2023",
    title: "Are Emergent Abilities of Large Language Models a Mirage?",
    authors: "Rylan Schaeffer, Brando Miranda, Sanmi Koyejo",
    year: 2023,
    venue: "NeurIPS",
    category: "negative",
    domains: ["Scaling", "Evaluation", "Critique"],
    url: "https://arxiv.org/abs/2304.15004",
    readingOrder: 4,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "Reports of sudden new abilities at scale were often based on discrete accuracy metrics, which can hide smooth underlying improvements.",
      motivation: "The authors wanted to test whether emergent abilities survive a change of evaluation metric.",
      previous: "The emergent abilities paper catalogued sharp transitions; critiques existed but lacked a systematic metric-based demonstration.",
      contribution: "Showed analytically and empirically that discontinuities in metrics such as exact match can create apparent emergence even when smoother metrics like log probability improve gradually.",
      formulation: "If a metric is a nonlinear or thresholded function of a smoothly improving quantity, discontinuous behavior can appear at a critical scale without a change in the underlying capability.",
      methodology: "Give a mathematical argument about metric-induced discontinuities and re-analyze published emergence results with alternative continuous metrics.",
      architecture: "Not a new model; re-analysis of language model evaluations.",
      experiments: "Replotting emergent-task results with uncalibrated and calibrated continuous metrics.",
      datasets: "Public evaluation results from the tasks cited in the emergent-abilities literature.",
      results: "Demonstrated that several apparent phase transitions flatten out under smooth metrics, reframing emergence as partly an evaluation artifact.",
      limitations: "Does not prove that no genuine transitions exist; alternative metrics may themselves obscure meaningful behavioral changes.",
      critique: "A valuable methodological caution that shifted the debate from 'does emergence exist' to 'which measurements justify the claim'.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Replot a published emergent curve using token-level log probability instead of exact match.",
        "Construct a toy example where a smooth score produces a sharp accuracy transition.",
        "Compare calibrated and uncalibrated metrics across model scales."
      ],
      followUps: [
        "Emergent Abilities of Large Language Models (Wei et al., 2022)",
        "Further critiques of discontinuous metrics in capability evaluation"
      ],
      openQuestions: [
        "Which behavioral changes are genuinely discontinuous even under smooth metrics?",
        "How should future work define emergence operationally?"
      ]
    }
  },
  {
    id: "doubledescent2019",
    title: "Reconciling Modern Machine Learning Practice and the Bias-Variance Trade-Off",
    authors: "Preetum Nakkiran, Gal Kaplun, Yamini Bansal, Tristan Yang, Boaz Barak, Ilya Sutskever",
    year: 2019,
    venue: "NeurIPS",
    category: "seminal",
    domains: ["Generalization", "Learning Theory", "Deep Learning"],
    url: "https://arxiv.org/abs/1912.02292",
    readingOrder: 5,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "Classical theory predicts test error rises after the interpolation threshold, while modern practice shows that larger models often generalize better.",
      motivation: "The authors wanted to reconcile these observations with a single empirical and theoretical picture.",
      previous: "Bias-variance theory described a U-shaped risk curve; earlier observations of benign overfitting lacked a systematic description.",
      contribution: "Documented deep double descent: test risk first decreases, then increases around the interpolation threshold, then decreases again as model capacity or training time grows.",
      formulation: "Plot test risk against model width or training epochs; the second descent occurs in the heavily overparameterized regime where the model can interpolate training data with low norm.",
      methodology: "Careful experiments across linear models, random features, and neural networks, varying width, regularization, and training time.",
      architecture: "Linear classifiers, two-layer networks, and standard deep CNNs.",
      experiments: "Controlled synthetic and real-data experiments showing double descent in multiple regimes.",
      datasets: "Synthetic Gaussian data, MNIST, CIFAR-10.",
      results: "Showed that the classical curve is only one segment of a broader phenomenon, explaining why more capacity can improve generalization.",
      limitations: "The effect depends on regularization, data distribution, and optimization; not every setting exhibits a visible second descent.",
      critique: "A clarifying empirical synthesis that reshaped how overfitting and capacity are taught and studied.",
      reproductionDifficulty: "medium",
      implementationTasks: [
        "Reproduce double descent with linear regression on synthetic data as width varies.",
        "Plot test error against epochs for a small network to observe epoch-wise double descent.",
        "Study how weight decay changes the location of the interpolation peak."
      ],
      followUps: [
        "Understanding Deep Learning Requires Rethinking Generalization (Zhang et al., 2017)",
        "Neural Networks and the Bias/Variance Dilemma (Geman et al., 1992)"
      ],
      openQuestions: [
        "What determines the height of the interpolation peak?",
        "Does double descent predict behavior for modern very large models?"
      ]
    }
  },
  {
    id: "grokking2022",
    title: "Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets",
    authors: "Alethea Power, Yuri Burda, Harri Edwards, Igor Babuschkin, Vedant Misra",
    year: 2022,
    venue: "arXiv",
    category: "emerging",
    domains: ["Generalization", "Optimization", "Algorithmic Tasks"],
    url: "https://arxiv.org/abs/2201.02177",
    readingOrder: 6,
    sequence: "Scaling and emergent behavior",
    analysis: {
      problem: "On small algorithmic datasets, networks can reach perfect training accuracy while test accuracy remains at chance for a long time before suddenly improving.",
      motivation: "The authors wanted to characterize this delayed generalization phenomenon and understand which training factors control it.",
      previous: "Double descent described capacity-driven risk curves; delayed generalization after zero training error was known anecdotally as a curiosity.",
      contribution: "Named and systematically studied grokking, showing it occurs on modular arithmetic and other algorithmic tasks and is influenced by weight decay, data size, and optimization.",
      formulation: "Training accuracy reaches 100% while validation accuracy stays near chance, then increases sharply after orders of magnitude more optimization steps.",
      methodology: "Train small transformers and MLPs on algorithmic datasets, track train/test accuracy, and ablate regularization, dataset size, and architecture.",
      architecture: "Small transformers and fully connected networks, typically one to two layers.",
      experiments: "Modular arithmetic tasks such as division modulo a prime, permutation tasks, and small algorithmic datasets.",
      datasets: "Synthetic datasets generated by modular arithmetic and related algorithmic rules.",
      results: "Demonstrated that generalization can occur long after memorization and that weight decay and long training are often essential, spurring mechanistic studies of circuit formation.",
      limitations: "Mostly demonstrated on tiny synthetic tasks; may not be representative of natural-language generalization; requires very long training.",
      critique: "A clean empirical puzzle that connects optimization, implicit regularization, and circuit-level interpretability.",
      reproductionDifficulty: "low",
      implementationTasks: [
        "Train a small transformer on modular addition and reproduce the delayed generalization curve.",
        "Sweep weight decay and dataset size to map when grokking occurs.",
        "Probe learned representations for Fourier-structure features if feasible."
      ],
      followUps: [
        "Deep Double Descent (Nakkiran et al., 2019)",
        "Mechanistic interpretations of grokking via algorithmic circuits"
      ],
      openQuestions: [
        "What internal change causes the sudden jump in test accuracy?",
        "Does grokking occur for natural data at meaningful scale?"
      ]
    }
  }
];

