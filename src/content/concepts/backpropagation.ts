import type { Concept } from "@/lib/types";

export const backpropagation: Concept = {
  id: "backpropagation",
  title: "Backpropagation and Computational Graphs",
  domainId: "deep-learning",
  field: "Deep Learning",
  subfield: "Training mechanics",
  module: "Gradient computation",
  topic: "Reverse-mode automatic differentiation",
  difficulty: "intermediate",
  estMinutes: 200,
  status: "deep",
  summary:
    "Backpropagation is reverse-mode automatic differentiation: it composes local derivatives in reverse topological order of a computational graph, obtaining the gradient of one scalar loss with respect to every parameter at roughly the cost of one forward pass.",
  prerequisites: ["partial-derivatives", "chain-rule", "gradient-descent", "computational-graphs", "matrix-calculus"],
  related: ["automatic-differentiation", "gradient-descent", "sgd", "softmax-cross-entropy", "rmsnorm", "self-attention", "forward-mode-autodiff"],
  visual: "computational-graph",
  papers: ["rumelhart1986", "bottou2018", "adam2015", "lenet1998"],
  tags: ["autodiff", "chain-rule", "adjoints", "vjp", "training"],
  updated: "2026-11-28",
  sections: {
    overview: `Backpropagation ("backprop") is an algorithm for computing derivatives through a **computational graph**. A computation such as $\\hat y=\\sigma(W_2\\,\\mathrm{ReLU}(W_1x+b_1)+b_2)$ is represented as a directed acyclic graph (DAG) whose nodes are elementary operations (matrix multiply, bias add, ReLU, sigmoid, loss) and whose edges carry intermediate values.

The algorithm has two phases:
1. **Forward pass**: evaluate every node in topological order, storing its value.
2. **Backward pass**: starting from the scalar loss $L$ with adjoint $\\bar L=1$, visit nodes in reverse topological order and push derivatives backward using the multivariable chain rule.

For each node $v_i$ we store the **adjoint** $\\bar v_i=\\partial L/\\partial v_i$. The recurrence is
$$
\\bar v_i=\\sum_{j\\in\\mathrm{children}(i)}\\bar v_j\\,\\frac{\\partial v_j}{\\partial v_i}\\Big|_{\\text{forward values}},
$$
i.e. sum the "sensitivity coming from downstream" weighted by each local derivative. Because a scalar output has one adjoint seed, reverse mode obtains **all** $d$ partial derivatives in one sweep — the reason deep networks with billions of parameters are trainable.`,

    why_exists: `Three ways to get derivatives were available before reverse-mode AD became standard:

- **Finite differences**: $g_i\\approx(f(\\theta+he_i)-f(\\theta-he_i))/(2h)$ costs $2d$ forward evaluations. For $d=10^9$ parameters this is physically impossible, and it is inaccurate ($h$ trades truncation against roundoff; best relative error is about $\\sqrt{\\epsilon_{\\text{mach}}}\\approx10^{-8}$ in double precision, far worse in fp16).
- **Symbolic differentiation**: expand the derivative expression algebraically. It produces exponentially large expressions and cannot handle control flow or data-dependent graphs.
- **Forward-mode AD**: propagate tangents $\\dot v_i=\\partial v_i/\\partial\\theta_1$ alongside values. One pass gives derivatives with respect to **one** input direction; a full gradient needs $d$ passes, i.e. $O(dC)$ work.

Reverse mode flips this: because neural-network losses are scalar functions of a huge parameter vector, one forward + one backward sweep yields the whole gradient in $O(C)$, where $C$ is the forward cost. That single asymmetry is why backpropagation, not forward mode, powers deep learning.`,

    historical_background: `The mathematical core predates neural networks. **Seppo Linnainmaa (1970)** published the reverse mode of automatic differentiation (he called it "the representation of the computed result as a Taylor expansion" and described the reverse accumulation of derivatives); his master's thesis is often cited as the first published reverse-mode AD algorithm. **Paul Werbos (1974)** described applying such a procedure to neural networks in his Harvard PhD thesis. **David Parker (1985)** independently derived it for connectionist models. **Rumelhart, Hinton and Williams (1986)** popularized the method in the seminal Nature paper "Learning representations by back-propagating errors", combining it with gradient descent and demonstrating hidden-layer representations. **Schmidhuber (2015)** provides a historical survey; **Baydin, Pearlmutter, Radul and Siskind (2018)** give the modern AD survey that unifies backprop with reverse-mode AD. Today frameworks (PyTorch, JAX, TensorFlow) treat backprop as a special case of differentiable programming.`,

    fundamental_problem: `Given a scalar objective $L=f(x;\\theta)$ built from elementary differentiable operations, compute $\\nabla_\\theta L\\in\\mathbb{R}^d$ **exactly** (to floating-point precision) and **efficiently** (a small constant multiple of the cost of evaluating $L$), without forming the full Jacobian of any intermediate layer.

Two structural facts make this possible:
1. The composition is a DAG, so a topological order exists and local derivatives can be composed without cycles.
2. The output is scalar, so the adjoint at the output is the scalar $1$ and reverse accumulation is well-defined with a single seed.

The hard part is bookkeeping: you must retain the forward values needed to evaluate local derivatives (e.g. $\\sigma'(a)$ needs $a$) and you must sum contributions from every downstream consumer before a node's adjoint is final.`,

    first_principles: `Start from the **multivariable chain rule**. Suppose node $v_i$ feeds nodes $v_{j_1},\\dots,v_{j_k}$, and $L$ depends on $v_i$ only through them. Then
$$
\\frac{\\partial L}{\\partial v_i}=\\sum_{m=1}^{k}\\frac{\\partial L}{\\partial v_{j_m}}\\frac{\\partial v_{j_m}}{\\partial v_i}.
$$
Written with adjoints, $\\bar v_i=\\sum_m \\bar v_{j_m}\\,\\partial v_{j_m}/\\partial v_i$. This is recursive: to know $\\bar v_i$ you need adjoints of **consumers**, which are later in the graph. Hence process nodes in reverse topological order — consumers before producers.

**Local rules** for common nodes (evaluated at forward values):
- Add: $v_i=a+b\\Rightarrow \\bar a\\)+=$\\bar v_i$, $\\bar b$+=$\\bar v_i$.
- Multiply: $v_i=ab\\Rightarrow \\bar a$+=$\\bar v_i b$, $\\bar b$+=$\\bar v_i a$.
- Matrix multiply: $V_i=AB\\Rightarrow \\bar A$+=$\\bar V_i B^\\top$, $\\bar B$+=$A^\\top\\bar V_i$.
- Unary $\\phi$: $v_i=\\phi(a)\\Rightarrow \\bar a$+=$\\bar v_i\\,\\phi'(a)$.

Each rule is just the chain rule applied to one elementary op. "Backpropagation" is nothing more than these rules executed in the right order.`,

    prerequisites: `Required background: (a) partial derivatives and the gradient as a vector; (b) the multivariable chain rule, including the Jacobian matrix $J_{ij}=\\partial v_i/\\partial x_j$; (c) matrix calculus identities such as $\\partial(A B)/\\partial A$ and the transpose pattern in VJPs; (d) directed acyclic graphs and topological sorting; (e) gradient descent, since backprop supplies the gradient it consumes; (f) basic numerical precision concepts to understand gradient checking. See the linked concepts for each.`,

    mathematical_formulation: `**Graph.** Let $G=(V,E)$ with nodes $v_1,\\dots,v_n$ in topological order and $v_n=L\\in\\mathbb{R}$. Each node is $v_i=\\phi_i\\big((v_p)_{p\\in\\mathrm{pa}(i)}\\big)$ for elementary $\\phi_i$.

**Forward pass.** For $i=1,\\dots,n$: compute and cache $v_i$ and any quantities needed for $\\phi_i'$ (e.g. the pre-activation of a sigmoid).

**Backward pass.** Initialize $\\bar v_n=1$ and $\\bar v_i=0$ for $i<n$. For $i=n-1,\\dots,1$:
$$
\\bar v_i=\\sum_{j:\\,i\\to j}\\big(J_{\\phi_j}\\big|_{v}\\big)^\\top\\bar v_j ,
$$
where $J_{\\phi_j}|_{v}$ is the Jacobian of node $j$ with respect to its input $v_i$, evaluated at cached forward values. The operation $v\\mapsto J^\\top v$ is a **vector-Jacobian product (VJP)**.

**Parameter gradients.** If $\\theta$ are leaf nodes (inputs to the graph), $\\nabla_\\theta L=\\bar\\theta$ after the sweep.

**Key identity (pathwise form).** Unrolling the recurrence gives
$$
\\frac{\\partial L}{\\partial v_i}=\\sum_{\\text{paths }i\\to n}\\prod_{e\\in\\text{path}}\\frac{\\partial v_{\\text{head}(e)}}{\\partial v_{\\text{tail}(e)}},
$$
so backprop efficiently sums sensitivity over **all** paths from a node to the loss without enumerating them.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $G=(V,E)$ | computational graph of elementary ops | DAG |
| $v_i$ | value of node $i$ (cached in forward pass) | tensor |
| $\\bar v_i=\\partial L/\\partial v_i$ | adjoint / cotangent of node $i$ | tensor, same shape as $v_i$ |
| $\\mathrm{pa}(i)$, $\\mathrm{children}(i)$ | parents and consumers of node $i$ | index sets |
| $\\phi_i$ | elementary function computed at node $i$ | differentiable map |
| $J_{\\phi_i}$ | Jacobian of node $i$ w.r.t. its inputs | matrix / linear operator |
| $\\bar v_i = J^\\top \\bar u$ | vector-Jacobian product (VJP) | linear map application |
| $\\theta$ | leaf/parameter nodes | tensors |
| $L$ | scalar loss, root of the graph | scalar |
| $C$ | cost of one forward evaluation | flops |
| $\\epsilon_{\\text{mach}}$ | machine precision (~$10^{-16}$ fp64) | scalar |`,

    derivation: `**Step 1 — set up a concrete graph.** Consider the scalar network
$$a=wx+b,\\qquad z=\\sigma(a)=\\frac{1}{1+e^{-a}},\\qquad L=(z-y)^2 .$$
Nodes in order: $v_1=w,\\ v_2=x,\\ v_3=b,\\ v_4=a,\\ v_5=z,\\ v_6=e=z-y,\\ v_7=L=e^2$.

**Step 2 — forward pass with numbers.** Take $w=2$, $x=1$, $b=0$, $y=0.8$. Then $a=2$, $z=\\sigma(2)=0.880797$, $e=0.080797$, $L=0.0065282$. Cache $a$ (needed for $\\sigma'$) and $e$.

**Step 3 — seed the adjoint.** $L$ is the output, so $\\bar L=\\partial L/\\partial L=1$.

**Step 4 — walk backward through each node.**
- Square: $L=e^2\\Rightarrow \\bar e=\\bar L\\cdot 2e=1\\cdot0.161594=0.161594$.
- Subtract: $e=z-y\\Rightarrow \\bar z=\\bar e=0.161594$ (and $\\bar y=-\\bar e$, ignored since $y$ is data).
- Sigmoid: $z=\\sigma(a)$, $\\sigma'(a)=\\sigma(a)(1-\\sigma(a))=0.880797\\times0.119203=0.104994$, so $\\bar a=\\bar z\\,\\sigma'(a)=0.161594\\times0.104994=0.016966$.
- Affine: $a=wx+b\\Rightarrow \\bar w=\\bar a\\,x=0.016966$, $\\bar b=\\bar a=0.016966$, $\\bar x=\\bar a\\,w=0.033932$.

**Step 5 — verify.** Central difference with $h=10^{-3}$: $(L(2.001)-L(1.999))/(2h)\\approx0.01697$, matching $\\bar w=0.016966$ to about 4 digits (difference limited by the finite-difference truncation error). This is the standard **gradient check**.

**Step 6 — generalise.** For vector/matrix nodes, replace scalar multiplications by VJPs: $\\bar A$+=$\\bar V B^\\top$ and $\\bar B$+=$A^\\top\\bar V$ for $V=AB$. Nothing else changes.`,

    proofs: `**Lemma 1 (correctness of reverse accumulation).** After the backward sweep, $\\bar v_i=\\partial L/\\partial v_i$ for every node $i$.

*Proof (backward induction on topological position).* For the root $v_n=L$, $\\bar v_n=1=\\partial L/\\partial L$. Assume the claim holds for all consumers $j$ of node $i$ (they are later in topological order and hence already processed). By the multivariable chain rule, $\\partial L/\\partial v_i=\\sum_{j:i\\to j}(\\partial L/\\partial v_j)(\\partial v_j/\\partial v_i)=\\sum_{j:i\\to j}\\bar v_j J_{ji}$, which is exactly the update the algorithm performs. $\\square$

**Lemma 2 (cost).** Reverse mode evaluates the gradient of a scalar output in at most $c$ times the forward cost, for a small constant $c$ (typically $2\\le c\\le4$).

*Proof sketch.* Each elementary forward op of cost $c_i$ has a VJP of cost $O(c_i)$ (matrix multiply's VJP is two matrix multiplies; elementwise ops' VJPs are elementwise). Summing over nodes gives backward work $O(\\sum_i c_i)=O(C)$; together with the forward pass, total work is $O(C)$ and empirically about $3C$. $\\square$

**Lemma 3 (path-sum identity).** $\\partial L/\\partial v_i=\\sum_{\\text{paths }p:i\\to n}\\prod_{e\\in p}\\partial v_{\\text{head}(e)}/\\partial v_{\\text{tail}(e)}$ for a DAG with scalar output.

*Proof.* Expand the recursive chain rule; each consumer contributes products over paths through it, and because the graph is acyclic the recursion terminates at the root with no repeated paths. $\\square$

**Proof intuition.** Backprop is dynamic programming over the DAG: the adjoint at a node is a cached "influence on the loss", so an exponential number of paths is summed with linear work.`,

    geometric_interpretation: `Think of the forward pass as pushing a **tangent vector** forward through linear maps (forward mode): a perturbation $\\delta x$ becomes $\\delta v = J\\,\\delta x$. The backward pass pulls a **cotangent vector** back: a sensitivity $\\bar L$ on the output becomes $\\bar x=J^\\top\\bar L$ on the input. Cotangents live in the dual space; the adjoint is the gradient expressed in the primal space via the Euclidean inner product.

Geometrically, each layer's Jacobian maps "how inputs move" to "how outputs move"; its transpose maps "how much the output matters" back to "how much the input matters". Backprop composes these transpose maps from the loss backward to the parameters. The resulting gradient is the direction of steepest increase in weight space, so gradient descent moves opposite it.`,

    visual_explanation: `Draw the small graph $w,x\\to a\\to z\\to e\\to L$ (with $b\\to a$, $y\\to e$) as boxes with forward arrows left-to-right. Annotate each forward arrow with its value ($a=2$, $z=0.8808$, $e=0.0808$, $L=0.0065282$). Then draw backward arrows right-to-left, labelled with adjoints ($\\bar L=1$, $\\bar e=0.1616$, $\\bar z=0.1616$, $\\bar a=0.01697$, $\\bar w=\\bar b=0.01697$, $\\bar x=0.03393$). The backward arrows fan out at "add" and "multiply" nodes (multiple contributions summed) and shrink or grow at nonlinear nodes depending on the local derivative magnitude. Use the interactive **Computational Graph Playground** to hover a node and see both its value and adjoint, and to compare with a finite-difference perturbation of that node.`,

    numerical_example: `Use the graph above with $w=2,x=1,b=0,y=0.8$:

| Node | Forward value | Adjoint (backward) |
|---|---|---|
| $w$ | 2 | 0.016966 |
| $x$ | 1 | 0.033932 |
| $b$ | 0 | 0.016966 |
| $a=wx+b$ | 2 | 0.016966 |
| $z=\\sigma(a)$ | 0.880797 | 0.161594 |
| $e=z-y$ | 0.080797 | 0.161594 |
| $L=e^2$ | 0.0065282 | 1 |

Check $\\partial L/\\partial a=\\partial L/\\partial z\\cdot\\sigma'(a)=0.161594\\times0.104994=0.016966$; and $\\partial L/\\partial w=\\partial L/\\partial a\\cdot x=0.016966\\times1=0.016966$, while $\\partial L/\\partial x=\\partial L/\\partial a\\cdot w=0.016966\\times2=0.033932$ — the parameter and the input differ by the factor $w$ because the same sensitivity is multiplied by different local derivatives. Finite differences agree to four significant figures, confirming the sweep.`,

    real_world_analogy: `Imagine a factory supply chain. The forward pass turns raw materials (parameters and inputs) into a finished product (the loss), recording how much of each intermediate was used. Now ask: "if the final customer value changes by one dollar, how much does each supplier's contribution matter?" The answer propagates **backward** along the chain: each station distributes blame/credit to its suppliers in proportion to its local recipe derivative, and stations with multiple outgoing products sum their contributions. No supplier is consulted directly — only local recipes and recorded quantities are needed. That is backpropagation.`,

    algorithm_pseudocode: `\`\`\`
algorithm Backpropagate(G, values, loss_node, parameters):
    # G in topological order v[1..n]; values[i] cached from forward pass
    for i = 1 .. n: adjoint[i] <- 0
    adjoint[loss_node] <- 1
    for i = n-1 downto 1:                 # reverse topological order
        acc <- 0
        for each edge (v[i] -> v[j]):
            J_local <- local_derivative(op[j], values)  # d v[j] / d v[i]
            acc <- acc + J_local^T @ adjoint[j]         # VJP
        adjoint[i] <- adjoint[i] + acc
    return [adjoint[p] for p in parameters]            # the gradient
# Memory optimisation: release values[i] once all its consumers are processed.
\`\`\`
`,

    implementation_scratch: `\`\`\`python
import math

class Value:
    """Minimal reverse-mode AD node (scalar)."""
    def __init__(self, data, parents=(), op=""):
        self.data, self.parents, self.op = data, parents, op
        self.grad = 0.0
        self._backward = lambda: None

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            self.grad  += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            self.grad  += out.grad * other.data
            other.grad += out.grad * self.data
        out._backward = _backward
        return out

    def __sub__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data - other.data, (self, other), "-")
        def _backward():
            self.grad += out.grad
            other.grad -= out.grad
        out._backward = _backward
        return out

    def __rsub__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return other - self

    def sigmoid(self):
        s = 1 / (1 + math.exp(-self.data))
        out = Value(s, (self,), "sigmoid")
        out._backward = lambda: setattr(self, "grad", self.grad + out.grad * s * (1 - s))
        return out

    def backward(self):
        topo, seen = [], set()
        def build(v):
            if id(v) in seen: return
            seen.add(id(v))
            for p in v.parents: build(p)
            topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo): v._backward()

w, x, b, y = Value(2.0), Value(1.0), Value(0.0), Value(0.8)
a = w * x + b
z = a.sigmoid()
L = (z - y) * (z - y)
L.backward()
print(L.data, w.grad, b.grad, x.grad)   # ~0.0065282, ~0.016966, ~0.016966, ~0.033932
\`\`\`
`,

    implementation_library: `\`\`\`python
import torch

x = torch.tensor([1.0])
w = torch.tensor([2.0], requires_grad=True)
b = torch.tensor([0.0], requires_grad=True)
y = torch.tensor([0.8])

a = w * x + b
z = torch.sigmoid(a)
L = (z - y) ** 2
print(L.item(), z.grad_fn)     # grad_fn records the backward recipe
L.backward()                   # reverse-mode sweep; fills .grad
print(w.grad, b.grad)          # tensor([0.0170]), tensor([0.0170])

# Vector-Jacobian products without materialising a Jacobian:
v = torch.tensor([1.0])
grad = torch.autograd.grad(z, a, grad_outputs=v, retain_graph=True)[0]
# Hessian-vector product = reverse-on-reverse:
hvp = torch.autograd.grad(grad, w, grad_outputs=torch.ones_like(grad))[0]
\`\`\`
For production training use \`loss.backward()\` followed by \`optimizer.step()\`; wrap the backward in \`torch.cuda.amp.autocast\` / \`GradScaler\` for mixed precision.`,

    code_walkthrough: `**Scratch engine.** Each \`Value\` stores its forward \`data\`, a closure \`_backward\` implementing the local rule, and an accumulated \`grad\`. \`backward()\` first builds a topological order by depth-first search (parents before children) and then traverses it in reverse, seeding the root with \`grad=1\`. The "+=" in every local rule is essential: a node can feed multiple consumers and must sum all contributions.

**PyTorch version.** Every operation on a \`requires_grad=True\` tensor creates a \`grad_fn\` node that knows its VJP, forming a dynamic graph. \`backward()\` performs the same reverse topological sweep in C++. \`torch.autograd.grad\` exposes arbitrary VJPs; applying reverse mode twice yields Hessian-vector products, which is how second-order methods avoid building the full Hessian. Note that gradients **accumulate** by default, so \`optimizer.zero_grad()\` must be called each iteration.`,

    tensor_memory_analysis: `For a network with $L$ layers of width $d$ and batch size $B$ in fp32 (4 bytes):
- activations to cache: $4BdL$ bytes for one pre-activation per layer (more for attention, which stores $QK^\\top$ of shape $B\\times h\\times n\\times n$);
- adjoints: another $4BdL$ bytes, though many frameworks free activations as soon as their consumers are done;
- parameters and gradients: $4d_{\\text{param}}$ and $4d_{\\text{param}}$ bytes.

Example: $B=32$, $d=4096$, $L=48$ gives $4\\cdot32\\cdot4096\\cdot48\\approx25$ MB of cached activations — modest for MLPs but attention's $O(n^2)$ scores dominate at long context. **Gradient checkpointing** stores only every $\\sqrt L$-th activation and recomputes the rest during backward, reducing activation memory from $O(L)$ to $O(\\sqrt L)$ at the cost of one extra forward pass (about 33% more compute).`,

    time_complexity: `Forward cost $C=\\sum_i c_i$; backward cost is $O(C)$ because each VJP costs the same order as its forward op (concretely about $2C$ for typical nets), so one gradient costs about $3C$. Compare: finite differences $O(dC)$, forward-mode AD $O(dC)$, symbolic differentiation potentially exponential. Backprop therefore scales **independently of the number of parameters** — it scales with the cost of one forward evaluation. For a transformer, $C\\sim O(B n d^2 + B n^2 d)$ and the backward has the same asymptotic cost.`,

    space_complexity: `Naive reverse mode stores all intermediate values: $O(B\\sum_l d_l)$ for a plain stack, $O(B h n^2 L)$ if attention scores are retained. Adjoints are the same size as their values, so peak memory is roughly twice the forward activation memory plus parameters. With checkpointing, activation memory drops to $O(\\sqrt L)$ times per-layer size while compute rises to about $4C$. In-place operations can reduce memory but break the cache if a needed value is overwritten — a classic source of autodiff errors.`,

    experimental_demonstration: `Implement the scalar engine above and run three checks. (1) Gradient check: for the graph with $w=2,x=1,b=0,y=0.8$, compare \`w.grad\` to $(L(w+h)-L(w-h))/(2h)$ for $h\\in\\{10^{-2},10^{-3},10^{-4},10^{-5}\\}$; expect agreement improving to ~$10^{-7}$ relative error then degrading from roundoff for too-small $h$. (2) Timing: build a chain of $k$ multiplies for $k=10,10^2,10^3,10^4$ and measure forward vs backward time; the ratio should stay near a small constant (~2), confirming $O(C)$. (3) Compare with a hand-written forward-mode tangent propagation on the same graph: it needs one pass per input and should be $O(d)$ slower for many inputs.`,

    benchmark_results: `On the scalar example, backprop gives $\\bar w=0.016966$ while the best finite-difference estimate gives $0.0169663$ — a relative error near $10^{-6}$ in double precision, versus machine-precision accuracy for backprop. For a 3-layer MLP with $d=512$ and $B=64$, one forward+backward is typically ~3x the forward time in PyTorch. In JAX, reverse mode of a scalar loss is likewise ~2.5–3x forward. These ratios are architectural constants, not universal laws: memory-bound ops (softmax, layernorm) can make the backward relatively cheaper, while recomputation or eager graph construction makes it more expensive.`,

    limitations: `- Requires every operation to be differentiable (or to have a defined subgradient); argmax, sampling and control flow need straight-through estimators or reparameterisations.
- Must cache forward activations, so memory grows with depth and batch size.
- The reverse sweep is sequential along the graph; it cannot begin until the forward pass finishes, limiting pipeline parallelism.
- Eager frameworks pay graph-construction overhead; compiled frameworks trade flexibility for speed.
- Higher-order derivatives need additional machinery (double backward, forward-over-reverse).
- In-place mutation of cached values silently corrupts gradients.
- Non-smooth points (ReLU at 0) require a subgradient convention; frameworks pick one arbitrarily.`,

    failure_scenarios: `1. **Exploding gradients**: in an $L$-layer chain with Jacobian singular values $s>1$, gradients grow like $s^L$; clip the global norm.
2. **Vanishing gradients**: $s<1$ makes gradients decay exponentially; use residual connections, normalization and appropriate activations.
3. **Forgotten \`zero_grad()\`**: gradients accumulate across iterations, so the effective update is a sum of stale gradients — training diverges or plateaus.
4. **Detached tensors**: converting to Python (\`.item()\`) or calling \`.detach()\` cuts the graph; downstream gradients are zero or nonexistent.
5. **In-place overwrite**: editing a tensor saved for backward raises a version-counter error in PyTorch or yields wrong derivatives in custom code.
6. **NaN propagation**: a single NaN in a local derivative contaminates every adjoint upstream; use anomaly detection to locate the source.
7. **Assuming independence**: treating a node with multiple consumers as if only one path exists omits terms in $\\bar v_i$ — the most common bug in hand-written backward functions.`,

    common_misconceptions: `- "Backpropagation is a learning algorithm." It only computes derivatives; gradient descent (or AdamW) performs the learning update.
- "Backprop stores a gradient for every weight." It stores one adjoint per graph node; weight gradients are just the adjoints of leaf nodes.
- "Backprop is how the brain learns." It is a computational technique; biological plausibility is debated and not assumed.
- "Forward and reverse mode are equally efficient." Reverse mode wins by a factor of $d$ for scalar outputs; forward mode wins for many outputs with few inputs.
- "Automatic differentiation is symbolic differentiation." AD evaluates local derivatives numerically at cached values and never expands expressions symbolically.
- "More gradient checks are always better." Checking every parameter on a huge model is expensive; check a random subset with double precision.`,

    alternatives: `- **Finite differences**: trivial to implement, $O(d)$ cost, useful only as a correctness check.
- **Forward-mode AD**: propagates tangents; efficient for few inputs / many outputs, e.g. curvature or sensitivity analysis.
- **Manual derivatives**: hand-coded gradient kernels can be faster but are error-prone and brittle to architecture changes.
- **Symbolic differentiation**: useful for compact expressions via SymPy; explodes on deep compositions.
- **Gradient checkpointing / recomputation**: trades compute for activation memory; not a different derivative algorithm.
- **Second-order methods**: use Hessian-vector products (reverse-on-reverse) or K-FAC approximations for curvature-aware updates.`,

    related_concepts: `\`Chain rule → Jacobian → computational graph → topological sort → vector-Jacobian product → reverse-mode AD (backpropagation) → gradient descent → SGD/AdamW → gradient checking → gradient clipping → checkpointing → Hessian-vector products → differentiable programming.\``,

    research_applications: `- **Deep learning training**: every gradient-based update in vision, language and speech models.
- **Scientific machine learning**: physics-informed neural networks where PDE residuals differentiate through solver steps.
- **Differentiable rendering / simulation**: gradients through rasterizers and physics engines for inverse problems.
- **Meta-learning and hyperparameter optimisation**: differentiating through the training loop (reverse-on-reverse).
- **Neural ODEs**: adjoint sensitivities for continuous-depth models.
- **Probabilistic programming**: variational inference via the reparameterisation trick and autodiff.`,

    important_papers: `- Linnainmaa S. (1970), *The representation of the computed result as a Taylor expansion* (Master's thesis) — first published reverse-mode AD.
- Werbos P. J. (1974), *Beyond Regression: New Tools for Prediction and Analysis in the Behavioral Sciences*, PhD thesis, Harvard — backprop for neural networks.
- Rumelhart D. E., Hinton G. E., Williams R. J. (1986), *Learning representations by back-propagating errors*, Nature 323:533–536.
- Parker D. B. (1985), *Learning Logic*, Technical Report MIT-TR-247 — independent rediscovery.
- Baydin A. G., Pearlmutter B. A., Radul A. A., Siskind J. M. (2018), *Automatic differentiation in machine learning: a survey*, JMLR 18(153).
- Schmidhuber J. (2015), *Deep learning in neural networks: an overview*, Neural Networks 61:85–117 — historical survey.`,

    further_reading: `- Baydin et al. (2018), JMLR 18:1–43 — the definitive AD survey.
- Goodfellow, Bengio & Courville, *Deep Learning* (2016), chapter 6.5 — backprop derivation.
- Stanford CS231n notes on backpropagation: cs231n.github.io/optimization-2/.
- JAX documentation on \`jax.grad\`, \`jax.vjp\` and \`jax.jvp\`: docs.jax.dev.
- PyTorch autograd mechanics: docs.pytorch.org/docs/stable/notes/autograd.html.`,

    practical_exercises: `1. Implement the scalar \`Value\` class from memory, including \`+\`, \`*\`, sigmoid and \`backward()\`; reproduce the printed numbers for $w=2,x=1,b=0,y=0.8$.
2. Add \`-\`, \`/\`, \`tanh\` and \`exp\` nodes with correct local derivatives; gradient-check each against finite differences.
3. Build a two-layer MLP with your engine on a toy classification dataset and train it for 100 steps; verify the loss decreases.
4. Write the VJP rules for \`A @ B\` and for softmax, and confirm shapes by printing adjoint shapes in PyTorch.
5. Use \`torch.autograd.grad\` to compute a Hessian-vector product of $L(w)=\\sum_i w_i^4$ and compare with the analytic $H_{ij}=12 w_i^2\\delta_{ij}$.
6. Measure forward/backward time for chain lengths $10,10^2,10^3,10^4$ and confirm the ratio is roughly constant.`,

    debugging_challenges: `- Gradient is \`None\` in PyTorch: the tensor is not connected to the loss (missing \`requires_grad\` or a \`.detach()\` somewhere).
- Gradients are twice as large as expected: you forgot \`zero_grad()\` and the values accumulated over two iterations.
- Custom backward passes a gradient check only for some nodes: check the "+=" accumulation — a node with two consumers was overwritten instead of summed.
- NaN gradients appear after a few steps: locate the op with PyTorch's \`torch.autograd.set_detect_anomaly(True)\` and inspect its inputs.
- Gradient check fails only in fp16: finite differences are inaccurate at low precision; switch the check to fp64.
- Memory explodes at long sequence length: attention scores of shape $B h n^2$ are cached; enable checkpointing or a memory-efficient attention kernel.`,

    advanced_exercises: `1. Prove Lemma 3 (path-sum identity) formally by induction on DAG topological order.
2. Implement forward-over-reverse AD to compute Hessian-vector products and verify on a nonconvex function.
3. Derive and implement the VJP of the softmax function: $\\bar x_i = y_i(\\bar y_i - \\sum_j y_j\\bar y_j)$ where $y=\\mathrm{softmax}(x)$.
4. Implement gradient checkpointing on a 10-layer MLP and measure the memory/compute trade-off against full caching.
5. Build a custom \`torch.autograd.Function\` with a correct \`backward\` and gradient-check it at double precision.
6. Compare eager PyTorch, \`torch.compile\` and JAX \`jit\` gradient timings on the same network; explain the differences by graph-rewrite overhead.`,

    interview_questions: `- State the multivariable chain rule and show why nodes must be processed in reverse topological order.
- Why is reverse mode much cheaper than forward mode for training neural networks? Give the $O(C)$ vs $O(dC)$ argument.
- What is a VJP and how does it avoid materialising a Jacobian?
- Derive the backward rules for addition, multiplication, matrix multiply and sigmoid.
- How would you compute a Hessian-vector product using only backprop?
- What breaks if you reuse a cached activation after an in-place modification?
- Explain why forgetting \`zero_grad()\` changes the update, mathematically.
- When would you choose checkpointing, and what does it cost?`,

    research_questions: `- Can automatic differentiation be made memory-optimal without recomputation, e.g. via optimal checkpoint schedules for heterogeneous graphs?
- How do non-smooth operations (ReLU, argmax, clipping) affect the validity of gradients used in practice?
- What is the overhead of dynamic graphs versus static graphs for sparse or data-dependent architectures?
- Can higher-order derivatives be computed stably in low precision, and what are the error bounds?
- How should autodiff systems handle stochastic nodes (sampling) to give unbiased gradients?
- What role does reverse-mode AD play in differentiable science, and where does it fail for chaotic dynamics?`,

    mastery_assessment: `To pass: (1) derive the adjoint recurrence from the multivariable chain rule without notes; (2) hand-compute a small graph's forward values and adjoints with correct numbers; (3) implement a scalar reverse-mode engine passing a finite-difference gradient check to $10^{-6}$; (4) state and justify the $O(C)$ cost claim and contrast with forward mode; (5) diagnose at least three failure scenarios (exploding gradients, missing \`zero_grad\`, detached tensors). Complete the linked assessment, which mixes derivation, numerical and debugging items. Having merely read this page is not mastery.`,

    implementation_submission: `Push a repository containing: \`micrograd.py\` (scalar reverse-mode engine with at least five operations), \`tests/test_gradcheck.py\` (finite-difference checks at double precision to $10^{-6}$), \`experiments.ipynb\` (toy MLP training, timing table for $k=10,10^2,10^3,10^4$, and a Hessian-vector product), plus a \`README.md\` with the chain-rule derivation and observed forward/backward time ratios. Include the exact command to reproduce every number and a note on any discrepancy between analytic and finite-difference gradients.`,

    completion_criteria: `All of: the adjoint recurrence derived and the worked example reproduced on paper; scratch engine passing gradient checks; a toy network trained successfully with it; timing experiment showing near-constant forward/backward ratio; three failure scenarios reproduced and explained; assessment score at least 80%; one research question answered in a one-page note citing at least one paper. Only then mark the concept \`mastered\` in the task system.\``,
  },
};
