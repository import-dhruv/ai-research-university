import type { Lab } from "@/lib/types";

/**
 * Hands-on labs. Each lab is a self-contained implementation session with a
 * mathematical target, runnable starter code, explicit verification checks and
 * stretch goals. Labs 2, 6 and 8 point at the interactive visualizers shipped
 * in the Practical Labs section of the app.
 */

export const labs: Lab[] = [
  {
    id: "matrix-multiply",
    title: "Blocked Matrix Multiplication and the Memory Hierarchy",
    level: 1,
    domainId: "mathematics",
    conceptId: "matrix-multiplication",
    objective:
      "Implement matrix multiplication from loops, then tile it so data is reused from cache, and measure how blocking changes throughput across matrix sizes.",
    math: `For $A\\in\\mathbb{R}^{m\\times k}$ and $B\\in\\mathbb{R}^{k\\times n}$,
$$C_{ij}=\\sum_{r=1}^{k} A_{ir}B_{rj}.$$
The naive loop order performs $2mnk$ floating-point operations but streams $B$ repeatedly. With tiles of size $b$, a block of $A$ and a block of $B$ are loaded once and reused $b$ times, reducing memory traffic from $O(mnk)$ to roughly $O(mnk/b)$. The arithmetic intensity $2mnk/(m k+k n+m n)$ times the number of bytes per element determines the roofline ceiling.`,
    instructions: [
      "Write a triple-loop matrix multiply in pure Python for small matrices (n <= 40) and verify it against numpy.matmul.",
      "Rewrite the inner loop using NumPy row and column slices so each dot product is a vector operation.",
      "Add blocking: loop over tiles of rows and columns, computing each output tile with a small matrix product.",
      "Sweep n in {64, 128, 256, 512, 1024} and b in {16, 32, 64, 128}; record wall-clock time for each pair.",
      "Plot GFLOP/s against n for each block size and identify where the curve flattens or drops.",
      "Compute the roofline prediction from measured peak bandwidth and compare it to the best observed throughput.",
    ],
    starterCode: `\`\`\`python
import numpy as np
import time

def matmul_naive(A, B):
    m, k = A.shape
    n = B.shape[1]
    C = np.zeros((m, n))
    for i in range(m):
        for j in range(n):
            acc = 0.0
            for r in range(k):
                acc += A[i, r] * B[r, j]
            C[i, j] = acc
    return C

def matmul_vectorized(A, B):
    m, n = A.shape[0], B.shape[1]
    C = np.zeros((m, n))
    for i in range(m):
        for j in range(n):
            C[i, j] = np.dot(A[i, :], B[:, j])
    return C

def matmul_blocked(A, B, block=32):
    m, k = A.shape
    n = B.shape[1]
    C = np.zeros((m, n))
    for i in range(0, m, block):
        for j in range(0, n, block):
            for r in range(0, k, block):
                C[i:i+block, j:j+block] += (
                    A[i:i+block, r:r+block] @ B[r:r+block, j:j+block]
                )
    return C

rng = np.random.default_rng(0)
A = rng.standard_normal((128, 128))
B = rng.standard_normal((128, 128))
assert np.allclose(matmul_naive(A, B), A @ B, atol=1e-10)
assert np.allclose(matmul_blocked(A, B, 32), A @ B, atol=1e-10)

for block in (16, 32, 64):
    t0 = time.perf_counter()
    for _ in range(10):
        matmul_blocked(A, B, block)
    print(block, (time.perf_counter() - t0) / 10)
\`\`\``,
    checks: [
      "matmul_naive agrees with numpy.matmul to 1e-10 on a 40x40 test.",
      "matmul_blocked agrees with numpy.matmul for every block size tested.",
      "The best block size is not the largest one; explain the drop using cache capacity.",
      "Measured GFLOP/s is reported with matrix size, dtype and CPU model stated.",
    ],
    stretch: [
      "Implement the same tiling in Triton or CUDA and compare with cuBLAS.",
      "Add transposed and non-contiguous inputs and measure the cost of strided access.",
      "Study the crossover point where a blocked kernel beats a vendor BLAS call.",
    ],
  },
  {
    id: "gradient-descent-viz",
    title: "Visualizing Gradient Descent on Contour Surfaces",
    level: 2,
    domainId: "optimization",
    conceptId: "gradient-descent",
    objective:
      "Connect the update rule to the geometry of a loss surface by comparing hand-computed trajectories with the interactive Gradient Descent Playground in the Practical Labs section.",
    math: `The update is $\\theta_{t+1}=\\theta_t-\\eta\\nabla f(\\theta_t)$. For an $L$-smooth function the descent lemma gives
$$f(\\theta_{t+1})\\le f(\\theta_t)-\\eta\\bigl(1-\\tfrac{L\\eta}{2}\\bigr)\\lVert\\nabla f(\\theta_t)\\rVert^2,$$
so any $0<\\eta<2/L$ decreases the loss. For the quadratic $f(x,y)=\\tfrac12(x^2+10y^2)$ the stability threshold is $\\eta=0.2$, and the two coordinates contract at rates $1-\\eta$ and $1-10\\eta$.`,
    instructions: [
      "Open the interactive Gradient Descent Playground in Practical Labs and select the quadratic bowl surface.",
      "Set eta to 0.01, 0.05, 0.19 and 0.21 in turn; record the number of steps to reach gradient norm below 1e-3 and whether the trajectory diverges.",
      "Reproduce each trajectory with the NumPy implementation below and overlay it on the visualizer's contour plot.",
      "Switch the visualizer to Rosenbrock, add momentum, and describe how the zig-zag changes.",
      "Increase the condition number slider and verify the predicted slowdown factor from the eigenvalue ratio.",
      "Plot log(f_t - f*) against t and measure the empirical slope against the theoretical rate.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def f(w):
    return 0.5 * w[0]**2 + 5.0 * w[1]**2

def grad(w):
    return np.array([w[0], 10.0 * w[1]])

def gradient_descent(theta0, lr, n_steps=200, tol=1e-3, momentum=0.0):
    theta = np.array(theta0, dtype=float)
    velocity = np.zeros_like(theta)
    history = [theta.copy()]
    for t in range(n_steps):
        g = grad(theta)
        if np.linalg.norm(g) < tol:
            break
        velocity = momentum * velocity - lr * g
        theta = theta + velocity
        history.append(theta.copy())
    return np.array(history)

for lr in [0.01, 0.05, 0.19, 0.21]:
    path = gradient_descent([10.0, 10.0], lr)
    print(f"eta={lr}: steps={len(path)-1}, final={path[-1]}, f={f(path[-1]):.6g}")
\`\`\``,
    checks: [
      "The eta=0.21 trajectory diverges; the other three converge, matching the 2/L = 0.2 threshold.",
      "Numerically measured contraction of the y coordinate matches 1 - 10*eta within 1e-6.",
      "The plotted loss is monotone for eta <= 1/L = 0.1.",
      "Adding momentum visibly reduces the zig-zag on the ill-conditioned bowl.",
    ],
    stretch: [
      "Implement backtracking Armijo line search and compare step counts with fixed eta.",
      "Reproduce the visualizer's saddle surface and explain why gradient descent can stall there.",
      "Implement Nesterov momentum and compare against plain momentum on Rosenbrock.",
    ],
  },
  {
    id: "backprop-from-scratch",
    title: "Backpropagation from Scratch in NumPy",
    level: 2,
    domainId: "deep-learning",
    conceptId: "backpropagation",
    objective:
      "Derive and implement the reverse-mode gradient of a two-layer network, then verify every layer gradient with finite differences before training on MNIST.",
    math: `For a network $z_1=W_1x+b_1$, $a_1=\\phi(z_1)$, $z_2=W_2a_1+b_2$, $\\hat y=\\mathrm{softmax}(z_2)$ and cross-entropy loss $L$, the output delta is $\\delta_2=\\hat y-y$. The hidden delta is
$$\\delta_1=(W_2^\\top\\delta_2)\\odot\\phi'(z_1),$$
and the parameter gradients are $\\nabla W_2=\\delta_2 a_1^\\top$, $\\nabla b_2=\\delta_2$, $\\nabla W_1=\\delta_1 x^\\top$, $\\nabla b_1=\\delta_1$ (summed over the batch).`,
    instructions: [
      "Write forward(), backward() and loss() as separate functions; keep cache tensors for the backward pass.",
      "Gradient-check each parameter with the central difference (L(theta+h) - L(theta-h)) / (2h) for h = 1e-5.",
      "Verify that gradients are finite and that the batch-mean factor is applied consistently.",
      "Train on 10k MNIST examples with SGD and momentum for five epochs.",
      "Add He initialization and compare against small random initialization.",
      "Plot training and validation loss together to detect overfitting.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

def forward(X, W1, b1, W2, b2):
    z1 = X @ W1 + b1
    a1 = np.maximum(0, z1)
    z2 = a1 @ W2 + b2
    p = softmax(z2)
    return p, (X, z1, a1, z2)

def backward(Y, p, cache, W2):
    X, z1, a1, z2 = cache
    N = Y.shape[0]
    d2 = (p - Y) / N
    dW2 = a1.T @ d2
    db2 = d2.sum(axis=0)
    d1 = (d2 @ W2.T) * (z1 > 0)
    dW1 = X.T @ d1
    db1 = d1.sum(axis=0)
    return dW1, db1, dW2, db2

def loss(Y, p):
    return -np.mean(np.log(p[np.arange(len(Y)), Y.argmax(axis=1)] + 1e-12))

rng = np.random.default_rng(1)
X = rng.standard_normal((32, 20))
Y = np.eye(3)[rng.integers(0, 3, 32)]
W1 = rng.standard_normal((20, 32)) * 0.1
b1 = np.zeros(32)
W2 = rng.standard_normal((32, 3)) * 0.1
b2 = np.zeros(3)
p, cache = forward(X, W1, b1, W2, b2)
grads = backward(Y, p, cache, W2)
print("loss", loss(Y, p), "grad norms", [np.linalg.norm(g) for g in grads])
\`\`\``,
    checks: [
      "Every analytic gradient matches central differences with relative error below 1e-5.",
      "The sum of softmax probabilities is one for every batch row.",
      "Training loss decreases monotonically over the first 100 minibatch updates.",
      "He initialization converges faster than 0.01-scale random weights.",
    ],
    stretch: [
      "Implement dropout and its backward pass with inverted scaling.",
      "Add batch normalization with correct evaluation-mode statistics.",
      "Replace manual gradients with torch.autograd and confirm identical values.",
    ],
  },
  {
    id: "activation-compare",
    title: "Activation Functions, Derivatives and Saturation",
    level: 1,
    domainId: "deep-learning",
    conceptId: "activation-functions",
    objective:
      "Implement common activations and their derivatives, measure how saturation affects gradient flow, and connect the observations to initialization choices.",
    math: `Sigmoid $\\sigma(x)=1/(1+e^{-x})$ has derivative $\\sigma(x)(1-\\sigma(x))\\le 1/4$. Tanh has derivative $1-\\tanh^2(x)\\le 1$. ReLU $\\max(0,x)$ has derivative 0 for negative inputs and 1 for positive inputs. A layer with variance $\\sigma^2$ and fan-in $n$ keeps activation variance stable when $\\sigma^2=1/n$ for linear/tanh activations and $\\sigma^2=2/n$ for ReLU.`,
    instructions: [
      "Implement sigmoid, tanh, ReLU, LeakyReLU and GELU together with analytic derivatives in NumPy.",
      "Check each derivative against central differences on x in [-5, 5].",
      "Plot each function and derivative on the same axes.",
      "Record the fraction of negative pre-activations (dead units) for ReLU under standard normal initialization at depth 10.",
      "Repeat with He initialization and compute the per-layer activation variance.",
      "Write a short explanation of why saturated sigmoids stall gradient descent.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def sigmoid(x): return 1.0 / (1.0 + np.exp(-x))
def dsigmoid(x):
    s = sigmoid(x)
    return s * (1.0 - s)

def relu(x): return np.maximum(0.0, x)
def drelu(x): return (x > 0).astype(float)

def leaky_relu(x, a=0.01): return np.where(x > 0, x, a * x)
def dleaky_relu(x, a=0.01): return np.where(x > 0, 1.0, a)

def check(name, fn, dfn, xs):
    h = 1e-5
    num = (fn(xs + h) - fn(xs - h)) / (2 * h)
    ana = dfn(xs)
    print(name, "max abs error", np.max(np.abs(num - ana)))

xs = np.linspace(-5, 5, 201)
for name, fn, dfn in [
    ("sigmoid", sigmoid, dsigmoid),
    ("relu", relu, drelu),
    ("leaky", leaky_relu, dleaky_relu),
]:
    check(name, fn, dfn, xs)

rng = np.random.default_rng(0)
h = rng.standard_normal((10000, 64))
w = rng.standard_normal((64, 64)) / np.sqrt(64)
a = relu(h @ w)
print("dead ReLU fraction", np.mean(a == 0), "variance", a.var())
\`\`\``,
    checks: [
      "All analytic derivatives match finite differences to 1e-5.",
      "Sigmoid derivative never exceeds 0.25.",
      "Dead ReLU fraction under He initialization is below 0.55.",
      "Activation variance stays within a factor of two across ten layers with He init.",
    ],
    stretch: [
      "Implement GELU and Swish and compare their derivative shapes.",
      "Study ELU and explain how it reduces dead units.",
      "Measure wall-clock time of each activation on a 10-million-element array.",
    ],
  },
  {
    id: "tokenization-bpe",
    title: "Byte-Pair Encoding Tokenizer from Scratch",
    level: 2,
    domainId: "generative-ai",
    conceptId: "tokenization",
    objective:
      "Implement a byte-pair encoding tokenizer, inspect the learned merge table, and measure how vocabulary size changes sequence length and rare-word fragmentation.",
    math: `BPE starts from a character vocabulary and repeatedly merges the most frequent adjacent pair. If pair $(a,b)$ occurs $c_{ab}$ times, the merge maximizes $c_{ab}$; ties are broken by a deterministic rule. The resulting vocabulary has size $|V_0| + m$ after $m$ merges. Compression is measured as the ratio of original bytes to emitted token count.`,
    instructions: [
      "Implement get_stats() to count adjacent symbol pairs in a corpus represented as lists of tokens.",
      "Implement merge() to replace every occurrence of a chosen pair with a new symbol.",
      "Train on a small corpus (a few KB of WikiText-103 or a synthetic text) for 100 merges.",
      "Print the first 20 merges and verify they correspond to frequent substrings.",
      "Encode held-out text and report tokens per character for vocabularies of 100, 300 and 1000 merges.",
      "Inspect how an unseen rare word is split and explain the cause.",
    ],
    starterCode: `\`\`\`python
from collections import Counter

corpus = [
    "low lower lowest newer wider",
    "lowest new wider wider lower",
    "a lower new lowest low word",
] * 50

def words_to_tokens(text):
    return [list(w) + ["</w>"] for w in text.split()]

def get_stats(word_tokens):
    counts = Counter()
    for word in word_tokens:
        for a, b in zip(word, word[1:]):
            counts[(a, b)] += 1
    return counts

def merge(word_tokens, pair):
    a, b = pair
    out = []
    for word in word_tokens:
        i = 0
        new = []
        while i < len(word):
            if i < len(word) - 1 and word[i] == a and word[i + 1] == b:
                new.append(a + b)
                i += 2
            else:
                new.append(word[i])
                i += 1
        out.append(new)
    return out

tokens = []
for line in corpus:
    tokens.extend(words_to_tokens(line))

merges = []
for step in range(100):
    stats = get_stats(tokens)
    if not stats:
        break
    best = max(stats.items(), key=lambda kv: (kv[1], kv[0]))[0]
    merges.append(best)
    tokens = merge(tokens, best)
print("first merges", merges[:10])

def encode(word, merges):
    w = list(word) + ["</w>"]
    for pair in merges:
        w = merge([w], pair)[0]
    return w

print("encode lower:", encode("lower", merges))
\`\`\``,
    checks: [
      "The first merge is a high-frequency pair such as ('e','r') or ('l','o') on the sample corpus.",
      "Re-encoding a training word is deterministic and reproduces the learned token sequence.",
      "Token count decreases monotonically as merges are added.",
      "Unseen words decompose into known merges plus individual characters.",
    ],
    stretch: [
      "Implement byte-level BPE with a 256-byte base alphabet.",
      "Add special tokens and implement decode() with boundary markers.",
      "Compare BPE with WordPiece on the same corpus and discuss merge criterion differences.",
    ],
  },
  {
    id: "attention-visualizer",
    title: "Reading Attention Maps with the Interactive Visualizer",
    level: 3,
    domainId: "deep-learning",
    conceptId: "self-attention",
    objective:
      "Use the interactive Attention Visualizer in the Practical Labs section to connect scaled dot-product attention scores to the patterns learned by real heads, then implement a minimal attention module that reproduces the displayed map.",
    math: `Scaled dot-product attention is $\\mathrm{Attention}(Q,K,V)=\\mathrm{softmax}(QK^\\top/\\sqrt{d_k})V$. For causal masking, positions $j>t$ are set to $-\\infty$ before softmax. Multi-head attention applies this in parallel with $Q=W_QX$, $K=W_KX$, $V=W_VX$ and concatenates the heads.`,
    instructions: [
      "Open the interactive Attention Visualizer in Practical Labs and select a causal head on a short prompt.",
      "Describe the diagonal, previous-token and broadcast patterns you see; record which heads attend to the first token.",
      "Change the temperature scaling factor and observe how a larger logit scale sharpens the distribution.",
      "Implement scaled dot-product attention below and print the attention matrix for a 6-token example.",
      "Verify row sums equal one and that causal masking gives zero weight to future tokens.",
      "Compare your matrix numerically with the visualizer's displayed values for the same toy input.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def softmax_last(x):
    x = x - x.max(axis=-1, keepdims=True)
    e = np.exp(x)
    return e / e.sum(axis=-1, keepdims=True)

def attention(Q, K, V, causal=True):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    if causal:
        n = scores.shape[0]
        mask = np.triu(np.ones((n, n)), k=1).astype(bool)
        scores = np.where(mask, -1e9, scores)
    weights = softmax_last(scores)
    return weights @ V, weights

rng = np.random.default_rng(3)
n, dk, dv = 6, 8, 8
X = rng.standard_normal((n, dk))
Wq = rng.standard_normal((dk, dk)) / np.sqrt(dk)
Wk = rng.standard_normal((dk, dk)) / np.sqrt(dk)
Wv = rng.standard_normal((dk, dv)) / np.sqrt(dk)
Q, K, V = X @ Wq, X @ Wk, X @ Wv
out, weights = attention(Q, K, V)
print("row sums", weights.sum(axis=1))
print("upper triangle max", np.triu(weights, 1).max())
print("output shape", out.shape)
\`\`\``,
    checks: [
      "Every attention row sums to one within 1e-10.",
      "All entries above the diagonal are exactly zero under causal masking.",
      "Doubling the logit scale reduces average row entropy, matching the visualizer's sharpening control.",
      "The implementation agrees with PyTorch F.scaled_dot_product_attention to 1e-6.",
    ],
    stretch: [
      "Implement multi-head attention and visualize one head per subplot.",
      "Add relative position biases and observe how the attention pattern shifts.",
      "Measure attention entropy across layers and relate it to head specialization.",
    ],
  },
  {
    id: "replay-buffer",
    title: "Experience Replay and Target Networks",
    level: 2,
    domainId: "reinforcement-learning",
    conceptId: "q-learning",
    objective:
      "Implement a circular replay buffer and a target-network Q-learning update, then measure how replay size and target sync frequency affect stability on CartPole.",
    math: `A transition is $(s,a,r,s',d)$. The DQN target is $y=r+\\gamma(1-d)\\max_{a'}Q(s',a';\\theta^-)$, where $\\theta^-$ is a periodically frozen copy of the online parameters. The loss is $\\mathbb{E}_{(s,a,r,s',d)\\sim D}[(y-Q(s,a;\\theta))^2]$; uniform sampling from a buffer of capacity $N$ breaks temporal correlations.`,
    instructions: [
      "Implement a circular buffer with push(), sample() and __len__ using NumPy arrays.",
      "Verify that sampling is uniform by counting draws over 100k samples from 10 slots.",
      "Implement the target-network update as a periodic hard copy of parameters.",
      "Train a small Q-network on CartPole-v1 with and without replay for 2000 steps each.",
      "Sweep replay capacity in {100, 1000, 10000} and target sync interval in {1, 100, 1000}.",
      "Plot episode returns and explain the instability of the no-replay baseline.",
    ],
    starterCode: `\`\`\`python
import numpy as np

class ReplayBuffer:
    def __init__(self, capacity, obs_dim, action_dim):
        self.capacity = capacity
        self.states = np.zeros((capacity, obs_dim), dtype=np.float32)
        self.actions = np.zeros(capacity, dtype=np.int64)
        self.rewards = np.zeros(capacity, dtype=np.float32)
        self.next_states = np.zeros((capacity, obs_dim), dtype=np.float32)
        self.dones = np.zeros(capacity, dtype=bool)
        self.idx = 0
        self.size = 0

    def push(self, s, a, r, s2, done):
        i = self.idx
        self.states[i] = s
        self.actions[i] = a
        self.rewards[i] = r
        self.next_states[i] = s2
        self.dones[i] = done
        self.idx = (i + 1) % self.capacity
        self.size = min(self.size + 1, self.capacity)

    def sample(self, batch, rng):
        ids = rng.integers(0, self.size, batch)
        return (self.states[ids], self.actions[ids], self.rewards[ids],
                self.next_states[ids], self.dones[ids])

rng = np.random.default_rng(0)
buf = ReplayBuffer(1000, 4, 2)
for t in range(100):
    buf.push(np.zeros(4), t % 2, 1.0, np.ones(4), False)
batch = buf.sample(32, rng)
print("buffer size", buf.size, "batch shapes", [b.shape for b in batch])

# Q-learning target with a frozen target network (numpy stand-in for a torch module)
gamma = 0.99
states, actions, rewards, next_states, dones = batch
q_online = rng.standard_normal((next_states.shape[0], 2))
q_target = q_online.copy()
target = rewards + gamma * (~dones) * q_target.max(axis=1)
print("targets", target[:4])
print("target unchanged before sync", np.array_equal(q_target, q_online))
\`\`\``,
    checks: [
      "The buffer overwrites the oldest entry after capacity is exceeded.",
      "Sampled indices are approximately uniform: each slot within +/- 3 standard deviations of its expectation.",
      "No transition from a future episode appears before it is pushed.",
      "The target network's parameters remain unchanged between sync steps.",
    ],
    stretch: [
      "Add prioritized replay with proportional TD-error probabilities and importance weights.",
      "Implement n-step returns in the buffer.",
      "Compare replay with a synchronous multi-environment sampler at equal step budgets.",
    ],
  },
  {
    id: "gpu-memory",
    title: "GPU Memory Accounting with the Interactive Memory Visualizer",
    level: 3,
    domainId: "gpu-infrastructure",
    conceptId: "gpu-memory",
    objective:
      "Predict and measure GPU memory consumption for training a transformer, then use the interactive GPU Memory Visualizer in Practical Labs to compare your analytical model with observed allocation behavior.",
    math: `For a model with $P$ parameters trained with AdamW in mixed precision: parameters take about $2P$ bytes (fp16/bf16), master weights $4P$, gradients $2P$, and optimizer states $8P$, giving roughly $16P$ bytes. Activations scale with batch size $B$, sequence length $T$, layers $L$ and hidden size $d$; a rough per-layer count is $O(B T d)$ elements per saved intermediate. Checkpointing reduces activation memory to approximately $O(\\sqrt{L})$ at the cost of one extra forward pass.`,
    instructions: [
      "Open the interactive GPU Memory Visualizer in Practical Labs and inspect the parameter, gradient, optimizer and activation segments for a 7B model.",
      "Change precision from fp32 to bf16 and confirm which memory segments shrink and which do not.",
      "Compute the expected memory for a 124M-parameter model using the formula above and compare with the visualizer.",
      "Use torch.cuda.max_memory_allocated() to measure real training memory for a small GPT-style model.",
      "Add activation checkpointing and re-measure; verify outputs are unchanged.",
      "Explain the residual gap between your analytical estimate and the measured value.",
    ],
    starterCode: `\`\`\`python
import torch
from torch import nn

def estimate_memory_bytes(params, precision_bytes=2, adam_states=True):
    p = params * precision_bytes
    master = params * 4
    grad = params * precision_bytes
    opt = params * 8 if adam_states else 0
    return p + master + grad + opt

class TinyBlock(nn.Module):
    def __init__(self, d=256):
        super().__init__()
        self.qkv = nn.Linear(d, 3 * d)
        self.out = nn.Linear(d, d)

    def forward(self, x):
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        return self.out(q * k * v)

model = nn.Sequential(*[TinyBlock() for _ in range(12)]).cuda()
params = sum(p.numel() for p in model.parameters())
print("parameters", params)
print("estimated GB", estimate_memory_bytes(params) / 1e9)

x = torch.randn(8, 128, 256, device="cuda")
torch.cuda.reset_peak_memory_stats()
opt = torch.optim.AdamW(model.parameters(), lr=1e-4)
y = model(x).sum()
y.backward()
opt.step()
print("measured peak GB", torch.cuda.max_memory_allocated() / 1e9)
\`\`\``,
    checks: [
      "The analytical estimate for a 124M model is within 30% of the visualizer's displayed total.",
      "Switching to bf16 leaves AdamW optimizer-state bytes unchanged in the visualizer.",
      "Measured peak memory is at least the estimated parameter plus optimizer memory.",
      "Checkpointing reduces peak memory while producing bitwise-identical forward outputs.",
    ],
    stretch: [
      "Add ZeRO-style optimizer sharding to the estimate and re-check against the visualizer.",
      "Measure memory as a function of batch size and extrapolate the activation curve.",
      "Profile fragmentation separately from allocated memory using memory_summary().",
    ],
  },
  {
    id: "linear-regression-scratch",
    title: "Linear Regression from Scratch: Closed Form and Gradient Descent",
    level: 1,
    domainId: "machine-learning",
    conceptId: "linear-regression",
    objective:
      "Derive and implement the ridge-regression closed form and a gradient-descent solution, showing numerically that both agree and that feature scaling controls conditioning.",
    math: `The ridge objective is $J(w)=\\frac{1}{2n}\\lVert Xw-y\\rVert^2+\\frac{\\lambda}{2}\\lVert w\\rVert^2$ with gradient $\\nabla J=\\frac1n X^\\top(Xw-y)+\\lambda w$. Setting the gradient to zero gives the normal equation $w=(X^\\top X+n\\lambda I)^{-1}X^\\top y$. The gradient is Lipschitz with constant $L=\\lVert X\\rVert_2^2/n+\\lambda$, so gradient descent is stable for $\\eta<2/L$.`,
    instructions: [
      "Generate a synthetic regression dataset with correlated features and known weights.",
      "Implement the closed-form ridge solution with np.linalg.solve, never by explicit inverse.",
      "Implement gradient descent from the analytic gradient and verify it against finite differences.",
      "Compare the two solutions for lambda in {0, 0.1, 10}.",
      "Standardize the features and measure how many gradient steps are needed for convergence before and after scaling.",
      "Check the condition number of X^T X in both cases and relate it to the step count.",
    ],
    starterCode: `\`\`\`python
import numpy as np

rng = np.random.default_rng(7)
n, d = 500, 8
X = rng.standard_normal((n, d))
X[:, 1] = X[:, 0] + 0.01 * rng.standard_normal(n)
w_true = rng.standard_normal(d)
y = X @ w_true + 0.1 * rng.standard_normal(n)

def ridge_closed(X, y, lam):
    n, d = X.shape
    return np.linalg.solve(X.T @ X + n * lam * np.eye(d), X.T @ y)

def ridge_grad(X, y, lam, w):
    n = X.shape[0]
    return X.T @ (X @ w - y) / n + lam * w

def gradient_descent(X, y, lam=0.1, lr=0.05, steps=2000):
    w = np.zeros(X.shape[1])
    L = np.linalg.norm(X, 2)**2 / len(y) + lam
    assert lr < 2 / L
    for t in range(steps):
        w -= lr * ridge_grad(X, y, lam, w)
    return w

w_cf = ridge_closed(X, y, 0.1)
w_gd = gradient_descent(X, y, 0.1)
print("max coefficient gap", np.max(np.abs(w_cf - w_gd)))
print("condition", np.linalg.cond(X.T @ X))
\`\`\``,
    checks: [
      "Analytic gradient matches central differences to 1e-6.",
      "Closed-form and gradient-descent coefficients agree to 1e-4 after enough steps.",
      "Divergence occurs when the learning rate exceeds 2/L.",
      "Standardizing features reduces condition number and the number of steps to convergence.",
    ],
    stretch: [
      "Implement L1-regularized regression with proximal gradient descent.",
      "Add an intercept term correctly by augmenting X with a column of ones.",
      "Compare with sklearn Ridge and SGDRegressor.",
    ],
  },
  {
    id: "decision-tree-scratch",
    title: "CART Decision Tree from Scratch",
    level: 2,
    domainId: "machine-learning",
    conceptId: "decision-trees",
    objective:
      "Implement a classification tree with Gini and entropy split criteria, pruning and missing-value handling, and study the bias-variance tradeoff through tree depth.",
    math: `Gini impurity is $G(S)=1-\\sum_c p_c^2$ and entropy is $H(S)=-\\sum_c p_c\\log_2 p_c$. A split on feature $j$ at threshold $t$ maximizes information gain: $G(S)-\\frac{|S_L|}{|S|}G(S_L)-\\frac{|S_R|}{|S|}G(S_R)$. Growing until pure minimizes training error but maximizes variance, so a minimum leaf size or cost-complexity pruning is required.`,
    instructions: [
      "Implement a Node structure storing feature index, threshold, children and leaf prediction.",
      "Implement the best-split search by sorting each feature once and scanning candidate thresholds.",
      "Support both Gini and entropy criteria through a single criterion argument.",
      "Train on a synthetic two-moons dataset and visualize the decision regions.",
      "Sweep max_depth from 1 to 12 and plot training versus validation accuracy.",
      "Add cost-complexity pruning and compare the pruned tree's test accuracy.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def gini(labels):
    if len(labels) == 0:
        return 0.0
    p = np.bincount(labels) / len(labels)
    return 1.0 - np.sum(p ** 2)

def entropy(labels):
    if len(labels) == 0:
        return 0.0
    p = np.bincount(labels) / len(labels)
    p = p[p > 0]
    return -np.sum(p * np.log2(p))

def best_split(X, y, criterion=gini, min_leaf=2):
    best = None
    base = criterion(y)
    n, d = X.shape
    for j in range(d):
        order = np.argsort(X[:, j])
        for i in range(min_leaf, n - min_leaf + 1):
            if X[order[i - 1], j] == X[order[i], j]:
                continue
            left, right = y[order[:i]], y[order[i:]]
            score = base - (len(left) / n) * criterion(left) - (len(right) / n) * criterion(right)
            if best is None or score > best[0]:
                best = (score, j, (X[order[i - 1], j] + X[order[i], j]) / 2)
    return best

rng = np.random.default_rng(0)
X = rng.standard_normal((200, 2))
y = ((X[:, 0] ** 2 + X[:, 1] ** 2) > 1).astype(int)
split = best_split(X, y)
print("best split", split)
print("gini before", gini(y))
\`\`\``,
    checks: [
      "Gini and entropy are zero for a pure node.",
      "best_split returns a threshold between two distinct observed values.",
      "A depth-1 tree achieves higher training accuracy than a constant predictor.",
      "Validation accuracy peaks at intermediate depth rather than at the deepest tree.",
    ],
    stretch: [
      "Implement regression trees with variance reduction as the split criterion.",
      "Add random feature subsets to build a random forest.",
      "Implement missing-value routing with a default direction learned from training data.",
    ],
  },
  {
    id: "kmeans-scratch",
    title: "K-Means, Initialization and the Elbow Method",
    level: 2,
    domainId: "machine-learning",
    conceptId: "k-means",
    objective:
      "Implement Lloyd's k-means algorithm from scratch, compare random and k-means++ initialization, and diagnose failure modes on anisotropic clusters.",
    math: `K-means minimizes the within-cluster sum of squares $\\sum_{i}\\lVert x_i-\\mu_{c_i}\\rVert^2$. Lloyd's algorithm alternates assignment $c_i=\\arg\\min_k\\lVert x_i-\\mu_k\\rVert^2$ and update $\\mu_k=\\frac{1}{|C_k|}\\sum_{i\\in C_k}x_i$. Each step is a coordinate descent and the objective is nonincreasing. K-means++ chooses each new center with probability proportional to its squared distance to the nearest existing center, giving an expected $O(\\log k)$ approximation.`,
    instructions: [
      "Implement assign(), update() and the Lloyd loop with a convergence tolerance.",
      "Verify the objective decreases monotonically on every iteration.",
      "Implement k-means++ initialization and compare final inertia against random initialization over 20 trials.",
      "Generate anisotropic Gaussian blobs and show that k-means splits elongated clusters.",
      "Run the elbow and silhouette analyses on k in {2, ..., 8} for a synthetic dataset with k=4.",
      "Compare your implementation with sklearn KMeans on the same data and seed.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def assign(X, centers):
    d = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=-1)
    return np.argmin(d, axis=1)

def update(X, labels, k):
    return np.array([X[labels == j].mean(axis=0) for j in range(k)])

def inertia(X, centers):
    d = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=-1)
    return d.min(axis=1).sum()

def kmeans(X, k, init="random", seed=0, max_iter=100):
    rng = np.random.default_rng(seed)
    if init == "random":
        centers = X[rng.choice(len(X), k, replace=False)].copy()
    else:
        centers = [X[rng.integers(len(X))]]
        for _ in range(k - 1):
            d = ((X[:, None, :] - np.array(centers)[None, :, :]) ** 2).sum(-1).min(1)
            centers.append(X[rng.choice(len(X), p=d / d.sum())])
        centers = np.array(centers)
    history = []
    for _ in range(max_iter):
        labels = assign(X, centers)
        new = update(X, labels, k)
        history.append(inertia(X, new))
        if np.allclose(new, centers):
            break
        centers = new
    return centers, labels, history

rng = np.random.default_rng(1)
blobs = np.vstack([
    rng.standard_normal((100, 2)) + c
    for c in [(0, 0), (5, 5), (0, 6), (6, 0)]
])
centers, labels, hist = kmeans(blobs, 4, init="plusplus")
print("inertia", hist[-1], "monotone", all(a >= b for a, b in zip(hist, hist[1:])))
\`\`\``,
    checks: [
      "The inertia sequence is nonincreasing for all seeds tested.",
      "K-means++ has lower mean inertia than random initialization over 20 trials.",
      "Labels and centers match sklearn KMeans within numerical tolerance for a fixed seed.",
      "Empty clusters are handled without producing NaN centers.",
    ],
    stretch: [
      "Implement k-means with mini-batch updates.",
      "Implement Gaussian mixture EM and compare cluster shapes on anisotropic data.",
      "Study the effect of PCA preprocessing on k-means clustering of MNIST.",
    ],
  },
  {
    id: "transformer-scratch",
    title: "A Transformer Block from Scratch in PyTorch",
    level: 4,
    domainId: "deep-learning",
    conceptId: "self-attention",
    objective:
      "Implement multi-head causal attention, feed-forward layers, residuals and layer normalization from scratch, then train a small language model and verify each component against PyTorch's built-ins.",
    math: `Multi-head attention computes $\\mathrm{MHA}(X)=\\mathrm{concat}(h_1,\\dots,h_H)W_O$ with $h_i=\\mathrm{softmax}(Q_iK_i^\\top/\\sqrt{d_k}+M)V_i$. The block applies $X+\\mathrm{MHA}(\\mathrm{LN}(X))$ followed by $X+\\mathrm{FFN}(\\mathrm{LN}(X))$. Causal masking sets $M_{ij}=-\\infty$ for $j>i$.`,
    instructions: [
      "Implement scaled dot-product attention with an explicit causal mask tensor.",
      "Implement MultiHeadAttention with correct reshaping of (B, T, H, d_k) dimensions.",
      "Implement a transformer block with pre-layer normalization and residual connections.",
      "Verify outputs match nn.MultiheadAttention with is_causal=True for a fixed seed.",
      "Build a four-layer language model and train it on a small WikiText-103 subset for 2000 steps.",
      "Ablate positional embeddings and measure the perplexity change.",
    ],
    starterCode: `\`\`\`python
import math
import torch
from torch import nn

class MultiHeadAttention(nn.Module):
    def __init__(self, d_model, heads):
        super().__init__()
        self.heads = heads
        self.dk = d_model // heads
        self.qkv = nn.Linear(d_model, 3 * d_model)
        self.proj = nn.Linear(d_model, d_model)

    def forward(self, x):
        B, T, C = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        q = q.view(B, T, self.heads, self.dk).transpose(1, 2)
        k = k.view(B, T, self.heads, self.dk).transpose(1, 2)
        v = v.view(B, T, self.heads, self.dk).transpose(1, 2)
        scores = (q @ k.transpose(-2, -1)) / math.sqrt(self.dk)
        mask = torch.triu(torch.ones(T, T, device=x.device), diagonal=1).bool()
        scores = scores.masked_fill(mask, float("-inf"))
        w = torch.softmax(scores, dim=-1)
        out = (w @ v).transpose(1, 2).contiguous().view(B, T, C)
        return self.proj(out), w

class Block(nn.Module):
    def __init__(self, d_model, heads):
        super().__init__()
        self.ln1 = nn.LayerNorm(d_model)
        self.attn = MultiHeadAttention(d_model, heads)
        self.ln2 = nn.LayerNorm(d_model)
        self.ffn = nn.Sequential(nn.Linear(d_model, 4 * d_model), nn.GELU(),
                                 nn.Linear(4 * d_model, d_model))

    def forward(self, x):
        a, _ = self.attn(self.ln1(x))
        x = x + a
        return x + self.ffn(self.ln2(x))

x = torch.randn(2, 16, 64)
model = Block(64, 4)
out, w = model.attn(model.ln1(x))
print("attention row sums", weights.sum(axis=1))
print("output shape", model(x).shape)
\`\`\``,
    checks: [
      "Attention row sums are exactly one after masking, including the first token.",
      "Causal mask prevents any position from attending to future positions.",
      "Multi-head output matches a reference implementation within 1e-5 for fixed weights.",
      "A 200-step overfit run on one paragraph drives loss below 0.5.",
    ],
    stretch: [
      "Replace LayerNorm with RMSNorm and compare training stability.",
      "Implement KV caching and verify identical generation with and without the cache.",
      "Add rotary positional embeddings and test length extrapolation.",
    ],
  },
  {
    id: "ppo-scratch",
    title: "PPO with Generalized Advantage Estimation from Scratch",
    level: 4,
    domainId: "reinforcement-learning",
    conceptId: "ppo",
    objective:
      "Implement the clipped PPO objective and GAE from first principles, verify the estimators numerically, and train an agent on CartPole-v1 with logged diagnostics.",
    math: `The TD residual is $\\delta_t=r_t+\\gamma V(s_{t+1})-V(s_t)$ and GAE is $\\hat A_t=\\sum_{l=0}^{T-t-1}(\\gamma\\lambda)^l\\delta_{t+l}$. With $r_t(\\theta)=\\pi_\\theta(a_t|s_t)/\\pi_{\\theta_{old}}(a_t|s_t)$, the clipped objective is $L^{CLIP}=\\mathbb{E}_t[\\min(r_t\\hat A_t,\\mathrm{clip}(r_t,1-\\epsilon,1+\\epsilon)\\hat A_t)]$.`,
    instructions: [
      "Collect a rollout with a fixed policy and compute rewards-to-go and TD residuals.",
      "Implement GAE and verify that lambda=0 reproduces one-step TD and lambda=1 gives the Monte Carlo advantage.",
      "Implement the clipped surrogate loss and verify it is zero when the probability ratio is exactly one.",
      "Add value-function loss, entropy bonus and advantage normalization across the rollout.",
      "Train on CartPole-v1 for 200k environment steps with three seeds.",
      "Ablate clip epsilon in {0.1, 0.2, 0.4} and lambda in {0.9, 0.95, 1.0}.",
    ],
    starterCode: `\`\`\`python
import numpy as np
import torch

def gae(rewards, values, dones, gamma=0.99, lam=0.95):
    T = len(rewards)
    advantages = np.zeros(T, dtype=np.float32)
    last = 0.0
    for t in reversed(range(T)):
        nonterminal = 1.0 - dones[t]
        delta = rewards[t] + gamma * (values[t + 1] if t + 1 < T else 0.0) * nonterminal - values[t]
        last = delta + gamma * lam * nonterminal * last
        advantages[t] = last
    return advantages

def clipped_objective(logp_new, logp_old, adv, eps=0.2):
    ratio = torch.exp(logp_new - logp_old)
    surr1 = ratio * adv
    surr2 = torch.clamp(ratio, 1 - eps, 1 + eps) * adv
    return torch.min(surr1, surr2).mean()

rng = np.random.default_rng(0)
T = 12
rewards = rng.standard_normal(T)
values = rng.standard_normal(T + 1)
dones = np.zeros(T, dtype=bool)
dones[-1] = True
adv = gae(rewards, values, dones)
print("gae", adv)
print("td0 matches", np.allclose(gae(rewards, values, dones, lam=0.0)[0], rewards[0] + 0.99 * values[1] - values[0]))

logp = torch.zeros(T)
print("unclipped objective at ratio 1", clipped_objective(logp, logp, torch.tensor(adv)).item())
print("equal to mean advantage", adv.mean())
\`\`\``,
    checks: [
      "GAE with lambda=0 equals the one-step TD residual for every timestep.",
      "GAE with lambda=1 equals rewards-to-go minus the initial value estimate.",
      "The clipped objective at ratio one equals the mean advantage.",
      "Terminal states zero out future advantage propagation.",
    ],
    stretch: [
      "Implement KL-based early stopping and compare sample efficiency.",
      "Add separate value and policy optimizers with different learning rates.",
      "Port the same loss to a vectorized Brax environment and measure throughput.",
    ],
  },
  {
    id: "diffusion-scratch",
    title: "Denoising Diffusion: Forward Process and Training Loss",
    level: 4,
    domainId: "generative-ai",
    conceptId: "diffusion-models",
    objective:
      "Implement the DDPM forward corruption and simplified noise-prediction objective, verify the analytic marginals numerically, and train a small denoiser on MNIST.",
    math: `With $\\beta_t$ a variance schedule and $\\alpha_t=1-\\beta_t$, $\\bar\\alpha_t=\\prod_{s\\le t}\\alpha_s$, the forward process gives $q(x_t|x_0)=\\mathcal{N}(\\sqrt{\\bar\\alpha_t}x_0,(1-\\bar\\alpha_t)I)$. The simplified training loss is $L=\\mathbb{E}_{t,x_0,\\epsilon}\\lVert\\epsilon-\\epsilon_\\theta(x_t,t)\\rVert^2$. Sampling uses $x_{t-1}=\\frac{1}{\\sqrt{\\alpha_t}}(x_t-\\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\epsilon_\\theta)+\\sqrt{\\beta_t}z$.`,
    instructions: [
      "Implement the linear and cosine beta schedules and plot alpha_bar against t.",
      "Implement q_sample(x0, t, noise) and verify the empirical mean and variance over 100k draws.",
      "Implement the noise-prediction loss with random timestep sampling.",
      "Train a small U-Net or MLP denoiser on MNIST for a few epochs.",
      "Implement the DDPM reverse loop and generate 64 samples.",
      "Compare sample quality for 50, 200 and 1000 reverse steps.",
    ],
    starterCode: `\`\`\`python
import numpy as np

def linear_schedule(T=1000, beta0=1e-4, beta1=0.02):
    beta = np.linspace(beta0, beta1, T)
    alpha = 1.0 - beta
    alpha_bar = np.cumprod(alpha)
    return beta, alpha, alpha_bar

def cosine_schedule(T=1000, s=0.008):
    steps = np.arange(T + 1) / T
    f = np.cos((steps + s) / (1 + s) * np.pi / 2) ** 2
    alpha_bar = f / f[0]
    beta = np.clip(1 - alpha_bar[1:] / alpha_bar[:-1], 1e-6, 0.999)
    return beta, 1 - beta, alpha_bar[1:]

def q_sample(x0, t, alpha_bar, noise):
    return np.sqrt(alpha_bar[t]) * x0 + np.sqrt(1 - alpha_bar[t]) * noise

T = 1000
beta, alpha, abar = linear_schedule(T)
rng = np.random.default_rng(0)
x0 = np.zeros((100000, 1))
noise = rng.standard_normal(x0.shape)
xt = q_sample(x0, 500, abar, noise)
print("empirical mean", xt.mean(), "expected", 0.0)
print("empirical var", xt.var(), "expected", 1 - abar[500])

# Torch training step sketch
import torch
from torch import nn
model = nn.Sequential(nn.Linear(784, 512), nn.ReLU(), nn.Linear(512, 784))
x = torch.randn(32, 784)
t = torch.randint(0, T, (32,))
noise = torch.randn_like(x)
sqrt_ab = torch.tensor(abar, dtype=torch.float32)[t].sqrt().view(-1, 1)
xt_t = sqrt_ab * x + torch.sqrt(1 - sqrt_ab ** 2) * noise
loss = ((model(xt_t) - noise) ** 2).mean()
print("loss", loss.item())
\`\`\``,
    checks: [
      "alpha_bar is monotone decreasing and in (0, 1) for all t.",
      "The empirical mean of q_sample at fixed t is within three standard errors of zero.",
      "The empirical variance matches 1 - alpha_bar[t] within 1%.",
      "Training loss decreases over 1000 minibatch steps.",
    ],
    stretch: [
      "Implement DDIM sampling and compare step-count efficiency with DDPM.",
      "Add classifier-free guidance by jointly training conditional and unconditional models.",
      "Replace the MLP with a U-Net and compute FID on the generated samples.",
    ],
  },
  {
    id: "lora-scratch",
    title: "LoRA Adapters from Scratch",
    level: 4,
    domainId: "generative-ai",
    conceptId: "parameter-efficient-fine-tuning",
    objective:
      "Implement low-rank adapters for linear layers, verify the exact merged-weight identity, and measure trainable-parameter savings on a transformer while checking that adapter fine-tuning matches full fine-tuning on a small task.",
    math: `A frozen weight $W\\in\\mathbb{R}^{d\\times k}$ is augmented by a trainable update $\\Delta W=\\frac{\\alpha}{r}BA$ with $B\\in\\mathbb{R}^{d\\times r}$, $A\\in\\mathbb{R}^{r\\times k}$ and $r\\ll\\min(d,k)$. For inference the update is merged: $W'=W+\\frac{\\alpha}{r}BA$, so there is zero added latency.`,
    instructions: [
      "Implement a LoRALinear module that freezes the base weight and trains only A and B.",
      "Verify that the merged weight equals W + alpha/r BA to machine precision.",
      "Check that gradients exist only for A and B, not for W.",
      "Apply LoRA to all attention output projections of a small transformer.",
      "Fine-tune on a synthetic sequence task and compare with full fine-tuning at equal steps.",
      "Sweep rank r in {1, 2, 4, 8, 16} and record accuracy and trainable parameter count.",
    ],
    starterCode: `\`\`\`python
import torch
from torch import nn

class LoRALinear(nn.Module):
    def __init__(self, base, r=4, alpha=8):
        super().__init__()
        self.base = base
        for p in self.base.parameters():
            p.requires_grad_(False)
        d, k = base.weight.shape
        self.A = nn.Parameter(torch.randn(r, k) * 0.01)
        self.B = nn.Parameter(torch.zeros(d, r))
        self.scaling = alpha / r

    def forward(self, x):
        return self.base(x) + (x @ self.A.T @ self.B.T) * self.scaling

    def merged_weight(self):
        return self.base.weight.detach() + self.scaling * (self.B @ self.A)

base = nn.Linear(64, 64)
lora = LoRALinear(base, r=4, alpha=8)
x = torch.randn(8, 64)
y1 = lora(x)
W = lora.merged_weight()
y2 = x @ W.T + base.bias
print("merge max error", (y1 - y2).abs().max().item())
print("trainable", sum(p.numel() for p in lora.parameters() if p.requires_grad))
print("frozen", sum(p.numel() for p in lora.parameters() if not p.requires_grad))
lora(x).sum().backward()
print("base grad is None", base.weight.grad is None)
\`\`\``,
    checks: [
      "Merged-weight forward output matches the unmerged module to 1e-5.",
      "The base weight receives no gradient after backward().",
      "B initialized to zero makes the initial LoRA contribution exactly zero.",
      "Trainable parameter count scales linearly with rank r and is below 2% of the base for r=4.",
    ],
    stretch: [
      "Implement QLoRA-style NF4 quantization of the frozen base weight.",
      "Add DoRA magnitude and direction decomposition.",
      "Study which target modules give the largest gain per trainable parameter.",
    ],
  },
  {
    id: "rag-eval",
    title: "Retrieval-Augmented Generation with Retrieval Evaluation",
    level: 5,
    domainId: "evaluation",
    conceptId: "retrieval-augmented-generation",
    objective:
      "Implement BM25 retrieval and the NDCG and Recall@k metrics from scratch, then attribute answer failures in a small RAG pipeline to retrieval or generation errors.",
    math: `BM25 scores a document $d$ for query $q$ as $\\sum_{t\\in q}\\mathrm{IDF}(t)\\frac{f(t,d)(k_1+1)}{f(t,d)+k_1(1-b+b|d|/\\mathrm{avgdl})}$. For a ranked list, $\\mathrm{DCG@K}=\\sum_{i=1}^{K}\\frac{2^{rel_i}-1}{\\log_2(i+1)}$ and $\\mathrm{NDCG@K}=\\mathrm{DCG@K}/\\mathrm{IDCG@K}$. Recall@k is the fraction of relevant documents retrieved in the top k.`,
    instructions: [
      "Implement an inverted index over a small Wikipedia passage corpus.",
      "Implement BM25 scoring with k1=1.5 and b=0.75 and verify IDF is nonnegative.",
      "Implement NDCG@k, MAP and Recall@k and validate them against pytrec_eval on a toy qrels file.",
      "Build a RAG prompt that places the top passages above the question.",
      "Evaluate retrieval quality and answer quality separately on a held-out query set.",
      "For each wrong answer, check whether the gold passage was retrieved; report the retrieval-versus-generation split.",
    ],
    starterCode: `\`\`\`python
import math
from collections import Counter

def bm25_score(query, doc, freq, doc_len, avgdl, N, k1=1.5, b=0.75):
    score = 0.0
    for term in query:
        df = freq[term]
        idf = math.log(1 + (N - df + 0.5) / (df + 0.5))
        tf = doc.get(term, 0)
        denom = tf + k1 * (1 - b + b * doc_len / avgdl)
        score += idf * (tf * (k1 + 1)) / denom if denom else 0.0
    return score

def dcg(scores):
    return sum((2 ** s - 1) / math.log2(i + 2) for i, s in enumerate(scores))

def ndcg(ranked, qrels, k=10):
    gains = [qrels.get(doc, 0) for doc in ranked[:k]]
    ideal = sorted(qrels.values(), reverse=True)[:k]
    return dcg(gains) / dcg(ideal) if dcg(ideal) > 0 else 0.0

def recall_at_k(ranked, qrels, k=10):
    relevant = {d for d, r in qrels.items() if r > 0}
    return len(relevant & set(ranked[:k])) / len(relevant) if relevant else 0.0

docs = ["the cat sat on the mat", "a dog ran in the park", "cats and dogs are pets"]
freq = Counter()
for d in docs:
    freq.update(set(d.split()))
lens = [len(d.split()) for d in docs]
avgdl = sum(lens) / len(lens)
q = ["cat"]
ranked = sorted(docs, key=lambda d: -bm25_score(q, Counter(d.split()), freq, len(d.split()), avgdl, len(docs)))
qrels = {docs[0]: 1, docs[2]: 1}
print("ranked", ranked)
print("ndcg@2", ndcg(ranked, qrels, 2), "recall@2", recall_at_k(ranked, qrels, 2))
\`\`\``,
    checks: [
      "A ranking that places all relevant documents first gives NDCG = 1 and Recall@k = 1.",
      "BM25 IDF is nonnegative for all terms with df <= N.",
      "NDCG and Recall@k agree with pytrec_eval to 1e-6 on the toy qrels.",
      "Every generation failure is labeled with a retrieval cause or a generation cause, not left unclassified.",
    ],
    stretch: [
      "Add dense retrieval with a sentence encoder and reciprocal-rank fusion with BM25.",
      "Implement a cross-encoder reranker and measure the NDCG gain per millisecond of latency.",
      "Add query rewriting and measure how many retrieval failures it rescues.",
    ],
  },
];
