import type { Concept } from "@/lib/types";

export const gradientDescent: Concept = {
  id: "gradient-descent",
  title: "Gradient Descent",
  domainId: "optimization",
  field: "Optimization",
  subfield: "First-order methods",
  module: "Unconstrained continuous optimization",
  topic: "Iterative descent methods",
  difficulty: "foundational",
  estMinutes: 480,
  status: "deep",
  summary:
    "Gradient descent turns the local geometry of a differentiable loss surface into an iterative algorithm: move opposite the steepest local direction, with a step size justified by a first-order Taylor model.",
  prerequisites: ["partial-derivatives", "directional-derivatives", "taylor-expansion", "convex-functions"],
  related: ["sgd", "momentum", "adam-w", "learning-rate-schedules", "backpropagation", "newtons-method"],
  visual: "descent",
  papers: ["rumelhart1986", "bottou2010"],
  tags: ["optimization", "first-order", "taylor", "convexity"],
  updated: "2026-11-28",
  sections: {
    overview: `Gradient descent is an **iterative optimization algorithm** for minimizing a differentiable objective $f:\\mathbb{R}^d\\to\\mathbb{R}$. Starting from an initial point $\\theta_0$, it repeatedly applies
$$
\\theta_{t+1}=\\theta_t-\\eta_t\\,\\nabla f(\\theta_t),
$$
where $\\nabla f(\\theta_t)$ is the gradient and $\\eta_t>0$ is the learning rate. It is the single most important algorithmic primitive in modern AI: every trained neural network is, at its core, some variant of this recurrence applied to a very high-dimensional loss function.

What makes the update more than a heuristic is the **Taylor model**: near $\\theta_t$,
$$
f(\\theta_t+s)\\approx f(\\theta_t)+\\langle\\nabla f(\\theta_t),s\\rangle .
$$
Among all unit-cost directions, the one that decreases this linear model fastest is $s=-\\nabla f(\\theta_t)/\\lVert\\nabla f(\\theta_t)\\rVert$. Gradient descent takes that direction, scaled by $\\eta_t$.`,

    why_exists: `Most interesting objectives in machine learning cannot be minimized in closed form. For linear regression there is the normal equation $\\theta=(X^\\top X)^{-1}X^\\top y$, but it requires forming and inverting a $d\\times d$ matrix ($O(d^3)$ time, $O(d^2)$ memory) and fails when $X^\\top X$ is singular. For a neural network there is no closed form at all.

Earlier approaches:
- **Analytic stationary-point solving**: set $\\nabla f(\\theta)=0$ and solve. Works for a handful of textbook problems; impossible for nonlinear systems with millions of variables.
- **Coordinate descent / grid search**: optimize one coordinate at a time or enumerate candidates. Suffers the curse of dimensionality.
- **Finite-difference search**: perturb each coordinate, measure the change. Costs $O(d)$ function evaluations per step.

Gradient descent uses **analytic derivatives** obtained by backpropagation or automatic differentiation: one forward and one backward pass gives all $d$ partial derivatives at roughly the cost of one forward pass. That is the reason deep learning became practical.`,

    historical_background: `The method is usually credited to **Cauchy (1847)**, who proposed it for solving systems of equations and explicitly used the phrase "la méthode de la descente la plus rapide". **Robbins and Monro (1951)** introduced stochastic approximation, the statistical ancestor of stochastic gradient descent. In machine learning, **Widrow and Hoff (1960)** used gradient-based adaptation in the ADALINE perceptron; **Rumelhart, Hinton and Williams (1986)** combined backpropagation with gradient descent and made multilayer training practical. **Bottou (1991)** and subsequent work established the stochastic optimization theory used for large-scale learning. Bottou, Curtis and Nocedal (2018) give the modern viewpoint: optimization methods for learning differ from classical numerical optimization because the objective is an expectation and accuracy is limited by statistical error.`,

    fundamental_problem: `Given access to $f$ and (approximately) $\\nabla f$, find $\\theta^{\\star}\\in\\arg\\min_\\theta f(\\theta)$ without solving a global system of equations, using a number of gradient evaluations that is affordable when $d$ is enormous.

Three obstacles make this non-trivial:
1. **Locality**: the gradient describes only an infinitesimal neighborhood; a finite step can overshoot or diverge.
2. **Geometry**: curvature varies across directions. A single scalar step size cannot be ideal for all of them.
3. **Stochasticity**: in learning we usually see $\\tilde\\nabla f(\\theta)=\\nabla f_i(\\theta)$ for one sample or minibatch, an unbiased but noisy estimate.`,

    first_principles: `Start from two facts.

**Fact 1 (directional derivative).** For a unit vector $u$,
$$
D_u f(\\theta)=\\lim_{h\\to0}\\frac{f(\\theta+hu)-f(\\theta)}{h}=\\langle\\nabla f(\\theta),u\\rangle .
$$
By Cauchy–Schwarz, $D_u f\\ge-\\lVert\\nabla f\\rVert$, with equality at $u=-\\nabla f/\\lVert\\nabla f\\rVert$. So the steepest descent direction in Euclidean geometry is exactly the negative gradient.

**Fact 2 (linear approximation).** Taylor's theorem with remainder gives
$$
f(\\theta+s)=f(\\theta)+\\nabla f(\\theta)^\\top s+\\tfrac12 s^\\top\\nabla^2 f(\\theta+\\xi s)\\,s
$$
for some $\\xi\\in[0,1]$. The first-order term predicts decrease $-\\lVert\\nabla f\\rVert^2\\eta$ for a step $s=-\\eta\\nabla f$; the quadratic remainder limits how large $\\eta$ may safely be. If the objective is $L$-smooth ($\\lVert\\nabla f(x)-\\nabla f(y)\\rVert\\le L\\lVert x-y\\rVert$), the descent lemma guarantees
$$
f(\\theta-\\eta\\nabla f(\\theta))\\le f(\\theta)-\\eta\\bigl(1-\\tfrac{L\\eta}{2}\\bigr)\\lVert\\nabla f(\\theta)\\rVert^2,
$$
so any $0<\\eta<2/L$ strictly decreases $f$ whenever the gradient is nonzero. This single inequality is the rigorous core of the method.`,

    prerequisites: `You need: (a) partial derivatives and the gradient as the vector of partials; (b) directional derivatives and the inner-product identity above; (c) Taylor expansion with remainder, to justify the local linear model; (d) Cauchy–Schwarz; (e) convexity and the notion of $L$-smoothness for convergence statements; (f) basic numerical linear algebra to understand why forming normal equations is expensive. See the linked concepts for each.`,

    mathematical_formulation: `**Setup.** $f:\\mathbb{R}^d\\to\\mathbb{R}$ differentiable, $L$-smooth, possibly convex.

**Update.**
$$
\\boxed{\\theta_{t+1}=\\theta_t-\\eta_t g_t},\\qquad g_t=\\nabla f(\\theta_t)\\ \\text{(full batch)}.
$$

**Stochastic version.** With loss $f(\\theta)=\\mathbb{E}_{z\\sim\\mathcal{D}}\\ell(\\theta;z)$ and minibatch $B_t$,
$$
g_t=\\frac{1}{|B_t|}\\sum_{z\\in B_t}\\nabla_\\theta\\ell(\\theta_t;z),\\qquad \\mathbb{E}[g_t]=\\nabla f(\\theta_t).
$$

**Assumptions used in analysis.**
- (A1) Lower bounded: $f^{\\star}=\\inf_\\theta f(\\theta)>-\\infty$.
- (A2) $L$-smooth: $\\lVert\\nabla f(x)-\\nabla f(y)\\rVert\\le L\\lVert x-y\\rVert$.
- (A3) For convex rates: $f$ convex and $\\lVert\\theta^{\\star}-\\theta_0\\rVert\\le R$.
- (A4) For stochastic rates: $\\mathbb{E}\\lVert g_t-\\nabla f(\\theta_t)\\rVert^2\\le\\sigma^2$ (bounded variance) or interpolation/strong-growth conditions.

**Notation dictionary.** See section 8; all symbols are defined there before use.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $\\theta\\in\\mathbb{R}^d$ | parameters (point in weight space) | vector |
| $f(\\theta)$ | objective / loss | scalar |
| $\\nabla f(\\theta)$ | gradient, vector of partial derivatives | vector in $\\mathbb{R}^d$ |
| $\\eta_t>0$ | learning rate at step $t$ | scalar |
| $g_t$ | (possibly stochastic) gradient estimate | vector |
| $L$ | Lipschitz constant of $\\nabla f$; curvature upper bound | scalar |
| $\\mu$ | strong-convexity parameter ($\\mu I\\preceq\\nabla^2f$) | scalar |
| $D_0=\\lVert\\theta_0-\\theta^{\\star}\\rVert$ | initial distance to optimum | scalar |
| $z$ | a data sample | random variable |
| $\\ell(\\theta;z)$ | per-sample loss | scalar |
| $t$ | iteration index | integer |
| $T$ | total number of iterations | integer |
| $\\langle\\cdot,\\cdot\\rangle$ | Euclidean inner product | bilinear form |
| $\\lVert\\cdot\\rVert$ | Euclidean ($\\ell_2$) norm | norm |
| $\\preceq$ | Loewner order on symmetric matrices | relation |`,

    derivation: `**Step 1 — choose a local model.** For a small displacement $s$, Taylor's theorem gives $f(\\theta+s)\\approx f(\\theta)+\\nabla f(\\theta)^\\top s$.

**Step 2 — choose a step budget.** Without curvature information, constrain $\\lVert s\\rVert_2\\le\\delta$. Solve
$$
\\min_{\\lVert s\\rVert\\le\\delta}\\ \\nabla f(\\theta)^\\top s .
$$
By Cauchy–Schwarz the minimizer is $s^\\star=-\\delta\\,\\nabla f(\\theta)/\\lVert\\nabla f(\\theta)\\rVert$.

**Step 3 — absorb normalization into the step size.** Define $\\eta=\\delta/\\lVert\\nabla f(\\theta)\\rVert$, giving $s=-\\eta\\nabla f(\\theta)$. The normalization is redundant because $\\eta$ is tuned anyway.

**Step 4 — enforce sufficient decrease.** Using $L$-smoothness (a.k.a. the descent lemma):
$$
f(\\theta+s)\\le f(\\theta)+\\nabla f(\\theta)^\\top s+\\tfrac L2\\lVert s\\rVert^2 .
$$
Substitute $s=-\\eta\\nabla f(\\theta)$:
$$
f(\\theta_{t+1})\\le f(\\theta_t)-\\eta\\lVert\\nabla f(\\theta_t)\\rVert^2+\\tfrac{L\\eta^2}{2}\\lVert\\nabla f(\\theta_t)\\rVert^2
=f(\\theta_t)-\\eta(1-\\tfrac{L\\eta}{2})\\lVert\\nabla f(\\theta_t)\\rVert^2 .
$$
The right-hand side decreases iff $0<\\eta<2/L$; the coefficient is maximized at $\\eta=1/L$.

**Step 5 — telescope.** Sum over $t=0,\\dots,T-1$ with $\\eta\\le 1/L$:
$$
\\sum_{t=0}^{T-1}\\lVert\\nabla f(\\theta_t)\\rVert^2\\le\\frac{2}{\\eta}\\bigl(f(\\theta_0)-f^{\\star}\\bigr),
$$
hence $\\min_{t<T}\\lVert\\nabla f(\\theta_t)\\rVert=O(1/\\sqrt{T})$. This is a *stationarity* guarantee, not necessarily global optimality when $f$ is nonconvex.

**Step 6 — convex and strongly convex refinements.** For convex $f$ with $\\lVert\\theta_0-\\theta^{\\star}\\rVert\\le D_0$, standard arguments yield $f(\\bar\\theta_T)-f^{\\star}\\le D_0^2/(2\\eta T)=O(1/T)$ for the averaged iterate. For $\\mu$-strongly convex $f$, $f(\\theta_T)-f^{\\star}\\le(1-\\mu/L)^T(f(\\theta_0)-f^{\\star})$: linear convergence with condition number $\\kappa=L/\\mu$.`,

    proofs: `**Lemma (descent lemma).** If $f$ is $L$-smooth then for all $x,y$,
$$f(y)\\le f(x)+\\nabla f(x)^\\top(y-x)+\\tfrac L2\\lVert y-x\\rVert^2.$$
*Proof.* Define $g(t)=f(x+t(y-x))$. Then $g'(t)=\\nabla f(x+t(y-x))^\\top(y-x)$ and
$|g'(t)-g'(0)|\\le\\lVert\\nabla f(x+t(y-x))-\\nabla f(x)\\rVert\\lVert y-x\\rVert\\le Lt\\lVert y-x\\rVert^2$. Integrating from $0$ to $1$: $g(1)-g(0)\\le g'(0)+L\\lVert y-x\\rVert^2/2$. $\\square$

**Theorem (stationarity).** Under A1–A2, constant $\\eta\\le 1/L$, $\\min_{t<T}\\lVert\\nabla f(\\theta_t)\\rVert\\le\\sqrt{2L(f(\\theta_0)-f^{\\star})/T}$.
*Proof.* Rearrange the descent inequality to $\\lVert\\nabla f(\\theta_t)\\rVert^2\\le \\frac{2}{\\eta}[f(\\theta_t)-f(\\theta_{t+1})]$. Sum and telescope; divide by $T$. $\\square$

**Proof intuition.** Every step spends part of the available loss decrease. The total budget $f(\\theta_0)-f^{\\star}$ is finite, so the average squared gradient must shrink like $1/T$.

**Strong-convexity sketch.** For $\\mu$-strongly convex $f$, $\\lVert\\theta_{t+1}-\\theta^{\\star}\\rVert^2\\le(1-\\mu/L)\\lVert\\theta_t-\\theta^{\\star}\\rVert^2$; the geometry is a ball contracting toward the unique optimum at a rate governed by $\\kappa=L/\\mu$.`,

    geometric_interpretation: `Imagine the loss as a landscape. The gradient at a point is a vector perpendicular to the level set $f(\\theta)=c$ passing through that point, pointing uphill. Negative gradient is the normal to the contour pointing downhill. Taking a step of length $\\eta\\lVert\\nabla f\\rVert$ along this normal is the Euclidean-steepest way to leave the current contour.

For a quadratic $f(\\theta)=\\tfrac12\\theta^\\top A\\theta-b^\\top\\theta$ with eigenvalues $\\lambda_{\\min},\\lambda_{\\max}$, the contours are ellipses. Gradient steps zig-zag because the gradient is normal to elongated ellipses rather than pointing at the center. Stable steps require $\\eta<2/\\lambda_{\\max}$. At the optimal constant step $\\eta^{\\star}=2/(\\lambda_{\\max}+\\lambda_{\\min})$ the error contracts by $(\\kappa-1)/(\\kappa+1)$ per step, where $\\kappa=\\lambda_{\\max}/\\lambda_{\\min}$; other step sizes converge more slowly. Geometry, not just "slope", controls speed.`,

    visual_explanation: `Use the interactive **Gradient Descent Playground** in the Practical Labs section. It plots contours of a user-selected surface (quadratic bowl, Rosenbrock, saddle) and the trajectory of the iterate. Toggle: (i) step size — watch divergence above $2/L$; (ii) momentum — watch the zig-zag damp; (iii) conditioning — stretch the ellipse and observe the slowdown. The plotted quantity $\\Delta_t=f(\\theta_t)-f(\\theta^{\\star})$ should match the theoretical $O(1/t)$ envelope on convex surfaces. The visualizer displays the current $f$, $\\lVert\\nabla f\\rVert$, and $\\eta$ so you can connect geometry to the update equation.`,

    numerical_example: `Minimize $f(x,y)=\\tfrac12(x^2+10y^2)$; here $A=\\mathrm{diag}(1,10)$, $L=10$, $\\eta=0.05<2/L=0.2$.

Start $\\theta_0=(10,10)$, $\\nabla f=(x,10y)=(10,100)$.
- $t=1$: $\\theta_1=(10-0.05\\cdot10,\\,10-0.05\\cdot100)=(9.5,5)$. $f_0=550$, $f_1=45.125+125=170.125$.
- $t=2$: $\\nabla f=(9.5,50)$, $\\theta_2=(9.025,2.5)$, $f_2\\approx40.73+31.25=71.98$.
- $t=3$: $\\theta_3=(8.57375,1.25)$, $f_3\\approx36.75+7.81=44.56$.

The $y$ component converges at rate $(1-10\\eta)=0.5$, the $x$ component at $(1-\\eta)=0.95$: after 10 steps $y$ is essentially optimal while $x$ is still far away. This is the conditioning effect: a single scalar step size is forced to be small by the steep direction, slowing the flat direction.

If instead $\\eta=0.25>2/L$, the $y$ coordinate multiplies by $1-10(0.25)=-1.5$ each step and diverges geometrically.`,

    real_world_analogy: `A hiker in fog wants to reach the lowest point of a valley. They can feel the local slope under their feet but cannot see the whole landscape. The rational policy: face downhill along the steepest local slope and take a careful step. A long step (large $\\eta$) can overshoot into a higher region; a tiny step wastes time. A topographical map with tightly spaced contours is a high-curvature direction; widely spaced contours are flat. The hiker's zig-zag in an elongated valley mirrors gradient descent on an ill-conditioned quadratic.`,

    algorithm_pseudocode: `\`\`\`
algorithm GradientDescent(f, grad_f, theta_0, eta, T, tolerance):
    theta <- theta_0
    for t = 0 .. T-1:
        g <- grad_f(theta)                # analytic / autodiff, O(cost of f)
        if norm(g) < tolerance: break     # first-order stationarity
        theta <- theta - eta * g          # the update
        if verbose: log(f(theta), norm(g))
    return theta
# Stochastic variant: replace g by mean grad_f_i over minibatch B_t;
# optionally decay eta_t.
\`\`\`
`,

    implementation_scratch: `\`\`\`python
import numpy as np

def gradient_descent(f, grad, theta0, lr=0.05, n_steps=200, tol=1e-10):
    """Minimise f by vanilla gradient descent. Pure NumPy, no autodiff."""
    theta = np.array(theta0, dtype=float).copy()
    history = []
    for t in range(n_steps):
        g = grad(theta)
        history.append((t, f(theta), np.linalg.norm(g)))
        if np.linalg.norm(g) < tol:
            break
        theta -= lr * g
    return theta, history

# Worked quadratic: f = 0.5 x^2 + 5 y^2  => grad = (x, 10y)
f = lambda w: 0.5*w[0]**2 + 5*w[1]**2
grad = lambda w: np.array([w[0], 10*w[1]])
theta, hist = gradient_descent(f, grad, [10.0, 10.0], lr=0.05, n_steps=200)
assert np.allclose(theta, [0, 0], atol=1e-3), theta
print(theta, hist[0], hist[-1])
\`\`\`
`,

    implementation_library: `\`\`\`python
import torch

# Autodiff removes the need to hand-derive grad for every model.
w = torch.tensor([10.0, 10.0], requires_grad=True)
opt = torch.optim.SGD([w], lr=0.05)     # production optimizer = same recurrence
for t in range(200):
    loss = 0.5*w[0]**2 + 5*w[1]**2
    opt.zero_grad(set_to_none=True)      # avoid accumulating stale gradients
    loss.backward()                      # fills w.grad
    opt.step()                           # w <- w - lr * w.grad
print(w.detach())
\`\`\`
For large models use \`torch.optim.AdamW\` (section on AdamW) and wrap the loop in \`torch.cuda.amp.autocast\` for mixed precision. The recurrence is unchanged; only the preconditioner and dtype change.`,

    code_walkthrough: `**Scratch version.** \`grad(theta)\` returns the analytic gradient. \`theta -= lr * g\` is an in-place update; copying \`theta0\` avoids mutating the caller's array. The history tuple records loss and gradient norm so you can verify the theoretical decrease inequality numerically.

**PyTorch version.** \`requires_grad=True\` builds a dynamic computational graph during the forward pass. \`loss.backward()\` applies the chain rule in reverse topological order (backpropagation), accumulating into \`.grad\`. \`zero_grad(set_to_none=True)\` clears buffers *before* the next backward, because PyTorch accumulates gradients by default — this is the most common bug in hand-written training loops. \`opt.step()\` performs the update. Nothing in the loop is specific to this quadratic: replace \`loss\` by any differentiable model output.`,

    tensor_memory_analysis: `For a parameter tensor of shape $S=(s_1,\\dots,s_k)$ ($d=\\prod s_i$ elements) in fp32 you need:
- parameters: $4d$ bytes;
- gradient buffer: $4d$ bytes;
- optimizer state: $0$ for SGD, $8d$ for Adam (two moment estimates);
- activations: depends on the forward graph, often $O(d)$ per layer times batch size.

A full update touches parameters and gradients at least twice (read in the step, write back). On a GPU this is memory-bandwidth bound: with bandwidth $B$ bytes/s, the minimum step time is roughly $8d/B$ for SGD. For a 7B-parameter model in fp32, weights and gradients alone occupy $2\times 7\times10^9\times4$ bytes $=56$ GB, and a full update reads and writes most of that traffic per step. This is why mixed precision and fused optimizers matter.`,

    time_complexity: `Per iteration: $O(\\mathrm{cost}(f)+d)$ for a full-batch gradient (finite differences would be $O(d\\,\\mathrm{cost}(f))$). With $T$ iterations, $O(T(\\mathrm{cost}(f)+d))$. Minibatch of size $b$ costs $O(b\\,\\mathrm{cost}(\\ell))$ and gives an unbiased gradient with variance $O(1/b)$, so there is a trade-off between per-step cost and gradient quality. Convergence iterations: $O(1/\\varepsilon^2)$ to reach $\\lVert\\nabla f\\rVert\\le\\varepsilon$ in the nonconvex smooth case; $O(1/\\varepsilon)$ for convex function-value suboptimality; $O(\\log(1/\\varepsilon))$ when strongly convex.`,

    space_complexity: `Parameters $O(d)$ plus a gradient buffer $O(d)$, both required by any first-order method. SGD adds no optimizer state beyond that gradient buffer; Adam adds two moment buffers, $O(2d)$. Backpropagation storage is $O(\\mathrm{activations})$, which can be reduced to $O(\\sqrt{L})$ with checkpointing at the cost of extra forward recomputation.`,

    experimental_demonstration: `Run the scratch implementation on $f(x,y)=0.5x^2+5y^2$ with $\\eta\\in\\{0.01,0.05,0.19,0.21\\}$ and record: number of steps to $\\lVert\\nabla f\\rVert<10^{-3}$, final error, and whether the trajectory diverged. Expected (gradient norm $<10^{-3}$): $\\eta=0.01$ takes about 916 steps, $\\eta=0.05$ about 180, $\\eta=0.19$ oscillates but converges, $\\eta=0.21$ diverges. Then repeat on the Rosenbrock function $f=(1-x)^2+100(y-x^2)^2$; you will see that curvature variation produces a long curved valley and slow progress — motivating momentum and adaptive methods. Plot $\\log(f_t-f^{\\star})$ vs $t$; the slope should match theory on the quadratic.`,

    benchmark_results: `Do not trust universal speed claims. On the quadratic above, gradient descent with $\\eta=1/L=0.1$ reaches $10^{-3}$ gradient norm in about 88 steps; Newton's method reaches machine precision in 1 step because the Hessian is constant. On logistic regression on a moderately conditioned dataset, gradient descent and L-BFGS are competitive; on ill-conditioned deep-network objectives, SGD+momentum and AdamW are the practical defaults. Always report the conditioning of your problem, the step-size rule, and the metric (gradient norm vs. function gap vs. test accuracy). There is no legitimate single number that ranks optimizers across all problems.`,

    limitations: `- Requires differentiable objectives (or a surrogate); nonsmooth terms need subgradients or proximal steps.
- A single global scalar step size ignores anisotropic curvature.
- Sensitive to feature scaling: unnormalized features produce ill-conditioned geometry.
- In nonconvex problems it converges only to a stationary point, which may be a saddle or a poor local minimum.
- Stochastic noise prevents exact convergence with constant step size; decay is needed.
- Can be trapped in flat regions where gradients are nearly zero.
- Very large batches lose the implicit regularization and noise benefits of SGD.`,

    failure_scenarios: `1. **Divergence**: $\\eta>2/L$. On the quadratic, $y_t$ grows by factor $|1-\\eta\\lambda_{\\max}|>1$.
2. **Vanishing gradients**: saturated sigmoid/tanh layers produce gradients near zero; training stalls. Fixed by initialization, normalization, ReLU-family activations, residuals.
3. **Exploding gradients**: recurrent networks multiply Jacobians over time; clip the global norm.
4. **Saddle trapping**: at a saddle $\\nabla f=0$, descent stops even though better points exist; stochastic noise and momentum help escape.
5. **Bad scaling**: features on wildly different scales create elongated contours; standardize inputs.
6. **Accumulated gradients in PyTorch**: forgetting \`zero_grad()\` adds old gradients to new ones and corrupts the update.`,

    common_misconceptions: `- "Gradient descent always finds the global minimum." False: only guaranteed for convex $f$; nonconvex objectives have many stationary points.
- "The gradient points to the minimum." It points to steepest *local* ascent in Euclidean geometry, not toward the global optimum.
- "Smaller learning rate is always safer." It is safer but slower; $\\eta=1/L$ is the standard choice that guarantees the descent-lemma bound, not the optimal step. For a quadratic with eigenvalues in $[\\mu,L]$ the optimal constant step is $2/(L+\\mu)$.
- "More iterations always improve test accuracy." Training loss may fall while generalization degrades; monitor validation metrics.
- "Stochastic gradient is a worse gradient." It is unbiased; its noise is often beneficial for escaping sharp minima.
- "Gradient descent is the same as backpropagation." Backprop computes the gradient; gradient descent uses it to update weights.`,

    alternatives: `- **Momentum / Nesterov acceleration**: accumulate past gradients to smooth noisy directions and accelerate flat ones.
- **Adaptive methods (AdaGrad, RMSProp, Adam/AdamW)**: per-coordinate preconditioning.
- **Second-order (Newton, quasi-Newton L-BFGS, natural gradient)**: use curvature, faster per-iteration but $O(d^2)$ storage or approximations.
- **Coordinate descent**: useful for sparse/separable objectives.
- **Derivative-free (CMA-ES, evolution strategies, SPSA)**: when gradients are unavailable or non-differentiable.
- **Conjugate gradient**: efficient for large linear systems and quadratics.`,

    related_concepts: `\`Partial derivatives → directional derivative → gradient → Taylor expansion → descent lemma → gradient descent → SGD → momentum → AdamW → learning-rate schedules → backpropagation → automatic differentiation → convexity → smoothness → convergence rates.\``,

    research_applications: `- **Optimization theory**: sharper convergence bounds under relaxed smoothness, interpolation, and heavy-tailed noise.
- **Deep learning**: understanding why SGD finds generalizing minima; implicit bias and sharpness-aware minimization.
- **LLM training**: step-size scheduling, warmup, gradient clipping, and loss-spike mitigation at scale.
- **Federated / distributed optimization**: averaging, communication compression, local SGD.
- **Meta-learning**: learned optimizers that emit updates.
- **Scientific ML**: physics-informed losses with stiff, ill-conditioned landscapes.`,

    important_papers: `- Cauchy A. L. (1847), *Méthode générale pour la résolution des systèmes d'équations simultanées*, C. R. Acad. Sci. Paris — original steepest descent.
- Robbins H., Monro S. (1951), *A Stochastic Approximation Method*, Annals of Mathematical Statistics — foundation of SGD.
- Rumelhart D., Hinton G., Williams R. (1986), *Learning representations by back-propagating errors*, Nature — backprop + gradient-based training.
- Bottou L. (1991), *Stochastic gradient learning in neural networks*, Neuro-Nîmes.
- Bottou L., Curtis F. E., Nocedal J. (2018), *Optimization methods for large-scale machine learning*, SIAM Review. DOI: 10.1137/16M1080173.
- Nesterov Y. (1983/2004), *Introductory Lectures on Convex Optimization* — rates and acceleration.`,

    further_reading: `- Boyd & Vandenberghe, *Convex Optimization* (2004), chapters 9–10 — free PDF at stanford.edu/~boyd/cvxbook.
- Nocedal & Wright, *Numerical Optimization* (2nd ed., 2006), chapters 2–3.
- Bottou et al. (2018), SIAM Review 60(2):223–311.
- Stanford CS231n notes on optimization: cs231n.github.io/optimization-1/.
- PyTorch documentation: torch.optim — docs.pytorch.org/docs/stable/optim.html.`,

    practical_exercises: `1. Implement \`gradient_descent\` above from memory; verify it on the quadratic to $10^{-6}$.
2. Derive the gradient of $f(w)=\\frac1{2n}\\lVert Xw-y\\rVert^2+\\frac{\\lambda}{2}\\lVert w\\rVert^2$ and implement GD; compare with the closed-form ridge solution.
3. Plot the trajectory for $\\eta=0.01,0.05,0.19,0.21$; identify the divergence threshold empirically and compare with $2/L$.
4. Reimplement the update with finite differences ($g_i=(f(\\theta+he_i)-f(\\theta-he_i))/(2h)$) and compare accuracy and runtime.
5. Run on Rosenbrock from three starting points; report steps to convergence or failure.`,

    debugging_challenges: `- Your loss increases every step. Check the sign of the update and whether $\\eta>2/L$.
- Loss decreases then explodes after step 200. Look for numerical overflow or a learning rate schedule that increased $\\eta$.
- PyTorch loss will not decrease. Did you call \`zero_grad()\`? Are parameters on the same device as data? Is \`requires_grad=True\`?
- Gradient norm is exactly zero. Check for saturated activations, detached tensors, or a constant loss.
- GPU is slower than CPU. Small tensors are launch-bound; batch operations or use fused kernels.`,

    advanced_exercises: `1. Prove the $O(1/T)$ convex rate for the averaged iterate yourself.
2. Implement gradient descent with backtracking Armijo line search and verify the sufficient-decrease condition.
3. Implement a preconditioned update $\\theta_{t+1}=\\theta_t-\\eta P^{-1}g_t$; study $P=\\mathrm{diag}(\\lambda_i)$ on the quadratic and relate to condition number.
4. Reproduce a loss spike in a small transformer training run and diagnose it via gradient-norm logging.
5. Derive and implement the natural-gradient step for a Bernoulli model; compare to ordinary GD in parameter space.`,

    interview_questions: `- Derive the $2/L$ step-size bound from the descent lemma.
- Why does a large condition number slow gradient descent? Give the exact rate for a quadratic.
- Distinguish SGD, minibatch GD and full-batch GD in terms of bias, variance and cost.
- Why do we decay the learning rate? What goes wrong with a constant rate under noisy gradients?
- Prove that the negative gradient is the steepest descent direction under the Euclidean norm. Under what norm is it not?
- When would you prefer L-BFGS over Adam?`,

    research_questions: `- Can we certify convergence under relaxed smoothness without knowing $L$ a priori?
- How does gradient noise covariance affect the implicit bias toward flat minima?
- What is the exact role of learning-rate decay in generalization for overparameterized models?
- Can learned preconditioners beat AdamW consistently across architectures, and how should this be evaluated fairly?
- How do we design step-size rules for objectives with heavy-tailed gradient noise?`,

    mastery_assessment: `To pass: (1) derive the update from a first-order Taylor model and Cauchy–Schwarz without notes; (2) prove the descent inequality and the $2/L$ bound; (3) implement GD from scratch and verify the quadratic example numerically; (4) explain divergence, saddle trapping and conditioning with concrete examples; (5) answer the interview questions above. Complete the linked assessment in the Assessments section, which mixes derivation, numerical and debugging items. Self-reporting a read is not mastery.`,

    implementation_submission: `Push a repository containing: \`gd.py\` (scratch implementation), \`experiments.ipynb\` (the four step-size runs and Rosenbrock), a \`README.md\` with derivations and observed vs. theoretical rates, and a test file asserting convergence on the quadratic and divergence for $\\eta>2/L$. Include a plot of $\\log(f_t-f^{\\star})$ and a short note on which assumptions held. Submit the repository URL and the exact command to reproduce your results.`,

    completion_criteria: `All of: every section of this page read and the derivation reproduced on paper; scratch implementation passing tests; three experiments with recorded numbers and plots; assessment score at least 80%; one failure case reproduced and explained; research question answered with a one-page note citing at least one paper. Only then may the concept be marked \`mastered\` in the task system.\``,
  },
};
