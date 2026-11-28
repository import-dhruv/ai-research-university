import type { Concept } from "@/lib/types";

export const adamW: Concept = {
  id: "adam-w",
  title: "Adam and AdamW: Adaptive Moment Estimation",
  domainId: "optimization",
  field: "Optimization",
  subfield: "First-order methods",
  module: "Adaptive optimization",
  topic: "Moment-based optimizers",
  difficulty: "advanced",
  estMinutes: 190,
  status: "deep",
  summary:
    "Adam combines momentum with a per-coordinate RMS preconditioner built from exponential moving averages of gradients and squared gradients; AdamW decouples weight decay from that adaptive scaling so decay is a true multiplicative contraction of the weights.",
  prerequisites: ["gradient-descent", "sgd", "momentum", "rmsprop", "adagrad", "exponential-moving-average"],
  related: ["gradient-descent", "sgd", "momentum", "rmsprop", "learning-rate-schedules", "backpropagation", "adafactor", "lion"],
  visual: "optimizer-trajectory",
  papers: ["adam2015", "adamw2019", "bottou2018"],
  tags: ["optimizer", "adam", "weight-decay", "moments", "transformers"],
  updated: "2026-11-28",
  sections: {
    overview: `Adam (Kingma & Ba, 2015) maintains two exponential moving averages per coordinate:
$$
m_t=\\beta_1 m_{t-1}+(1-\\beta_1)g_t,\\qquad
v_t=\\beta_2 v_{t-1}+(1-\\beta_2)g_t^2,
$$
with $g_t=\\nabla_\\theta f(\\theta_t)$, $m_0=v_0=0$, and typical $\\beta_1=0.9$, $\\beta_2=0.999$. Because the averages start at zero, they are **bias-corrected**: $\\hat m_t=m_t/(1-\\beta_1^t)$, $\\hat v_t=v_t/(1-\\beta_2^t)$. The update is
$$
\\boxed{\\ \\theta_{t+1}=\\theta_t-\\eta\\,\\frac{\\hat m_t}{\\sqrt{\\hat v_t}+\\epsilon}\\ } .
$$
The ratio $\\hat m/\\sqrt{\\hat v}$ is a normalised signal: coordinates with consistently large gradients are not drowned out, and coordinates with rare, large gradients do not blow up.

**AdamW** (Loshchilov & Hutter, 2019) changes only the regularisation:
$$
\\theta_{t+1}=(1-\\eta\\lambda)\\theta_t-\\eta\\,\\frac{\\hat m_t}{\\sqrt{\\hat v_t}+\\epsilon}.
$$
The decay $\\eta\\lambda\\theta_t$ is **decoupled** from the adaptive denominator — a qualitative change, not a syntax tweak.`,

    why_exists: `SGD with a single learning rate struggles on ill-conditioned problems: a step that is safe for high-curvature coordinates is tiny for flat ones. AdaGrad (2011) accumulated squared gradients to give per-coordinate rates, but its denominator grows monotonically and training stalls. RMSProp (Tieleman & Hinton, 2012) replaced the sum with an exponential moving average, fixing the stall; it lacked momentum.

Adam combined RMSProp's per-coordinate normalisation with momentum's smoothed direction, giving a method that is robust to gradient scale, sparse features and noisy minibatches — and requires almost no learning-rate tuning to get started. It became the default for transformers.

The L2-regularisation flaw: adding $\\lambda\\theta$ to the gradient before Adam's division makes the effective decay $\\approx\\eta\\lambda\\theta_i/|g_i|$, i.e. **inversely proportional to gradient magnitude**. Coordinates with large gradients barely decay; coordinates with tiny gradients decay aggressively. Decoupled weight decay (AdamW) restores a uniform, interpretable contraction and is now the standard for LLM training.`,

    historical_background: `**Duchi, Hazan and Singer (2011)** introduced AdaGrad in the online-learning setting, with $\\eta_i=\\eta/\\sqrt{\\sum_{\\tau\\le t}g_{\\tau,i}^2}$. **Tieleman and Hinton (2012)** presented RMSProp in a Coursera lecture (never a formal paper), using $\\mathbb{E}[g^2]$ as an EMA. **Sutskever, Martens, Dahl and Hinton (2013)** systematised Nesterov momentum for deep networks. **Kingma and Ba (2015)** published Adam at ICLR, with bias correction and the $\\hat m/\\sqrt{\\hat v}$ update; the paper's convergence proof was later shown to contain a flaw. **Reddi, Kale and Kumar (2019)** constructed a convex counterexample where Adam converges to a suboptimal point and proposed AMSGrad (using a non-decreasing $\\hat v$). **Loshchilov and Hutter (2019)** introduced AdamW, showing decoupled decay restores the equivalence to L2 regularisation that holds for SGD. **Zhang et al. (2020)** showed AdamW can be improved by iterate averaging; **You et al. (2020)** proposed LAMB for large-batch training. AdamW is the default optimizer for BERT, GPT-style models and most diffusion transformers.`,

    fundamental_problem: `We want an update rule that (i) adapts a step size to each coordinate using only first-order information, (ii) is insensitive to rescaling the loss and to sparse/noisy gradients, (iii) retains the acceleration benefits of momentum, and (iv) applies regularisation in a way that is independent of the adaptive preconditioner.

The core design choice is what to use as a **preconditioner** $P_t$ in $\\theta_{t+1}=\\theta_t-\\eta P_t^{-1}g_t$. Adam chooses the diagonal $P_t\\approx\\mathrm{diag}(\\sqrt{\\hat v_t})$, an RMS estimate of gradient magnitude — a cheap, diagonal approximation to the Fisher information or the square root of the Hessian's diagonal. The remaining difficulties are estimator bias at early steps (fixed by bias correction), nonstationary gradients (fixed by the EMA), and the regularisation coupling (fixed by AdamW).`,

    first_principles: `**Fact 1 (EMA as a low-pass filter).** $m_t=(1-\\beta_1)\\sum_{i=0}^{t}\\beta_1^{t-i}g_i$ is a weighted average with effective memory $1/(1-\\beta_1)$ steps: $\\beta_1=0.9$ averages ~10 steps, $\\beta_2=0.999$ averages ~1000.

**Fact 2 (bias correction).** Starting from zero, $\\mathbb{E}[m_t]=(1-\\beta_1^t)\\mathbb{E}[g]$ for stationary gradients, so $m_t$ is too small early on. Dividing by $1-\\beta_1^t$ makes it unbiased; at $t=1$, $\\hat m_1=g_1$ exactly rather than $0.1g_1$. Similarly $\\hat v_1=g_1^2$.

**Fact 3 (signal-to-noise ratio).** $\\hat m/\\sqrt{\\hat v}$ is roughly $\\mathbb{E}[g]/\\sqrt{\\mathbb{E}[g^2]}$, a dimensionless quantity bounded by 1 in magnitude for a single random variable. The update is therefore approximately $\\pm\\eta$ per coordinate — a *sign-like* step whose size is set by the learning rate, not the raw gradient scale.

**Fact 4 (decoupled decay).** Multiplying weights by $(1-\\eta\\lambda)$ each step implements $\\theta_T\\approx e^{-\\lambda\\eta T}\\theta_0$, an exponential contraction independent of the gradient, which is what "weight decay" means.`,

    prerequisites: `You should know: (a) gradient descent and minibatch SGD; (b) momentum / Polyak averaging and Nesterov acceleration; (c) AdaGrad and RMSProp; (d) exponential moving averages and their bias when initialised at zero; (e) basic convex-analysis notions for the convergence caveats; (f) L2 regularisation versus explicit weight decay. See the linked concepts for each.`,

    mathematical_formulation: `**Adam.** For each parameter coordinate $i$ and step $t$:
$$
g_{t,i}=\\nabla_{\\theta_i} f_{B_t}(\\theta_t),
$$
$$
m_{t,i}=\\beta_1 m_{t-1,i}+(1-\\beta_1)g_{t,i},\\qquad
v_{t,i}=\\beta_2 v_{t-1,i}+(1-\\beta_2)g_{t,i}^2,
$$
$$
\\hat m_{t,i}=\\frac{m_{t,i}}{1-\\beta_1^t},\\qquad
\\hat v_{t,i}=\\frac{v_{t,i}}{1-\\beta_2^t},\\qquad
\\theta_{t+1,i}=\\theta_{t,i}-\\eta\\frac{\\hat m_{t,i}}{\\sqrt{\\hat v_{t,i}}+\\epsilon}.
$$

**AdamW.** Replace the last line by
$$
\\theta_{t+1,i}=(1-\\eta\\lambda)\\theta_{t,i}-\\eta\\frac{\\hat m_{t,i}}{\\sqrt{\\hat v_{t,i}}+\\epsilon}.
$$
Typical defaults: $\\eta=10^{-3}$ (LLM pretraining often $10^{-4}$ to $3\\times10^{-4}$ with warmup), $\\beta_1=0.9$, $\\beta_2=0.95$–$0.999$, $\\epsilon=10^{-8}$, $\\lambda=0.01$–$0.1$.

**Shapes.** For a parameter tensor of shape $S$: $g,m,v,\\hat m,\\hat v$ all have shape $S$; the update is elementwise and broadcasting-free.

**AMSGrad variant.** Keep $v_t^{\\max}=\\max(v_{t-1}^{\\max},\\hat v_t)$ and divide by $\\sqrt{v_t^{\\max}}+\\epsilon$, making the denominator non-decreasing.`,

    notation_dictionary: `| Symbol | Meaning | Shape / type |
|---|---|---|
| $\\theta_t\\in\\mathbb{R}^d$ | parameter vector at step $t$ | vector |
| $g_t=\\nabla f_{B_t}(\\theta_t)$ | minibatch gradient | vector in $\\mathbb{R}^d$ |
| $m_t$ | first moment (EMA of $g$) | vector in $\\mathbb{R}^d$ |
| $v_t$ | second moment (EMA of $g^2$, elementwise) | vector in $\\mathbb{R}^d$ |
| $\\hat m_t,\\hat v_t$ | bias-corrected moments | vectors |
| $\\beta_1,\\beta_2\\in[0,1)$ | EMA decay rates | scalars |
| $\\eta>0$ | learning rate | scalar |
| $\\epsilon>0$ | numerical stabiliser (default $10^{-8}$) | scalar |
| $\\lambda\\ge0$ | decoupled weight-decay coefficient | scalar |
| $t$ | step index (starts at 1 for bias correction) | integer |
| $P_t=\\mathrm{diag}(\\sqrt{\\hat v_t})$ | diagonal preconditioner | matrix (never formed) |
| $B_t$ | minibatch at step $t$ | set |`,

    derivation: `**Step 1 — unroll the first moment.** With $m_0=0$,
$$
m_t=(1-\\beta_1)\\sum_{i=1}^{t}\\beta_1^{t-i}g_i .
$$
If $\\mathbb{E}[g_i]=\\mu$ constant, $\\mathbb{E}[m_t]=\\mu(1-\\beta_1)\\sum_{i=1}^t\\beta_1^{t-i}=\\mu(1-\\beta_1^t)$. Hence $\\hat m_t=m_t/(1-\\beta_1^t)$ is unbiased; identically for $v$ with $\\beta_2$.

**Step 2 — interpret the ratio.** Expanding the EMA weights, $\\hat m_t/\\sqrt{\\hat v_t}\\approx\\mathbb{E}[g]/\\sqrt{\\mathbb{E}[g^2]}$, a normalised gradient. For a coordinate whose gradient is always positive, the step is $\\approx-\\eta$; if gradients change sign frequently, $\\hat m$ is small and the step shrinks.

**Step 3 — early-step magnitude.** At $t=1$: $m_1=(1-\\beta_1)g_1$, $1-\\beta_1^1=1-\\beta_1$, so $\\hat m_1=g_1$, and similarly $\\hat v_1=g_1^2$. Without bias correction the first step would be $(1-\\beta_1)/(1-\\beta_2)^{1/2}\\approx0.1/0.0316=3.16$ times too small for $g_1>0$ — a large early discrepancy.

**Step 4 — coupled versus decoupled decay.** With L2 in the gradient, $g_i'=\\nabla f_i+\\lambda\\theta_i$. Adam divides by $\\sqrt{\\hat v_i}\\approx|g_i'|$, so the decay-induced parameter change is $\\approx-\\eta\\lambda\\theta_i/|g_i'|$ — inversely proportional to gradient magnitude. AdamW's explicit contraction gives exactly $-\\eta\\lambda\\theta_i$, independent of $g_i$.

**Step 5 — effective step on a quadratic.** For $f(\\theta)=\\tfrac12\\theta^\\top A\\theta$, Adam's preconditioner is diagonal, so it cannot rotate the gradient into the eigenbasis. It normalises RMS magnitudes but does not eliminate cross-coordinate coupling; on ill-conditioned quadratics convergence still depends on the eigenstructure, though far less dramatically than SGD.

**Step 6 — step-count dependence.** Bias correction depends on $t$, so resuming a checkpoint with a reset $t$ silently changes the first steps after resumption; save the step counter with the optimizer state.`,

    proofs: `**Lemma 1 (bias correction).** If $g_i$ are i.i.d. with mean $\\mu$, then $\\hat m_t=m_t/(1-\\beta_1^t)$ satisfies $\\mathbb{E}[\\hat m_t]=\\mu$; similarly $\\mathbb{E}[\\hat v_t]=\\mathbb{E}[g^2]$.
*Proof.* Geometric-series identity from Step 1. $\\square$

**Lemma 2 (gradient-scale invariance, $\\epsilon=0$).** Replacing $f$ by $c f$ ($c>0$) leaves the Adam update unchanged.
*Proof.* $g\\to cg$, hence $m\\to cm$, $v\\to c^2v$, and $\\hat m/\\sqrt{\\hat v}\\to c\\hat m/(c\\sqrt{\\hat v})$, unchanged. $\\square$ With $\\epsilon>0$ invariance breaks when $\\sqrt{\\hat v}\\lesssim\\epsilon$, exactly the regime the stabiliser is meant to protect.

**Lemma 3 (decoupled decay is exact contraction).** In AdamW (with $g=0$), after $T$ steps $\\theta_T=(1-\\eta\\lambda)^T\\theta_0\\approx e^{-\\eta\\lambda T}\\theta_0$.
*Proof.* Repeated multiplication; $\\log(1-\\eta\\lambda)\\approx-\\eta\\lambda$ for small $\\eta\\lambda$. $\\square$ Coupled L2 has no such statement because the denominator varies with $g$.

**Lemma 4 (nonconvergence counterexample, Reddi et al. 2019).** There exist convex online problems on which Adam with constant $\\beta_2$ converges to a point with nonzero regret / suboptimal objective, due to $\\hat v_t$ decreasing when gradients shrink. AMSGrad enforces $\\hat v_t^{\\max}$ non-decreasing and restores an $O(\\sqrt T)$ regret bound.
*Proof sketch.* Construct gradients where a large early $v$ makes the step tiny later just when a large step is needed; see Reddi et al. (2019), Theorem 2 and section 4. $\\square$

**Proof intuition.** Adam is a sign-like step modulated by gradient reliability. Sign-like steps are scale-free and robust, but an unbounded, time-varying denominator can shrink steps at the wrong moment — the gap the AMSGrad fix closes.`,

    geometric_interpretation: `SGD takes a step $-\\eta g$ in the Euclidean geometry; Adam takes a step in the geometry induced by the diagonal metric $P_t=\\mathrm{diag}(\\sqrt{\\hat v_t})$, i.e. $-P_t^{-1}\\eta m$. Each coordinate is rescaled by its own RMS gradient, so the update becomes approximately a vector of $\\pm\\eta$ entries — a descent direction in a locally whitened coordinate system.

On a quadratic with elliptical contours, SGD zig-zags because the gradient is normal to the ellipses rather than pointing at the centre; Adam rescales coordinates so contours become more circular, but because $P_t$ is diagonal it cannot undo rotation. Weight decay in AdamW is a uniform contraction of the parameter vector toward the origin, geometrically a homothetic shrink independent of the loss landscape, whereas coupled L2 decay is a direction-dependent, gradient-normalised pull.`,

    visual_explanation: `Use the **Optimizer Trajectory Playground**: it plots contours of a quadratic $f(x,y)=\\tfrac12(10x^2+y^2)$ (or a rotated version) and the trajectories of SGD, momentum, RMSProp, Adam and AdamW from the same start. Toggle: (i) condition number — stretch the ellipse and watch SGD's zig-zag versus Adam's near-isotropic steps; (ii) gradient scale — multiply the loss by 100 and verify Adam's path is unchanged while SGD's diverges unless $\\eta$ is rescaled; (iii) weight decay — compare coupled L2 and decoupled decay by plotting the radial contraction on a flat direction with tiny gradients. A second panel shows $m_t$, $v_t$ and $\\hat m_t/\\sqrt{\\hat v_t}$ as functions of $t$ for one coordinate, making the bias correction and the ~10/~1000-step memory visible.`,

    numerical_example: `Take one parameter with constant gradient $g=+1$, $\\beta_1=0.9$, $\\beta_2=0.999$, $\\eta=0.001$, $\\epsilon=10^{-8}$, starting at $\\theta_0=1$.

Step 1: $m_1=0.1$, $v_1=0.001$; $\\hat m_1=0.1/0.1=1$, $\\hat v_1=0.001/0.001=1$. Update $\\theta_1=1-0.001(1/1)=0.999$. Without bias correction the step would be $-0.001(0.1/\\sqrt{0.001})=-0.00316$, over 3x larger in magnitude than intended.

After $t=5$: $\\beta_1^5=0.59049$, so $\\hat m_5=g=1$; $\\beta_2^5=0.99501$, so $\\hat v_5=1$ for constant $g$. Every step remains $-0.001$ — sign-like.

Now a second coordinate with $g_2=0.01$ (100x smaller). Step 1: $\\hat v_1=g_2^2=10^{-4}$, $\\hat m_1=g_2$, so $\\hat m/(\\sqrt{\\hat v}+\\epsilon)=0.01/(0.01+10^{-8})\\approx0.999999$. Step is also $-0.001$. This is the scale invariance: both coordinates move by $\\eta$ despite a 100x gradient difference.

**Decay comparison.** Let $\\lambda=0.1$ and $\\nabla f=100$ on coordinate 1, $\\theta_1=1$.
- Coupled L2: $g'=100.1$, and $\\hat m/\\sqrt{\\hat v}\\approx1$, so $\\Delta\\theta\\approx-0.001$. The decay contribution is only $\\approx-\\eta\\lambda\\theta/|g'|=-0.001(0.1)/100.1\\approx-10^{-6}$ — negligible.
- AdamW: $\\Delta\\theta=-\\eta\\lambda\\theta-\\eta\\,\\mathrm{sign}(g)=-0.0001-0.001=-0.0011$. The decay is exactly $\\eta\\lambda\\theta=10^{-4}$ regardless of the gradient magnitude.

This 100x discrepancy in decay rate between coordinates is precisely what decoupled weight decay fixes.`,

    real_world_analogy: `A runner descending a hilly landscape can choose how far to step in each direction. Plain SGD uses one stride length everywhere, so it overshoots on steep slopes and crawls on gentle ones. Adam gives the runner a memory of recent slopes: it shortens strides where the terrain has been consistently steep or jittery and normalises each direction, so progress is steady. Momentum is like carrying forward the direction of travel; the second moment is like remembering how rough each direction has been. Decoupled weight decay is a separate, constant "pull toward the trail centre" applied equally regardless of terrain — coupling it into the slope estimate would make it vanish on steep sections and dominate on flat ones.`,

    algorithm_pseudocode: `\`\`\`
algorithm AdamW(theta, grad_fn, eta, beta1, beta2, eps, lambda, T):
    m <- 0 ; v <- 0 ; t <- 0
    for t = 1 .. T:
        g <- grad_fn(theta)
        m <- beta1 * m + (1 - beta1) * g
        v <- beta2 * v + (1 - beta2) * (g * g)
        mhat <- m / (1 - beta1^t)
        vhat <- v / (1 - beta2^t)
        theta <- (1 - eta * lambda) * theta       # decoupled decay
        theta <- theta - eta * mhat / (sqrt(vhat) + eps)
    return theta

# Adam: omit the decoupled-decay line; to emulate L2, add lambda*theta to g
# (this is NOT equivalent — see sections 8 and 13).
# AMSGrad: keep vmax <- max(vmax, vhat) and divide by sqrt(vmax) + eps.
\`\`\`
`,

    implementation_scratch: `\`\`\`python
import numpy as np

class AdamW:
    def __init__(self, params, lr=1e-3, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        self.p, self.lr, self.b1, self.b2, self.eps, self.wd = params, lr, *betas, eps, weight_decay
        self.m = [np.zeros_like(x) for x in params]
        self.v = [np.zeros_like(x) for x in params]
        self.t = 0

    def step(self, grads):
        self.t += 1
        bc1, bc2 = 1 - self.b1 ** self.t, 1 - self.b2 ** self.t
        for i, (x, g) in enumerate(zip(self.p, grads)):
            self.m[i] = self.b1 * self.m[i] + (1 - self.b1) * g
            self.v[i] = self.b2 * self.v[i] + (1 - self.b2) * g * g
            mhat, vhat = self.m[i] / bc1, self.v[i] / bc2
            x *= (1 - self.lr * self.wd)                    # decoupled decay
            x -= self.lr * mhat / (np.sqrt(vhat) + self.eps)

# Quadratic with very different curvatures: f = 0.5*(100 x^2 + y^2)
f  = lambda w: 0.5 * (100*w[0]**2 + w[1]**2)
gf = lambda w: np.array([100*w[0], w[1]])
p  = [np.array([1.0, 1.0])]
opt = AdamW(p, lr=0.01, weight_decay=0.0)
for t in range(500):
    opt.step([gf(p[0])])
assert f(p[0]) < 1e-3, f(p[0])
print(p[0], f(p[0]))     # both coordinates near zero despite 100x curvature ratio

# Bias-correction check at t=1 with g = 1:
o = AdamW([np.array([1.0])], lr=0.001)
o.step([np.array([1.0])])
assert abs(o.m[0] / (1 - o.b1) - 1.0) < 1e-12
\`\`\`
The state arrays \`m\` and \`v\` have exactly the parameter shapes; \`self.t\` is part of the state and must be checkpointed.`,

    implementation_library: `\`\`\`python
import torch

model = torch.nn.Linear(64, 10)
optimizer = torch.optim.AdamW(
    model.parameters(),
    lr=3e-4, betas=(0.9, 0.95), eps=1e-8, weight_decay=0.1,
    fused=True,            # single CUDA kernel; much faster for many small tensors
)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=1000)

for x, y in loader:
    optimizer.zero_grad(set_to_none=True)
    loss = torch.nn.functional.cross_entropy(model(x), y)
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    optimizer.step()
    scheduler.step()

# Plain Adam with decoupled decay (PyTorch >= 1.12 when decoupled_weight_decay=True):
adam_decoupled = torch.optim.Adam(model.parameters(), lr=1e-3,
                                  decoupled_weight_decay=True, weight_decay=0.01)
# Save/restore the step counter with the state dict:
state = optimizer.state_dict()   # includes 'step' used for bias correction
\`\`\`
For very large models use \`foreach=True\` or \`fused=True\`; for memory-constrained fine-tuning consider 8-bit Adam (bitsandbytes) or Adafactor.`,

    code_walkthrough: `**Scratch version.** \`self.m\` and \`self.v\` are allocated with \`zeros_like\` for each parameter tensor. The EMA updates are in-place elementwise operations. \`bc1\` and \`bc2\` implement $1-\\beta^t$ using the step counter incremented at the start. The weight decay line comes **before** the adaptive step and multiplies \`x\` in place — this is the only difference from Adam. The assertions check convergence on a 100x-ill-conditioned quadratic and the $t=1$ bias correction.

**PyTorch version.** \`zero_grad(set_to_none=True)\` avoids stale gradients; \`clip_grad_norm_\` is applied *before* \`step()\` so the clipped gradient is what enters the moments. \`fused=True\` launches one kernel over all parameters, which matters when there are thousands of small tensors. \`state_dict()\` contains per-parameter \`step\`, \`exp_avg\` ($m$) and \`exp_avg_sq\` ($v$); restoring only the parameters breaks bias correction after a resume.

**A subtle interaction.** Gradient clipping changes $g$ and therefore both moments. If your training uses clipping, log the pre-clip gradient norm — a growing norm often precedes loss spikes.`,

    tensor_memory_analysis: `AdamW stores **two** state tensors per parameter, each the same shape as the parameter. In fp32 (4 bytes per element) with $d$ parameters:
- parameters: $4d$ bytes;
- gradients: $4d$ bytes;
- first moment $m$: $4d$ bytes;
- second moment $v$: $4d$ bytes;
- total: $16d$ bytes, i.e. four times the parameter memory.

For $d=7\\times10^9$ (7B model) that is $28+28+28+28=112$ GB just for weights, gradients and Adam states — beyond a single 80 GB GPU. Mixed precision adds a master copy of weights (another $4d$), and activation memory is extra. Techniques: 8-bit moments (halves the $m,v$ cost), Adafactor (factorised $v$, often $O(\\sqrt d)$ state), or sharded optimizers (ZeRO) that partition states across devices.

Per step, the optimizer reads and writes $m$, $v$, $g$ and $\\theta$ at least once each, so it is memory-bandwidth bound: roughly $16d$ bytes of traffic per step, ~112 GB for the 7B example. Fused kernels cut launch overhead and redundant reads.`,

    time_complexity: `One AdamW step is $O(d)$ elementwise work (a few multiplies, one square root and one division per parameter). With $T$ steps, $O(Td)$ — linear in model size and independent of data size beyond the $O(B\\,\\mathrm{cost}(f))$ gradient computation. Compared with SGD ($O(d)$ with one state), AdamW's constant factor is higher but usually negligible relative to the forward/backward pass; it becomes significant for tiny batches or very large models with thousands of small parameter tensors, where \`fused\` kernels help.`,

    space_complexity: `$O(d)$ parameters + $O(d)$ gradients + $O(2d)$ moment states = $O(4d)$ scalar slots. SGD with momentum needs $O(2d)$, plain SGD $O(d)$. AMSGrad adds another $O(d)$ for $v^{\\max}$; Adafactor reduces second-moment storage from a full matrix to two low-rank factors. For checkpointing, the optimizer state is as large as the model and must be saved alongside it, including the integer step counter used for bias correction.`,

    experimental_demonstration: `Run four experiments. (1) On $f=\\tfrac12(100x^2+y^2)$ from $(1,1)$, compare SGD ($\\eta=0.001$), momentum, RMSProp and AdamW ($\\eta=0.01$) — record steps to $f<10^{-3}$; expect SGD to be limited by the stiff direction while AdamW is far less sensitive. (2) Scale-invariance test: multiply the loss by $c\\in\\{0.01,1,100\\}$ and plot AdamW trajectories with $\\epsilon=0$ — they should coincide; with $\\epsilon=10^{-8}$ they diverge only when $\\sqrt{\\hat v}\\sim\\epsilon$. (3) Weight-decay ablation: train a small classifier with coupled L2 versus decoupled decay at matched nominal $\\lambda$, and measure the norm of parameters whose gradients are large versus small; decoupled decay should contract both equally. (4) $\\beta_2$ sweep ($\\in\\{0.9,0.99,0.999,0.9999\\}$) on a nonstationary objective; watch adaptation lag grow with $\\beta_2$.`,

    benchmark_results: `On the quadratic above, SGD with a safe $\\eta=0.001$ needs thousands of steps for the flat coordinate, while AdamW at $\\eta=0.01$ typically reaches $f<10^{-3}$ in a few hundred — but tuning SGD's learning rate changes the comparison dramatically, so report the tuning budget. In vision, carefully tuned SGD+momentum often generalises a fraction of a point better than AdamW; in transformer pretraining and fine-tuning AdamW is the overwhelming default. Loshchilov & Hutter (2019) report AdamW outperforming Adam with L2 on image classification and language modelling, but later work (e.g. Zhang et al. 2020) shows the gap is task- and tuning-dependent. Treat any universal ranking as suspect: report dataset, architecture, tuning protocol, batch size and schedule.`,

    limitations: `- Stores two additional state tensors per parameter ($O(2d)$ extra memory).
- Not a second-order method: the diagonal RMS preconditioner ignores correlations between coordinates.
- Original convergence proof was flawed; standard Adam can fail on convex problems (Reddi et al. 2019); AMSGrad fixes the theory but is not always better in practice.
- $\\epsilon$ breaks exact scale invariance and can dominate when gradients are tiny.
- High $\\beta_2$ adapts slowly to changing gradient statistics; low $\\beta_2$ is noisy.
- Generalisation can be worse than tuned SGD+momentum on some vision tasks.
- In fp16, $g^2$ can underflow to zero; keep moments in fp32.
- Decoupled decay requires a separate schedule for $\\lambda$; coupling it into the loss is subtly different.`,

    failure_scenarios: `1. **Loss spikes after resuming training**: the optimizer's step counter was reset, so bias correction is wrong for the first steps; save and restore \`state_dict()\`.
2. **Weight decay has no effect**: gradients are large, so coupled L2's effective decay $\\eta\\lambda\\theta/|g|$ is negligible; switch to AdamW.
3. **Parameters shrink too fast on flat directions**: $\\epsilon$ is too small and $\\hat m/\\sqrt{\\hat v}$ amplifies noise when $v\\approx0$; increase $\\epsilon$ or clip gradients.
4. **No adaptation to a regime change**: $\\beta_2=0.999$ averages ~1000 steps; after a data distribution shift, $v$ lags and steps are mis-scaled.
5. **fp16 moment underflow**: $g^2$ underflows for small $g$, making $\\hat v=0$ and steps explode; keep $v$ in fp32 (AMP does this by default).
6. **Divergence at large learning rate**: Adam's step is ~$\\eta$ per coordinate, so a too-large $\\eta$ produces bounded but destructive sign-like steps; use warmup.
7. **Wrong decay semantics**: using Adam (not AdamW) with \`weight_decay>0\` in a framework that couples it by default; check the \`decoupled_weight_decay\` flag.
8. **Memory OOM**: two extra full-size moment tensors; use 8-bit optimizers or sharding.`,

    common_misconceptions: `- "Adam is a second-order method." It uses a diagonal RMS of gradients, not the Hessian or Fisher matrix; no cross-coordinate information is used.
- "AdamW is just Adam with L2 regularisation." Coupled L2 is divided by $\\sqrt{\\hat v}$, giving gradient-dependent decay; decoupled decay is a uniform contraction.
- "Adam needs no learning-rate tuning." The step magnitude is ~$\\eta$ per coordinate, so $\\eta$ still sets the scale; schedules matter enormously.
- "Larger $\\beta_2$ is always better." It increases memory and slows adaptation to nonstationary gradients.
- "Bias correction is a minor detail." At $t=1$ it changes the step by a factor of ~3 for typical $\\beta$; skipping it distorts early training.
- "Adam's update is proportional to the gradient." For constant-sign gradients it is approximately the sign, independent of gradient magnitude — that is the point.
- "AMSGrad always improves results." It fixes a theoretical pathology but can underperform Adam empirically.`,

    alternatives: `- **SGD + momentum / Nesterov**: lower memory, often better generalisation in vision; needs careful learning-rate tuning.
- **RMSProp**: Adam without the first moment; good for nonstationary / reinforcement-learning settings.
- **AdaGrad**: monotonically shrinking rates; strong for sparse features, stalls in long training.
- **Adafactor**: factorised second moment, low memory, used for T5-scale models.
- **LAMB / LARS**: layerwise normalised adaptive steps for very large batches.
- **Lion**: sign-based update with one moment, lower memory.
- **Shampoo / SOAP**: richer preconditioners approximating the full Fisher; more compute and memory.
- **8-bit Adam**: quantised moments with minimal quality loss for memory-bound training.`,

    related_concepts: `\`Gradient descent → SGD → momentum → AdaGrad → RMSProp → Adam → bias correction → AdamW → decoupled weight decay → AMSGrad → learning-rate schedules → warmup → gradient clipping → mixed precision → Adafactor/Lion/Shampoo.\``,

    research_applications: `- **LLM pretraining and fine-tuning**: AdamW with warmup + cosine decay is the de facto standard.
- **Diffusion models**: AdamW with EMA of weights for stable sampling.
- **Reinforcement learning**: Adam/RMSProp with carefully clipped gradients and slow $\\beta_2$.
- **Sparse and continual learning**: adaptive rates for rare features; studying decay's role in forgetting.
- **Optimization theory**: convergence under nonstationarity, heavy-tailed noise and relaxed smoothness.
- **Large-batch training**: LAMB/LARS layerwise scaling and the interaction of decay with batch size.`,

    important_papers: `- Duchi J., Hazan E., Singer Y. (2011), *Adaptive Subgradient Methods for Online Learning and Stochastic Optimization*, JMLR 12:2121–2159.
- Tieleman T., Hinton G. (2012), *Lecture 6.5 — RMSProp*, Coursera Neural Networks for Machine Learning.
- Kingma D. P., Ba J. (2015), *Adam: A Method for Stochastic Optimization*, ICLR.
- Reddi S. J., Kale S. J., Kumar S. (2019), *On the Convergence of Adam and Beyond*, ICLR.
- Loshchilov I., Hutter F. (2019), *Decoupled Weight Decay Regularization*, ICLR.
- Zhang G. et al. (2020), *Which Algorithms Should We Now Use for Neural Network Training?*, arXiv:2002.04782 (iterative averaging with AdamW).
- You Y. et al. (2020), *Large Batch Optimization for Deep Learning: Training BERT in 76 minutes*, ICLR (LAMB).`,

    further_reading: `- Kingma & Ba (2015), arXiv:1412.6980 — original Adam.
- Loshchilov & Hutter (2019), arXiv:1711.05101 — derivation of decoupled decay.
- Reddi et al. (2019), arXiv:1904.09237 — convergence counterexample and AMSGrad.
- PyTorch optimizer docs: docs.pytorch.org/docs/stable/optim.html.
- "A Story of Weight Decay" blog posts and the fast.ai discussion threads on AdamW vs L2.`,

    practical_exercises: `1. Implement AdamW from memory and reproduce the step-1 bias-correction numbers ($\\hat m_1=g_1$, $\\hat v_1=g_1^2$) and the $\\theta_1=0.999$ example.
2. Verify scale invariance: run AdamW with $\\epsilon=0$ on losses scaled by $0.01,1,100$ and confirm identical trajectories.
3. On $f=\\tfrac12(100x^2+y^2)$, compare step counts to $f<10^{-3}$ for SGD, momentum, RMSProp and AdamW with a recorded tuning budget.
4. Demonstrate the coupled-decay flaw: on a coordinate with $|\\nabla f|=100$ and $\\lambda=0.1$, compute the effective decay for coupled L2 and decoupled decay.
5. Add AMSGrad to your implementation and reproduce a simple case where $v_t$ shrinks; compare trajectories.
6. Log $m$, $v$ and the step magnitude for a coordinate with sign-alternating gradients; explain the observed shrinkage.`,

    debugging_challenges: `- Training diverges immediately with AdamW: learning rate too large for a sign-like step; add warmup and reduce $\\eta$.
- Decay appears absent: you are using Adam with coupled L2; switch to decoupled \`AdamW\`.
- Loss spikes only after restoring a checkpoint: the step counter was lost, breaking bias correction.
- Gradients explode but Adam steps stay bounded: expected — monitor the *pre-clip* norm to detect instability early.
- NaN in \`v\`: gradients contain NaN or fp16 overflow; enable anomaly detection and keep moments in fp32.
- Large memory footprint: two moment buffers per parameter; try \`fused\`, 8-bit moments or sharding.
- Outperformed by SGD on a vision task: tune SGD momentum and schedule fairly before concluding; AdamW is not universally superior.`,

    advanced_exercises: `1. Prove the bias-correction lemma and the scale-invariance lemma with $\\epsilon=0$; quantify the invariance violation for $\\epsilon>0$.
2. Reproduce the Reddi et al. (2019) counterexample numerically and show AMSGrad's different behaviour.
3. Derive the exact effective decay of coupled L2 under Adam, $\\Delta\\theta_{\\text{decay}}\\approx-\\eta\\lambda\\theta_i/\\sqrt{\\hat v_i}\\approx-\\eta\\lambda\\theta_i/|g_i|$, and plot it against $|g_i|$.
4. Implement AdamW with a per-parameter-group $\\lambda$ (no decay on biases/norms) and verify the norms are unaffected.
5. Compare fused, foreach and naive PyTorch AdamW step times for a 100M-parameter model; explain the speedup.
6. Replace the diagonal preconditioner with a block-diagonal Fisher approximation and discuss the memory/compute trade-off (Shampoo-style).`,

    interview_questions: `- Derive bias correction and explain why it matters at $t=1$.
- Why is Adam approximately scale-invariant, and where does $\\epsilon$ break that?
- Prove that AdamW's weight decay is an exact contraction and explain why coupled L2 is not.
- Is Adam a second-order method? Justify your answer using the shape of the preconditioner.
- What goes wrong with Adam in the Reddi et al. counterexample and how does AMSGrad fix it?
- How much memory does AdamW need relative to SGD for a model with $d$ parameters?
- Where in the training loop should gradient clipping happen, and why?
- When might you prefer SGD+momentum over AdamW, and how would you decide empirically?`,

    research_questions: `- Can a first-order method retain Adam's robustness while provably converging without AMSGrad-style modifications?
- What is the true role of $\\epsilon$ in low-precision training, and can it be scheduled?
- How does decoupled weight decay interact with learning-rate schedules and batch size in LLM pretraining?
- Which moments should be quantised, and what error does 8-bit $v$ introduce in the update?
- Can adaptive preconditioners exploit cross-coordinate correlations affordably at 100B-parameter scale?
- Does Adam's implicit bias explain why transformer fine-tuning generalises differently from SGD?`,

    mastery_assessment: `To pass: (1) derive the moment recursions, bias correction and the $t=1$ numbers without notes; (2) prove scale invariance and the decoupled-decay contraction; (3) implement AdamW from scratch and verify the quadratic and bias-correction assertions; (4) explain the coupled-L2 flaw with actual numbers; (5) identify at least four failure scenarios; (6) answer the interview questions. Complete the linked assessment; reading the page is not mastery.`,

    implementation_submission: `Push a repository with \`adamw.py\` (scratch optimizer with state dict and bias correction), \`tests/test_adamw.py\` (bias correction, scale invariance, quadratic convergence, decay equivalence), \`experiments.ipynb\` (optimizer comparison with a tuning table, decay ablation, $\\beta_2$ sweep), and a \`README.md\` deriving the moments, bias correction and decoupled decay, plus memory calculations for a 7B model. Include the exact reproduction command and a comparison of your step with \`torch.optim.AdamW\` to $10^{-6}$.`,

    completion_criteria: `All of: derivations reproduced on paper; scratch optimizer tests passing and matching PyTorch; optimizer comparison with recorded step counts and tuning budget; decay ablation showing the coupled/decoupled difference with numbers; four failure scenarios explained; assessment score at least 80%; one research question answered in a one-page note citing a paper. Only then mark the concept \`mastered\`.\``,
  },
};
