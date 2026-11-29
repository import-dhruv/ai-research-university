import type { Difficulty } from "@/lib/types";

export interface OssRepo {
  id: string;
  name: string;
  owner: string;
  url: string;
  area: string;
  language: string;
  difficulty: Difficulty;
  why: string;
  contributions: string[];
  skills: string[];
  firstSteps: string[];
  deliverable: string;
  license: string;
  tags: string[];
}

/** Real, actively maintained repositories selected for research-engineering value. */
const ROWS: [string, string, string, string, Difficulty, string][] = [
  ["pytorch", "pytorch", "PyTorch core autograd, distributed and compiler stack", "Python/C++", "advanced", "Core tensor and autograd engine behind most AI research."],
  ["tensorflow", "tensorflow", "TensorFlow core and XLA compiler", "C++/Python", "advanced", "Large-scale production ML with a mature compiler and serving ecosystem."],
  ["jax", "jax-ml", "Autodiff and XLA transformations for NumPy-style code", "Python/C++", "advanced", "The reference implementation of composable transformations for research."],
  ["flax", "google-deepmind", "Neural network library for JAX", "Python", "intermediate", "Clean functional model definitions widely used in research."],
  ["optax", "google-deepmind", "Gradient processing and optimization for JAX", "Python", "intermediate", "Reference implementations of optimizers and loss transformations."],
  ["haiku", "google-deepmind", "Library for building neural networks in JAX", "Python", "intermediate", "Object-oriented model API with transparent parameter handling."],
  ["chex", "google-deepmind", "Testing utilities for JAX code", "Python", "foundational", "Excellent first contribution target with rigorous numerical assertions."],
  ["transformers", "huggingface", "Transformer models and pretraining utilities", "Python", "intermediate", "The de facto model hub; contributions reach thousands of researchers."],
  ["datasets", "huggingface", "Dataset loading and preprocessing library", "Python", "foundational", "Add or fix dataset loaders and documentation with clear acceptance tests."],
  ["tokenizers", "huggingface", "Fast BPE/WordPiece/unigram tokenizers", "Rust/Python", "advanced", "Low-level tokenizer implementation with measurable throughput gains."],
  ["diffusers", "huggingface", "Diffusion model pipelines and schedulers", "Python", "intermediate", "Reference implementations of DDPM, DDIM, score and flow-based generation."],
  ["accelerate", "huggingface", "Unified distributed training API", "Python", "intermediate", "Abstracts data/tensor/pipeline parallelism behind one interface."],
  ["peft", "huggingface", "Parameter-efficient fine-tuning methods", "Python", "intermediate", "LoRA, QLoRA, prefix tuning and adapters in one library."],
  ["trl", "huggingface", "Transformer reinforcement learning from human feedback", "Python", "advanced", "Reference SFT, reward modeling, PPO, DPO and GRPO pipelines."],
  ["evaluate", "huggingface", "Evaluation metric loading and computation", "Python", "foundational", "Contribute metrics and reproducibility checks used across benchmarks."],
  ["bitsandbytes", "TimDettmers", "Quantized optimizers and 8-bit matrix multiplication", "CUDA/Python", "advanced", "Memory-efficient training kernels with real performance impact."],
  ["lm-evaluation-harness", "EleutherAI", "Standardized language model evaluation harness", "Python", "intermediate", "Add tasks and investigate benchmark validity and contamination."],
  ["vllm", "vllm-project", "High-throughput LLM serving with PagedAttention", "Python/CUDA", "advanced", "Production inference engine with deep kernel and scheduler work."],
  ["sglang", "sgl-project", "Structured language model program runtime", "Python/CUDA", "advanced", "RadixAttention, constrained decoding and agent-facing serving."],
  ["flash-attention", "Dao-AILab", "Memory-efficient exact attention kernels", "CUDA", "research", "Canonical tiled attention implementation — ideal kernel research target."],
  ["triton", "triton-lang", "Python DSL for GPU kernels", "Python/C++", "advanced", "Write and benchmark kernels with an accessible programming model."],
  ["cutlass", "NVIDIA", "Templates for high-performance GEMM and convolutions", "C++/CUDA", "advanced", "Reference CUDA kernel templates and performance tuning."],
  ["TensorRT-LLM", "NVIDIA", "Optimized LLM inference kernels and graph building", "C++/Python", "advanced", "Quantization, kernels and serving optimizations at production scale."],
  ["DeepSpeed", "microsoft", "ZeRO, MoE and large-scale training system", "Python/C++", "advanced", "Memory optimizations and distributed training strategies."],
  ["Megatron-LM", "NVIDIA", "Tensor/pipeline parallel transformer training", "Python", "research", "Reference implementation of large-scale model parallelism."],
  ["torchtitan", "pytorch", "Native PyTorch large-model training", "Python", "advanced", "Clean research-oriented pretraining with parallelism composability."],
  ["xformers", "facebookresearch", "Composable transformer components and efficient attention", "Python/CUDA", "advanced", "Many attention variants with benchmarks and memory-efficient kernels."],
  ["fairseq", "facebookresearch", "Sequence modeling research toolkit", "Python", "intermediate", "Classic seq2seq, translation and language-modeling implementations."],
  ["gpt-neox", "EleutherAI", "Large autoregressive model training", "Python", "advanced", "Distributed pretraining with rich configuration and data pipelines."],
  ["olmo", "allenai", "Fully open language model and training code", "Python", "advanced", "Open data, checkpoints and training logs for reproducible LLM science."],
  ["dolma", "allenai", "Large-scale text data preparation toolkit", "Python", "intermediate", "Deduplication, filtering and mixture construction for pretraining."],
  ["litgpt", "Lightning-AI", "Minimal GPT implementation and fine-tuning", "Python", "foundational", "Small, readable codebase ideal for first research contributions."],
  ["llama.cpp", "ggml-org", "Inference of quantized LLMs on CPU and GPU", "C++", "advanced", "Wide hardware support and quantization research opportunities."],
  ["ggml", "ggml-org", "Tensor library for efficient inference", "C", "advanced", "Low-level tensor ops and quantization kernels."],
  ["ollama", "ollama", "Local model runtime and distribution", "Go", "intermediate", "Serving, model packaging and hardware backends."],
  ["openai-agents-python", "openai", "Agent SDK with tools and handoffs", "Python", "intermediate", "Tool calling, tracing and reliability patterns for agents."],
  ["langgraph", "langchain-ai", "Stateful agent workflows and graphs", "Python", "intermediate", "Graph-based agent orchestration with durable state."],
  ["langchain", "langchain-ai", "Framework for LLM applications and tools", "Python", "intermediate", "Large integration surface with many well-scoped first issues."],
  ["autogen", "microsoft", "Multi-agent conversation framework", "Python", "intermediate", "Agent communication protocols and evaluation hooks."],
  ["crewAI", "crewAIInc", "Role-based multi-agent automation", "Python", "foundational", "Accessible agent orchestration with docs and example contributions."],
  ["numpy", "numpy", "Array computing and linear algebra foundations", "Python/C", "foundational", "Core numerical array library where correctness and performance both matter."],
  ["scipy", "scipy", "Scientific algorithms: optimization, integration, sparse matrices", "Python/C/Fortran", "intermediate", "Reference implementations of algorithms used throughout ML research."],
  ["pandas", "pandas-dev", "Tabular data structures and analysis", "Python/Cython", "foundational", "Data preparation and experiment bookkeeping in most ML workflows."],
  ["sympy", "sympy", "Symbolic mathematics in Python", "Python", "intermediate", "Useful for deriving and checking the algebra inside research notes."],
  ["cvxpy", "cvxpy", "Convex optimization modeling language", "Python/C++", "advanced", "Express and solve convex problems; excellent for optimization research."],
  ["networkx", "networkx", "Graph algorithms and data structures", "Python", "foundational", "Graph experiments and preprocessing for GNN research."],
  ["scikit-learn", "scikit-learn", "Classical ML algorithms and evaluation utilities", "Python/Cython", "intermediate", "Reference implementations with strict API and documentation standards."],
  ["xgboost", "dmlc", "Scalable gradient boosting", "C++/Python", "advanced", "Production tree boosting with rich research-facing parameters."],
  ["lightgbm", "microsoft", "Histogram-based gradient boosting", "C++/Python", "advanced", "Efficient large-scale boosting with many tuning opportunities."],
  ["catboost", "catboost", "Boosting with categorical features", "C++/Python", "advanced", "Ordered boosting and categorical handling research."],
  ["shap", "shap", "Shapley-value explanations for models", "Python/C++", "intermediate", "Attribution methods with a large user base and correctness requirements."],
  ["lime", "marcotcr", "Local interpretable model-agnostic explanations", "Python", "foundational", "Small readable codebase for explanation-method experiments."],
  ["captum", "pytorch", "Interpretability library for PyTorch", "Python", "intermediate", "Attribution, perturbation and layer-conductance implementations."],
  ["transformer-lens", "TransformerLensOrg", "Mechanistic interpretability for GPT-style models", "Python", "advanced", "Hooked transformers, circuit analysis and activation patching tooling."],
  ["circuitsvis", "TransformerLensOrg", "Visualizations for interpretability research", "Python/TypeScript", "intermediate", "Frontend and backend work on attention visualizations."],
  ["sparse-autoencoders", "OpenAI", "Sparse autoencoder research for language models", "Python", "research", "Feature discovery and monosemanticity experiments."],
  ["garak", "leondz", "LLM vulnerability and red-team scanner", "Python", "intermediate", "Contribute probes for hallucination, injection and data leakage."],
  ["inspect-ai", "UKGovernmentBEIS", "Evaluation framework for AI safety research", "Python", "intermediate", "Tasks, scorers and solvers for rigorous model evaluation."],
  ["big-bench", "google", "Collaborative benchmark for language models", "Python", "foundational", "Add tasks with success criteria and contamination notes."],
  ["swebench", "SWE-bench", "Repository-level software engineering benchmark", "Python", "advanced", "Instance construction, evaluation harness and contamination control."],
  ["webarena", "web-arena-x", "Realistic web environment for agents", "Python/JS", "advanced", "Environment tasks, evaluation and reproducibility fixes."],
  ["agentbench", "OpenBMB", "Benchmark for LLM agents across environments", "Python", "intermediate", "Task integration and trajectory scoring."],
  ["minari", "Farama-Foundation", "Offline RL dataset ecosystem", "Python", "intermediate", "Dataset collection, validation and standardized splits."],
  ["gymnasium", "Farama-Foundation", "RL environment API and reference environments", "Python", "intermediate", "Environment implementations, wrappers and conformance tests."],
  ["pettingzoo", "Farama-Foundation", "Multi-agent RL environments", "Python", "intermediate", "MARL environments and API development."],
  ["stable-baselines3", "DLR-RM", "Reliable RL algorithm implementations", "Python", "intermediate", "Reference PPO, SAC, TD3, DQN with rigorous tests."],
  ["tianshou", "thu-ml", "Modular deep RL library", "Python", "intermediate", "Clean algorithm implementations with flexible training loops."],
  ["acme", "google-deepmind", "Research RL framework", "Python", "advanced", "Actor-learner distributed agents and reference implementations."],
  ["dqn_zoo", "google-deepmind", "Reference DQN agent implementations", "Python", "foundational", "Small readable baselines for RL reproduction studies."],
  ["dm_control", "google-deepmind", "Continuous control suite and physics bindings", "Python/C++", "advanced", "Physics-based tasks and observation/action wrappers."],
  ["brax", "google", "Differentiable physics for RL", "Python/JAX", "advanced", "Fast parallel simulation with gradient access."],
  ["mujoco", "google-deepmind", "Physics engine for robotics and RL", "C/Python", "advanced", "Simulation fidelity and API bindings research."],
  ["d4rl", "rail-berkeley", "Offline RL datasets and benchmarks", "Python", "intermediate", "Dataset normalization and evaluation protocol work."],
  ["spinningup", "openai", "Educational RL implementations and documentation", "Python", "foundational", "Clear algorithms and derivations for pedagogical contributions."],
  ["ray", "ray-project", "Distributed training and RL infrastructure", "Python/C++", "advanced", "Scaling, scheduling and fault-tolerance work."],
  ["optuna", "optuna", "Hyperparameter optimization framework", "Python", "intermediate", "Samplers, pruners and visualization for tuning studies."],
  ["nevergrad", "facebookresearch", "Derivative-free optimization platform", "Python", "advanced", "Optimizers and benchmarks for black-box research."],
  ["hydra", "facebookresearch", "Configuration composition for experiments", "Python", "foundational", "Reproducible configuration patterns for large sweeps."],
  ["wandb", "wandb", "Experiment tracking and visualization client", "Python", "intermediate", "Logging integrations and analysis views for research runs."],
  ["mlflow", "mlflow", "Experiment tracking and model registry", "Python", "intermediate", "Backend integrations and reproducibility metadata."],
  ["dvc", "iterative", "Data version control for ML projects", "Python", "intermediate", "Dataset and experiment versioning for reproducible research."],
  ["torchvision", "pytorch", "Vision models, transforms and datasets", "Python/C++", "intermediate", "Reference vision models and data transforms."],
  ["torchaudio", "pytorch", "Audio processing and ASR components", "Python/C++", "intermediate", "Transforms, codecs and model backends for speech research."],
  ["detectron2", "facebookresearch", "Object detection and segmentation platform", "Python/C++", "advanced", "Detection research with production-grade training infrastructure."],
  ["segment-anything", "facebookresearch", "Promptable image segmentation", "Python", "intermediate", "Segmentation model usage, export and downstream integrations."],
  ["sam2", "facebookresearch", "Promptable video segmentation", "Python", "advanced", "Video segmentation research and evaluation extensions."],
  ["dinov2", "facebookresearch", "Self-supervised vision transformers", "Python", "advanced", "Representation learning and downstream evaluation."],
  ["mae", "facebookresearch", "Masked autoencoder pretraining for vision", "Python", "intermediate", "Clean reproduction target for self-supervised vision."],
  ["mmdetection", "open-mmlab", "Detection toolbox with many architectures", "Python", "advanced", "Benchmark reproduction and modular detection components."],
  ["mmsegmentation", "open-mmlab", "Semantic segmentation toolbox", "Python", "advanced", "Segmentation models and evaluation protocols."],
  ["nerfstudio", "nerfstudio-project", "NeRF training and visualization framework", "Python", "advanced", "Novel view synthesis experiments and viewer tooling."],
  ["gsplat", "nerfstudio-project", "Gaussian-splatting rasterizer", "CUDA/Python", "research", "Fast differentiable rasterization with kernel-level optimization opportunities."],
  ["gaussian-splatting", "graphdeco-inria", "Original 3D Gaussian Splatting implementation", "CUDA/C++", "research", "Reference implementation for 3D reconstruction research."],
  ["opencv", "opencv", "Computer vision algorithms and image IO", "C++/Python", "advanced", "Classical vision primitives and performance improvements."],
  ["ultralytics", "ultralytics", "YOLO detection and segmentation toolkit", "Python", "intermediate", "Widely used detection models with many integration points."],
  ["whisper", "openai", "Robust speech recognition and transcription", "Python", "intermediate", "ASR decoding, language coverage and evaluation tooling."],
  ["whisper.cpp", "ggml-org", "C/C++ Whisper inference", "C++", "advanced", "Optimized CPU and edge inference with quantization work."],
  ["speechbrain", "speechbrain", "Speech processing toolkit", "Python", "intermediate", "ASR, TTS, speaker and enhancement recipes."],
  ["espnet", "espnet", "End-to-end speech processing toolkit", "Python", "advanced", "ASR/TTS recipes with reproducible evaluation."],
  ["kaldi", "kaldi-asr", "Classical speech recognition toolkit", "C++", "research", "Foundational ASR pipelines for comparison with neural methods."],
  ["librosa", "librosa", "Audio analysis and feature extraction", "Python", "foundational", "Spectrogram and MFCC implementations used in audio research."],
  ["asteroid", "asteroid-team", "Audio source separation toolkit", "Python", "intermediate", "Separation models and evaluation metrics."],
  ["torchmetrics", "Lightning-AI", "Model evaluation metrics for PyTorch", "Python", "foundational", "Add metrics with clear numerical and shape assertions."],
  ["pytorch-lightning", "Lightning-AI", "Training organization and reproducibility utilities", "Python", "intermediate", "Clean training loops with many extension hooks."],
  ["onnx", "onnx", "Open neural network exchange format", "C++/Python", "advanced", "Operator definitions and numerical consistency across frameworks."],
  ["onnxruntime", "microsoft", "Cross-platform inference engine", "C++/Python", "advanced", "Kernel optimizations and backend integrations."],
  ["tvm", "apache", "Machine learning compiler stack", "C++/Python", "research", "Operator scheduling and autotuning for heterogeneous hardware."],
  ["torchao", "pytorch", "Quantization and sparsity for PyTorch", "Python", "advanced", "Quantized training and inference kernels with measurable speedups."],
  ["executorch", "pytorch", "On-device model execution", "C++/Python", "advanced", "Edge deployment, backends and memory optimization."],
  ["liger-kernel", "linkedin", "Fused Triton kernels for transformer training", "Python/Triton", "advanced", "LayerNorm, RoPE and loss kernels with real throughput gains."],
  ["flash-linear-attention", "fla-org", "Efficient linear attention implementations", "Python/Triton", "research", "State-space and linear attention kernels for long contexts."],
  ["mamba", "state-spaces", "Selective state-space model implementation", "Python/CUDA", "research", "Sequence modeling alternative to attention with custom kernels."],
  ["unsloth", "unslothai", "Memory-efficient LLM fine-tuning", "Python/Triton", "advanced", "Triton kernels and training recipes for consumer GPUs."],
  ["axolotl", "axolotl-ai-cloud", "LLM fine-tuning configuration and datasets", "Python", "intermediate", "YAML-driven fine-tuning with many model families."],
  ["swanlab", "modelscope", "Experiment tracking with multilingual support", "Python", "foundational", "Logging integrations and visualization improvements."],
  ["modelscope", "modelscope", "Model and dataset hub with training utilities", "Python", "intermediate", "Model loading, evaluation and deployment integrations."],
  ["paddle", "PaddlePaddle", "Deep learning framework with strong Chinese ecosystem", "C++/Python", "advanced", "Operator development and distributed training research."],
  ["keras", "keras-team", "High-level neural network API", "Python", "foundational", "Accessible layers and metrics with a large contributor community."],
  ["fastai", "fastai", "Practical deep learning library and courses", "Python", "foundational", "Pedagogical code with clear tests and documentation."],
  ["scikit-image", "scikit-image", "Image processing algorithms", "Python", "intermediate", "Classical vision algorithms and benchmark fixtures."],
  ["anndata", "scverse", "Annotated data structures for single-cell analysis", "Python", "intermediate", "Data structures used by bioinformatics foundation models."],
  ["scanpy", "scverse", "Single-cell analysis in Python", "Python", "intermediate", "Analysis pipelines for biological representation learning."],
  ["napari", "napari", "Multidimensional image viewer", "Python", "foundational", "Visualization plugins for microscopy and medical imaging research."],
  ["biopython", "biopython", "Computational biology tools", "Python", "foundational", "Sequence parsing and analysis utilities used in AI-for-biology workflows."],
  ["rdkit", "rdkit", "Cheminformatics toolkit", "C++/Python", "advanced", "Molecular descriptors and reaction handling for ML pipelines."],
  ["deepchem", "deepchem", "Deep learning for drug discovery and materials", "Python", "intermediate", "Molecular featurizers and benchmark datasets."],
  ["matminer", "hackingmaterials", "Materials data mining toolkit", "Python", "intermediate", "Feature extraction for materials property prediction."],
  ["pymatgen", "materialsproject", "Materials analysis library", "Python", "advanced", "Crystal structure manipulation and descriptors for ML."],
  ["ase", "ase", "Atomic simulation environment", "Python", "advanced", "Atomistic structures, calculators and ML potential interfaces."],
  ["transformers-js", "huggingface", "JavaScript runtime for transformers in the browser", "TypeScript", "intermediate", "In-browser model inference and interactive demos."],
  ["tfjs", "tensorflow", "Machine learning in JavaScript and the browser", "TypeScript", "intermediate", "Browser-based experiments and privacy-preserving on-device inference."],
  ["ml5", "ml5js", "Friendly machine learning library for the browser", "JavaScript", "foundational", "Accessible browser experiments for creative and educational AI."],
];
const seenRepos = new Set<string>();
export const ossRepos: OssRepo[] = ROWS.filter((r) => r[0] && r[1] && r[2]).map((row) => {
  const [id, owner, area, language, difficulty, why] = row;
  const url = `https://github.com/${owner}/${id}`;
  const contributions = [
    `Fix a documented bug in ${id} with a regression test and a minimal reproduction.`,
    `Add or improve documentation for a research-facing API in ${id}.`,
    `Implement a small experiment or benchmark script that reproduces a known result using ${id}.`,
    `Profile a hot path and propose an optimization with measured before/after numbers.`,
  ];
  const skills = [language, area.toLowerCase(), "git and code review", "experimental design", "technical writing"];
  const firstSteps = [
    `Open ${url}, read the README and CONTRIBUTING guide.`,
    "Find an issue labelled good first issue or help wanted that touches your area of interest.",
    `Fork the repo, set up the development environment, and run the existing test suite before changing anything.`,
    "Submit a small PR with tests and a clear description of the research relevance.",
  ];
  return {
    id, name: id, owner, url, area, language, difficulty, why,
    contributions, skills, firstSteps,
    deliverable: `A merged or submitted PR to ${id}, a short write-up of what you learned, and a reproducible experiment script.`,
    license: "Check the repository LICENSE file before contributing — most listed projects are permissively licensed.",
    tags: [area, language, difficulty],
  };
}).filter((r) => {
  if (seenRepos.has(r.id)) return false;
  seenRepos.add(r.id);
  return true;
});

