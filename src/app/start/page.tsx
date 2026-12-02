import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader, Stat } from "@/components/ui";
import { conceptById, concepts } from "@/content";
import { HAND_AUTHORED_IDS } from "@/lib/quality";

/**
 * A curated path through the lessons that actually teach their subject.
 * This is deliberately short: 19 hand-authored lessons, ordered so that each
 * one uses only material introduced earlier. Generated pages are excluded.
 */
const PATH: { stage: string; blurb: string; items: { id: string; why: string; after: string }[] }[] = [
  {
    stage: "1 · The language of mathematics",
    blurb: "Before calculus or linear algebra, learn to read and negate a precise statement. Most errors in later proofs are quantifier errors.",
    items: [
      {
        id: "mathematics--quantifiers",
        why: "∀ and ∃, quantifier order, and the two negation rules. This is what the ε–δ definition is made of.",
        after: "You can negate a nested statement and explain why “every … some” is not “some … every”.",
      },
      {
        id: "linear-algebra--rank-nullity-theorem",
        why: "dim V = dim ker T + dim im T, proved by extending a basis. The first real theorem about linear maps.",
        after: "You can compute rank and nullity, produce a nullspace basis, and prove the dimension identity.",
      },
    ],
  },
  {
    stage: "2 · Approximation and inference",
    blurb: "Five tools that recur everywhere: local linearisation, descent, quadratic convergence, conditional probability, and a measure of disagreement.",
    items: [
      {
        id: "taylor-expansion",
        why: "Every gradient method is a statement about a local polynomial model. Without the remainder term, the step-size proofs are guesswork.",
        after: "You can expand a function to second order and bound the error of the linear model.",
      },
      {
        id: "gradient-descent",
        why: "The canonical minimisation algorithm, derived from the Taylor model, with a real convergence proof and a worked quadratic.",
        after: "You can choose a step size from L, predict divergence, and explain why the negative gradient is the steepest descent direction.",
      },
      {
        id: "newtons-method",
        why: "Second-order information gives quadratic local convergence and a clear failure mode. It shows what curvature buys and costs.",
        after: "You can derive the update from the quadratic model and explain when it diverges or stalls.",
      },
      {
        id: "bayes-theorem",
        why: "The rule for updating a belief with evidence. Base rates are the most common source of wrong conclusions in ML evaluation.",
        after: "You can compute a posterior, distinguish P(A|B) from P(B|A), and explain why a 99% test can still be wrong.",
      },
      {
        id: "kl-divergence",
        why: "The directed divergence behind cross-entropy, variational inference and RL regularisation. It is not a distance.",
        after: "You can derive it from entropy, prove it is non-negative, and explain its asymmetry.",
      },
    ],
  },
  {
    stage: "3 · Learning from data",
    blurb: "Now the machinery: how a model represents data, how gradients reach the parameters, and how training stays stable.",
    items: [
      {
        id: "svd-pca",
        why: "The decomposition that explains variance, compression and low-rank adaptation. Rank–nullity tells you what is lost.",
        after: "You can derive PCA from the SVD and compute a low-rank approximation with a stated error.",
      },
      {
        id: "backpropagation",
        why: "Reverse-mode automatic differentiation on the computation graph. The chain rule made cheap.",
        after: "You can backpropagate through a small network by hand and verify it against finite differences.",
      },
      {
        id: "softmax-cross-entropy",
        why: "The standard classification loss, derived rather than memorised, including the log-sum-exp stability trick.",
        after: "You can derive the gradient, implement a stable version, and explain why accuracy is not loss.",
      },
      {
        id: "convolution",
        why: "Weight sharing and locality, with an explicit output-shape and parameter-count calculation.",
        after: "You can compute shapes and parameters, and explain the inductive bias a convolution imposes.",
      },
      {
        id: "adam-w",
        why: "Moment estimates plus decoupled weight decay. The default optimiser, with the bias-correction step often skipped in explanations.",
        after: "You can write the update, explain each state tensor, and say why AdamW differs from Adam + L2.",
      },
      {
        id: "rmsnorm",
        why: "A normalisation that drops mean-centering and is cheaper than LayerNorm. Small change, real numerical consequences.",
        after: "You can implement it, compare it with LayerNorm, and explain the invariance each one has.",
      },
    ],
  },
  {
    stage: "4 · Sequence models and decision making",
    blurb: "The two settings that dominate current research: attention over sequences, and value-based or policy-based control.",
    items: [
      {
        id: "self-attention",
        why: "Queries, keys and values as a differentiable lookup, derived from the desire for content-based mixing.",
        after: "You can write the attention equation, explain the scaling, and prove permutation equivariance.",
      },
      {
        id: "transformer-architecture",
        why: "The full block: multi-head attention, residuals, normalisation, FFN, positions, causal masks and the parameter count.",
        after: "You can implement a causal block, count its parameters, and explain the KV-cache and attention complexity.",
      },
      {
        id: "bellman-equations",
        why: "The recursive consistency condition that makes sequential decisions tractable.",
        after: "You can derive the expectation and optimality equations and explain the contraction argument.",
      },
      {
        id: "q-learning",
        why: "Off-policy value learning from bootstrapped targets, with the overestimation and deadly-triad failure modes.",
        after: "You can write the update, explain target networks, and diagnose divergence.",
      },
      {
        id: "ppo",
        why: "A policy-gradient method with a clipped surrogate objective. The clip is not a trust region, and the page says so.",
        after: "You can derive the policy gradient, explain the ratio and clip, and implement a minimal update.",
      },
      {
        id: "diffusion-models",
        why: "Generation as iterative denoising, with the forward process, the training objective and the sampler derived.",
        after: "You can write the noising process, derive the simplified loss, and explain the sampling trade-off.",
      },
    ],
  },
];

export default function StartPage() {
  const all = PATH.flatMap((s) => s.items);
  const lessons = all.map((x) => conceptById[x.id]).filter(Boolean);
  const minutes = lessons.reduce((n, c) => n + c.estMinutes, 0);
  const hours = Math.round(minutes / 60);
  const templates = concepts.filter((c) => !HAND_AUTHORED_IDS.has(c.id) && c.status === "deep").length;

  return (
    <div>
      <PageHeader
        eyebrow="Core path"
        title="Start here: nineteen lessons that teach their subject"
        description="A short, ordered path through the hand-authored lessons. Each stage uses only what earlier stages introduced. Generated pages are deliberately excluded: they are labelled outlines, not lessons."
        aside={<Link href="/reference" className="btn">Browse all reference lessons <ArrowRight size={15} /></Link>}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Lessons on the path" value={lessons.length} hint="hand-authored, in order" />
        <Stat label="Stages" value={PATH.length} hint="each builds on the last" />
        <Stat label="Reading + exercises" value={`${hours} h`} hint="estimates, not a promise" />
        <Stat label="Excluded" value={templates} hint="generated templates" />
      </div>

      <div className="card mt-5 p-5 text-[12px] leading-6 text-muted-foreground">
        <b className="text-foreground">How to use this page.</b> Work one lesson at a time. Read the derivation with the page closed and reproduce it; run the code; answer the exercises before opening the assessment. If a lesson takes twice the estimate, that is normal. Skipping the proof and reading only the summary is not completion.
      </div>

      <div className="mt-8 space-y-10">
        {PATH.map((stage, si) => (
          <section key={stage.stage}>
            <div className="mb-4">
              <div className="label">Stage {si + 1} of {PATH.length}</div>
              <h2 className="mt-1 text-lg font-semibold text-foreground">{stage.stage}</h2>
              <p className="mt-2 max-w-3xl text-[12px] leading-6 text-muted-foreground">{stage.blurb}</p>
            </div>
            <div className="space-y-3">
              {stage.items.map((item, i) => {
                const c = conceptById[item.id];
                if (!c) return null;
                return (
                  <Link key={item.id} href={`/concept/${item.id}`} className="card-hover block p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground">{String(si + 1)}.{i + 1}</span>
                      <span className="chip">{c.domainId}</span>
                      <span className="chip">{c.difficulty}</span>
                      <span className="chip">{c.estMinutes} min</span>
                      <span className="ml-auto text-[11px] text-accent2">Open lesson →</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-foreground">{c.title}</h3>
                    <p className="mt-2 text-[12px] leading-6 text-muted-foreground">{item.why}</p>
                    <p className="mt-2 text-[12px] leading-6 text-slate-300"><b className="text-foreground">After this lesson:</b> {item.after}</p>
                    {c.prerequisites.length > 0 && (
                      <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                        requires: {c.prerequisites.map((p) => conceptById[p]?.title ?? p).join(" · ")}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className="card mt-10 p-5">
        <h2 className="text-base font-semibold text-foreground">What is not on this path</h2>
        <p className="mt-2 text-[12px] leading-6 text-muted-foreground">
          The other {templates} concept pages are generated templates. They exist so the taxonomy is navigable, but their prose is shared boilerplate and is not a lesson. They are marked “generated template · not reviewed” wherever they appear. Do not count reading them as progress. The <Link href="/quality" className="text-accent2 underline">quality page</Link> explains what the structural score does and does not measure.
        </p>
        <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
          The four full reference studies — LLM-as-a-Judge, and three others — are longer, research-level treatments. Take them after Stage 4 if your goal is evaluation, or after Stage 2 if you want the statistics first.
        </p>
      </section>
    </div>
  );
}
