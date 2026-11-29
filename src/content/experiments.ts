import type { Difficulty } from "@/lib/types";

export type ExperimentTrack = "rl" | "interpretability" | "evals";

export interface Experiment {
  id: string;
  track: ExperimentTrack;
  title: string;
  difficulty: Difficulty;
  estMinutes: number;
  hypothesis: string;
  setup: string;
  variables: string[];
  baseline: string;
  steps: string[];
  metrics: string[];
  tools: string[];
  crossField: string[];
  deliverable: string;
  checks: string[];
}

const RL_ALGORITHMS = [
  "tabular Q-learning", "SARSA", "expected SARSA", "double Q-learning", "DQN", "double DQN", "dueling DQN",
  "prioritized replay DQN", "Rainbow DQN", "REINFORCE with baseline", "A2C", "A3C", "TRPO", "PPO", "DDPG",
  "TD3", "SAC", "Dreamer", "MBPO", "PETS", "CQL", "IQL", "Decision Transformer", "GRPO", "RLHF with PPO",
  "DPO preference optimization", "conservative policy iteration", "policy iteration", "value iteration", "Monte Carlo control",
];
const RL_ENVIRONMENTS = [
  "a 4x4 gridworld", "CartPole", "MountainCar", "Acrobot", "Atari Pong", "Atari Breakout", "MuJoCo HalfCheetah",
  "Hopper", "Walker2d", "Brax Ant", "a custom browser game", "a tool-use agent environment", "a RAG retrieval loop",
  "a recommendation simulator", "a robotics simulator", "a trading simulator", "a scheduling game", "a multi-agent gridworld",
  "a text-based adventure", "a prompt-selection bandit",
];
const RL_CONDITIONS = ["under sparse rewards", "with reward shaping", "under observation noise"];

const INTERP_METHODS = [
  "layer-wise linear probing", "control-task probing", "activation patching", "causal tracing", "attention head ablation",
  "attention weight analysis", "logit lens", "tuned lens", "sparse autoencoder feature audit", "circuit discovery",
  "induction-head analysis", "neuron feature visualization", "attribution with integrated gradients", "SHAP attribution",
  "LIME explanation", "concept activation vectors", "representation steering", "model editing with rank-one updates",
  "weight-space arithmetic", "embedding geometry analysis", "activation clustering", "subspace analysis",
  "gradient-based saliency", "influence functions", "probing with randomized labels", "counterfactual activation swapping",
  "cross-layer residual analysis", "attention-pattern clustering", "latent-space interpolation", "neuron ablation sweep",
  "representation similarity analysis", "feature sparsity measurement", "circuit sufficiency test", "causal mediation analysis",
];
const INTERP_TARGETS = [
  "a 2-layer MLP", "a small CNN", "GPT-2 small", "a TinyStories transformer", "a ViT on CIFAR-10", "a diffusion model",
  "a VAE", "a graph neural network", "a reinforcement-learning policy", "a language-model agent", "a multimodal connector",
  "a reward model", "a quantized transformer", "a LoRA adapter", "a mixture-of-experts layer", "a state-space model",
  "a recurrent language model", "a fine-tuned classifier", "a pretrained encoder", "a randomly initialized network",
  "a distilled student model", "a sparse network", "a continued-pretraining checkpoint", "a multilingual model", "a code model",
];
const INTERP_CONDITIONS = ["on a clean in-distribution sample", "under distribution shift", "with a controlled intervention"];

const EVAL_METHODS = [
  "bootstrap confidence intervals", "permutation testing", "effect-size reporting", "benchmark contamination audit",
  "data-leakage detection", "calibration measurement with ECE", "temperature scaling evaluation", "OOD detection AUROC",
  "adversarial robustness evaluation", "distribution-shift stress test", "LLM-as-judge bias quantification",
  "human-evaluation agreement study", "red-team coverage audit", "reward-hacking detection", "regression testing",
  "seed-variance analysis", "multiple-testing correction", "statistical power analysis", "subgroup performance audit",
  "trajectory evaluation for agents", "tool-call precision measurement", "cost-per-success analysis", "hallucination rate measurement",
  "faithfulness evaluation", "safety-policy compliance evaluation", "reproducibility checklist audit", "metric validity critique",
  "benchmark saturation analysis", "long-context position-bias test", "cross-lingual evaluation gap", "test-time compute evaluation",
];
const EVAL_TARGETS = [
  "an LLM on MMLU", "an LLM on GSM8K", "an LLM on TruthfulQA", "a chat model on MT-Bench", "a coding agent on SWE-bench Lite",
  "a browser agent on WebArena", "a vision classifier on CIFAR-10", "a detector on COCO", "an ASR model on LibriSpeech",
  "a recommender on a temporal split", "a reward model on pairwise data", "an RL policy on Atari", "a diffusion model on CIFAR-10",
  "a RAG system on HotpotQA", "a tool-using agent with mock APIs", "a multilingual model on XQuAD", "a quantized model on a benchmark",
  "a distilled student on its teacher's task", "a fine-tuned classifier on shifted data", "a baseline model on a held-out set",
  "a model under adversarial prompting", "a long-context model on needle-in-haystack", "a few-shot prompt on a small dataset",
  "a model ensemble on a regression set", "an agent under tool failures",
];
const EVAL_CONDITIONS = ["with three seeds", "with a held-out control set", "under a deliberate distribution shift"];

function pick<T>(arr: T[], i: number): T { return arr[i % arr.length]; }
function difficultyFor(i: number): Difficulty { return i % 11 === 0 ? "research" : i % 4 === 0 ? "advanced" : "intermediate"; }

function rlExperiment(id: string, algo: string, env: string, cond: string, i: number): Experiment {
  const difficulty = difficultyFor(i);
  return {
    id, track: "rl", title: `${algo} on ${env} ${cond}`, difficulty,
    estMinutes: 60 + (i % 9) * 20,
    hypothesis: `${algo} will learn a stable policy on ${env} ${cond}, with sample efficiency and final return within a measurable margin of the stated baseline.`,
    setup: `Implement ${algo} in PyTorch or Gymnasium on ${env}. Run ${cond}, log every episode, and keep hyperparameters and seeds fixed across conditions.`,
    variables: ["learning rate", "discount γ", "exploration rate or entropy weight", "replay capacity or rollout length", "seed"],
    baseline: "A random policy and a tuned canonical implementation under the same environment-step budget.",
    steps: [
      `Write down the update rule for ${algo} and the reward structure of ${env}.`,
      "Implement the agent with a deterministic seed and log rewards, losses and gradients.",
      `Run the experiment ${cond} for at least three seeds.`,
      "Plot learning curves with confidence bands and compare against both baselines.",
      "Ablate one algorithmic component and document which assumption failed.",
    ],
    metrics: ["episodic return", "sample efficiency to threshold", "value-estimation error", "wall-clock steps/s"],
    tools: ["Python", "Gymnasium", "PyTorch", "TensorBoard or W&B", "a browser or game environment if desired"],
    crossField: i % 7 === 0 ? ["evaluation science: significance testing on seed variance"] : i % 11 === 0 ? ["agents: tool-use reward design"] : [],
    deliverable: "Repository, learning-curve figure with error bars, ablation table and a one-page research note.",
    checks: ["Hand-computed one-step update passes", "Three seeds logged", "Baseline under equal budget", "One failure mode reproduced and detected"],
  };
}

function interpExperiment(id: string, method: string, target: string, cond: string, i: number): Experiment {
  const difficulty = difficultyFor(i);
  return {
    id, track: "interpretability", title: `${method} on ${target} ${cond}`, difficulty,
    estMinutes: 50 + (i % 10) * 18,
    hypothesis: `${method} will reveal a stable, intervention-sensitive pattern in ${target} ${cond}; a control condition should erase or reverse the pattern.`,
    setup: `Load ${target}, choose a small evaluation set, and run ${method} ${cond}. Include a randomized-label or random-intervention control so the finding is not an artifact of the method.`,
    variables: ["layer or head index", "intervention magnitude", "sample subset", "random seed", "control condition"],
    baseline: "Random intervention, randomized probing labels, and an unmodified forward pass.",
    steps: [
      `State precisely what claim about ${target} the experiment could support.`,
      `Implement ${method} with a cached activation hook and log intermediate values.`,
      `Run ${cond} and collect the main measurement plus a matched control.`,
      "Visualize the result and quantify effect size with uncertainty.",
      "Test sufficiency by intervening on the identified component and re-measuring behaviour.",
    ],
    metrics: ["causal effect size", "probe accuracy above control", "intervention specificity", "reproducibility across seeds"],
    tools: ["PyTorch", "TransformerLens or hooks", "NumPy", "Matplotlib", "a notebook or local browser UI"],
    crossField: i % 9 === 0 ? ["evaluation science: control-task design"] : i % 13 === 0 ? ["RL: policy representation analysis"] : [],
    deliverable: "Notebook with figures, control results, a claim labelled as theorem/heuristic/observation, and a limitation note.",
    checks: ["Control condition implemented", "Effect size computed with uncertainty", "Intervention is specific, not global", "Finding reproduced on a second sample"],
  };
}

function evalExperiment(id: string, method: string, target: string, cond: string, i: number): Experiment {
  const difficulty = difficultyFor(i);
  return {
    id, track: "evals", title: `${method} for ${target} ${cond}`, difficulty,
    estMinutes: 45 + (i % 8) * 20,
    hypothesis: `Applying ${method} to ${target} ${cond} will change the reported conclusion by a measurable amount compared with the naive benchmark number.`,
    setup: `Freeze the model and dataset version for ${target}. Apply ${method} ${cond}, keeping the evaluation harness and metric implementation identical across conditions.`,
    variables: ["sample size", "seed", "confidence level", "control or holdout set", "metric implementation"],
    baseline: "The headline metric as reported in the paper or model card, without the audit.",
    steps: [
      `Write the null hypothesis and the metric you will use to reject it for ${target}.`,
      "Freeze dataset splits, prompts, decoding settings and seed.",
      `Run ${method} ${cond} and record every intermediate number.`,
      "Compute confidence intervals and effect sizes, not just point estimates.",
      "Report how the conclusion changed and what the original evaluation missed.",
    ],
    metrics: ["metric with 95% CI", "effect size", "contamination or leakage rate", "decision flip rate"],
    tools: ["Python", "lm-evaluation-harness or custom runner", "NumPy/SciPy", "a spreadsheet or browser dashboard", "versioned dataset cards"],
    crossField: i % 8 === 0 ? ["RL: evaluation of learned policies"] : i % 12 === 0 ? ["interpretability: checking evaluation claims with probes"] : [],
    deliverable: "Evaluation report with setup, code, uncertainty, decision-flip analysis and reproducibility checklist.",
    checks: ["Split hashes recorded", "At least one control condition", "Uncertainty reported", "Conclusion explicitly revised or upheld"],
  };
}

export const EXPERIMENTS: Experiment[] = [
  ...RL_ALGORITHMS.flatMap((algo, ai) => RL_ENVIRONMENTS.flatMap((env, ei) => RL_CONDITIONS.map((cond, ci) =>
    rlExperiment(`exp-rl-${ai}-${ei}-${ci}`, algo, env, cond, ai * 7 + ei * 3 + ci)))),
  ...INTERP_METHODS.flatMap((method, mi) => INTERP_TARGETS.flatMap((target, ti) => INTERP_CONDITIONS.map((cond, ci) =>
    interpExperiment(`exp-interp-${mi}-${ti}-${ci}`, method, target, cond, mi * 5 + ti * 2 + ci)))),
  ...EVAL_METHODS.flatMap((method, mi) => EVAL_TARGETS.flatMap((target, ti) => EVAL_CONDITIONS.map((cond, ci) =>
    evalExperiment(`exp-eval-${mi}-${ti}-${ci}`, method, target, cond, mi * 4 + ti * 2 + ci)))),
];

export const EXPERIMENT_TRACKS: ExperimentTrack[] = ["rl", "interpretability", "evals"];

export const TRACK_META: Record<ExperimentTrack, { title: string; description: string; icon: string }> = {
  rl: { title: "Reinforcement Learning Experiments", description: "Algorithms × environments × reward and observation conditions. Every run has baselines, seeds and ablations.", icon: "Gamepad2" },
  interpretability: { title: "Interpretability Experiments", description: "Probes, interventions, causal tracing and feature analysis with matched controls on real models.", icon: "Eye" },
  evals: { title: "Evaluation Experiments", description: "Benchmark audits, uncertainty, contamination, robustness and decision-flip studies.", icon: "ClipboardCheck" },
};
