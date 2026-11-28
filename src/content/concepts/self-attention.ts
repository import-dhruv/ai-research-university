import type { Concept } from "@/lib/types";

export const selfAttention: Concept = {
  id: "self-attention",
  title: "Scaled Dot-Product Self-Attention",
  domainId: "generative-ai",
  field: "Generative AI and LLMs",
  subfield: "Transformer architecture",
  module: "Attention mechanisms",
  topic: "Self-attention",
  difficulty: "advanced",
  estMinutes: 210,
  status: "deep",
  summary:
    "Scaled dot-product self-attention maps each token to queries, keys and values, computes softmax of $QK^\\top/\\sqrt{d_k}$, and returns a convex combination of values — a content-based, permutation-equivariant routing layer with $O(n^2d)$ cost.",
  prerequisites: ["linear-algebra", "softmax-cross-entropy", "backpropagation", "sequence-modeling", "matrix-multiplication"],
  related: ["multi-head-attention", "transformer-architecture", "causal-attention", "rmsnorm", "positional-encoding", "kv-cache", "flash-attention"],
  visual: "attention-heatmap",
  papers: ["bahdanau2014", "transformer2017", "flashattention2022", "vit2020", "inductionheads2022"],
  tags: ["transformer", "attention", "softmax", "quadratic", "llm"],
  updated: "2026-11-28",
  sections: {
    overview: `Self-attention is a layer that lets each position in a sequence gather information from every other position, with weights determined by the content of the tokens rather than by fixed distances. Given an input matrix $X\\in\\mathbb{R}^{n\\times d_{\\text{model}}}$ ($n$ tokens, model width $d_{\\text{model}}$), three learned linear maps produce
$$
Q=XW_Q,\\quad K=XW_K,\\quad V=XW_V,
$$
with $W_Q,W_K\\in\\mathbb{R}^{d_{\\text{model}}\\times d_k}$ and $W_V\\in\\mathbb{R}^{d_{\\text{model}}\\times d_v}$. The layer output is
$$
\\boxed{\\ \\mathrm{Attention}(Q,K,V)=\\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V\\ },
$$
where softmax is applied **row-wise** over keys. Row $i$ of the softmax matrix $A\\in\\mathbb{R}^{n\\times n}$ gives the mixture weights with which token $i$ reads the value vectors; output row $i$ is $y_i=\\sum_j A_{ij}v_j$.

The name "self"-attention distinguishes it from encoder–decoder cross-attention: queries, keys and values all come from the same sequence. The factor $\\sqrt{d_k}$ is not cosmetic — it keeps scores in a range where softmax retains useful gradients.`,

    why_exists: `Recurrent networks carry information through a hidden state that must pass through $n$ sequential steps, so distant dependencies are diluted and training cannot be parallelised across positions. Convolutions are parallel but have a fixed receptive field, requiring many layers to connect distant tokens.

Attention solves both: every pair of positions interacts in **one** layer via a single matrix product, and all positions are computed in parallel. Earlier attention (Bahdanau et al. 2015, Luong et al. 2015) was an *additive* alignment between encoder and decoder; Vaswani et al. (2017) replaced recurrence entirely with dot-product self-attention, showing that a content-based $n\\times n$ routing matrix is expressive and hardware-friendly.

The price is quadratic cost in sequence length: $O(n^2 d)$ per layer. The transformer bet is that this price is acceptable up to a few thousand tokens, and that parallelisability and short gradient paths more than compensate. Modern long-context work (sparse attention, linear attention, state-space models) is largely an attempt to remove that $n^2$ term without losing the routing ability.`,

    historical_background: `Attention was introduced for machine translation by **Bahdanau, Cho and Bengio (2015)** as a soft alignment over encoder hidden states, computed by a small additive network. **Luong, Pham and Manning (2015)** compared dot-product and additive scoring and found dot products competitive and cheaper. **Vaswani et al. (2017)** introduced the scaled dot-product attention equation, multi-head attention, and the full transformer stack, making self-attention the central primitive. **Child et al. (2019)** proposed sparse factorisations for long sequences; **Beltagy et al. (2020)** and **Zaheer et al. (2020)** introduced Longformer and BigBird patterns. **Dao et al. (2022)** showed that exact attention can be made IO-efficient (FlashAttention) by tiling rather than changing the mathematics. **Su et al. (2021)** introduced RoPE, which injects position information directly into $Q$ and $K$. The 2020s LLM wave is a direct continuation of this line.`,

    fundamental_problem: `For each query position $i$, compute a distribution over $n$ keys that reflects how relevant each key is to that query, and use it to aggregate values — doing this for all $i$ simultaneously, differentiably, and with shapes that stay manageable.

Three design questions must be answered:
1. **Score**: how to measure query–key compatibility? A dot product $q_i^\\top k_j$ is cheap and, after learned projections, expressive.
2. **Normalisation**: convert arbitrary real scores into nonnegative weights summing to 1 — softmax with temperature $1/\\sqrt{d_k}$.
3. **Scale**: dot-product variance grows with dimension, so unnormalised scores can push softmax into saturation; divide by $\\sqrt{d_k}$.

A fourth issue is crucial in generative models: without masking, position $i$ could read position $j>i$, leaking the future. A causal mask sets those logits to $-\\infty$.`,

    first_principles: `**Fact 1 (dot product as similarity).** For vectors $q,k$ with i.i.d. zero-mean unit-variance components, $\\mathbb{E}[q^\\top k]=0$ and $\\mathrm{Var}(q^\\top k)=d_k$. Thus the score magnitude grows as $\\sqrt{d_k}$ with dimensionality even when tokens are unrelated; the content signal is buried in scale. Dividing by $\\sqrt{d_k}$ restores unit variance and makes the softmax temperature independent of $d_k$.

**Fact 2 (softmax as soft argmax).** Row-wise softmax $A_{ij}=e^{S_{ij}}/\\sum_m e^{S_{im}}$ maps logits to a simplex. It is differentiable, shift-invariant ($A(z+c\\mathbf{1})=A(z)$), and becomes sharply peaked as logit gaps grow. Sharpness controls the gradient signal: if one logit dominates by $\\gg1$, $\\partial A_{ij}/\\partial S_{ik}\\approx0$ and learning stalls.

**Fact 3 (weighted average).** $y_i=\\sum_j A_{ij}v_j$ is a convex combination of value rows, so $y_i$ lies in their convex hull. This bounded, differentiable retrieval operation is the whole layer.

Together: project inputs, score with a variance-normalised dot product, normalise with softmax, aggregate values.`,

    prerequisites: `You need: (a) matrix multiplication shapes and transposes; (b) the softmax function and its Jacobian; (c) cross-entropy / log-sum-exp for stable implementation; (d) backpropagation through a DAG, since the backward pass of attention has several VJPs; (e) basic probability (expectation and variance of a dot product); (f) sequence modelling context (token embeddings, recurrence, convolution) to appreciate what attention replaces. See the linked concepts for each.`,

    mathematical_formulation: `**Single head.** With $X\\in\\mathbb{R}^{n\\times d_{\\text{model}}}$:
$$
Q=XW_Q\\in\\mathbb{R}^{n\\times d_k},\\quad K=XW_K\\in\\mathbb{R}^{n\\times d_k},\\quad V=XW_V\\in\\mathbb{R}^{n\\times d_v}.
$$
$$
S=\\frac{QK^\\top}{\\sqrt{d_k}}\\in\\mathbb{R}^{n\\times n},\\qquad A=\\mathrm{softmax}_{\\text{row}}(S),\\qquad Y=AV\\in\\mathbb{R}^{n\\times d_v}.
$$
Explicitly, $A_{ij}=\\dfrac{\\exp(S_{ij})}{\\sum_{m=1}^{n}\\exp(S_{im})}$ and $y_i=\\sum_j A_{ij}v_j$.

**Causal mask (decoder).** Replace $S_{ij}\\leftarrow-\\infty$ for $j>i$; then $A$ is lower-triangular and each row sums to 1 over $j\\le i$.

**Multi-head.** For $h$ heads with $d_k=d_v=d_{\\text{model}}/h$:
$$
\\mathrm{head}_t=\\mathrm{Attention}(XW_Q^{(t)},XW_K^{(t)},XW_V^{(t)}),\\qquad
\\mathrm{MHA}(X)=\\mathrm{concat}(\\mathrm{head}_1,\\dots,\\mathrm{head}_h)W_O .
$$

**Backward formulas.** Given upstream $dY$, with $d_v=d_k$ for simplicity:
$$
dV=A^\\top dY,\\quad dA=dY V^\\top,\\quad dS=A\\odot\\big(dA-\\text{rowsum}(dA\\odot A)\\big),
$$
$$
dQ=\\tfrac{1}{\\sqrt{d_k}}dS\\,K,\\quad dK=\\tfrac{1}{\\sqrt{d_k}}dS^\\top Q,\\quad dX=dQW_Q^\\top+dKW_K^\\top+dVW_V^\\top .
$$`,

    notation_dictionary: `| Symbol | Meaning | Shape / type |
|---|---|---|
| $n$ | sequence length (tokens) | integer |
| $d_{\\text{model}}$ | model / embedding width | integer |
| $d_k,d_v$ | per-head key/query and value dimension | integers |
| $h$ | number of attention heads | integer |
| $X$ | input token representations | $n\\times d_{\\text{model}}$ |
| $Q,K,V$ | queries, keys, values | $n\\times d_k$, $n\\times d_k$, $n\\times d_v$ |
| $W_Q,W_K,W_V,W_O$ | learned projection matrices | $d_{\\text{model}}\\times d_k$ etc. |
| $S=QK^\\top/\\sqrt{d_k}$ | scaled logits (scores) | $n\\times n$ |
| $A$ | row-stochastic attention matrix | $n\\times n$ |
| $M$ | causal mask ($M_{ij}=-\\infty$ if $j>i$) | $n\\times n$ |
| $Y$ | output | $n\\times d_v$ |
| $dY,dS,\\dots$ | upstream gradients / adjoints | same shape as forward tensor |
| $\\odot$ | elementwise (Hadamard) product | operator |`,

    derivation: `**Step 1 — projections.** $Q=XW_Q$ etc. are affine maps; their backward is a matrix multiply by $W^\\top$, and the weight gradients are $X^\\top dQ$, etc.

**Step 2 — scores.** $S_{ij}=q_i^\\top k_j/\\sqrt{d_k}$. Differentiating: $dS$ accumulates into $dQ=dS K/\\sqrt{d_k}$ and $dK=dS^\\top Q/\\sqrt{d_k}$ (check shapes: $(n\\times n)(n\\times d_k)\\to n\\times d_k$).

**Step 3 — softmax Jacobian.** For one row $s$, $a=\\mathrm{softmax}(s)$ has Jacobian $J=\\mathrm{diag}(a)-aa^\\top$. Therefore, for upstream row $da$:
$$
ds=J^\\top da=a\\odot da-a(a^\\top da)=a\\odot\\big(da-\\textstyle\\sum_m a_m da_m\\big).
$$
Vectorised over rows: $dS=A\\odot(dA-\\mathrm{rowsum}(dA\\odot A))$. Note $\\sum_j dS_{ij}=0$ — softmax is invariant to adding a constant to a row, so the gradient has zero row-sum.

**Step 4 — value aggregation.** $Y=AV$ gives $dV=A^\\top dY$ and $dA=dYV^\\top$ (shapes $(n\\times d_v)(d_v\\times n)\\to n\\times n$).

**Step 5 — temperature check.** If $q_i,k_j$ have independent unit-variance entries, $\\mathrm{Var}(q_i^\\top k_j)=d_k$, so $S_{ij}$ has variance 1 after dividing by $\\sqrt{d_k}$. For $d_k=64$ the unscaled logit standard deviation would be 8, driving $\\exp$ toward overflow / one-hot attention.

**Step 6 — causal mask.** Adding $M_{ij}=-\\infty$ for future positions makes $A_{ij}=0$ exactly there; $-\\infty$ contributes no gradient, so information cannot flow backward from the future either.`,

    proofs: `**Lemma 1 (softmax shift invariance).** $\\mathrm{softmax}(s+c\\mathbf{1})=\\mathrm{softmax}(s)$ for any scalar $c$.
*Proof.* Each component becomes $e^{s_i+c}/\\sum_m e^{s_m+c}=e^c e^{s_i}/(e^c\\sum_m e^{s_m})$, and $e^c$ cancels. $\\square$ This is why implementations subtract $\\max_j s_j$ before exponentiating.

**Lemma 2 (softmax VJP).** With $a=\\mathrm{softmax}(s)$, $\\frac{\\partial L}{\\partial s}=a\\odot(da-\\langle a,da\\rangle\\mathbf{1})$ where $da=\\partial L/\\partial a$.
*Proof.* $a_i=e^{s_i}/Z$ with $Z=\\sum_m e^{s_m}$. Then $\\partial a_i/\\partial s_j=a_i\\delta_{ij}-a_i a_j$. Multiplying by $da_i$ and summing over $i$: $ds_j=a_j da_j-a_j\\sum_i a_i da_i$. $\\square$

**Lemma 3 (permutation equivariance).** Without positional information and masks, for any permutation matrix $\\Pi$, $\\mathrm{Attention}(\\Pi X)=\\Pi\\,\\mathrm{Attention}(X)$.
*Proof.* $\\Pi XW_Q=\\Pi Q$ and similarly for $K,V$, so scores become $(\\Pi Q)(\\Pi K)^\\top/\\sqrt{d_k}=\\Pi QK^\\top\\Pi^\\top=\\Pi S\\Pi^\\top$. Row-wise softmax commutes with row/column permutation: $A'=\\Pi A\\Pi^\\top$. Then $A'(\\Pi V)=\\Pi A\\Pi^\\top\\Pi V=\\Pi AV$. $\\square$ Consequence: positional encodings are **required** to distinguish token order.

**Lemma 4 (convex-combination bound).** Each output row $y_i$ lies in the convex hull of the value rows.
*Proof.* $A_{ij}\\ge0$ and $\\sum_j A_{ij}=1$, and $y_i$ is exactly such a weighted sum. $\\square$`,

    geometric_interpretation: `Each query locates a **soft pointer** into the sequence: the attention row $A_i$ is a distribution over positions, and $y_i$ is the expected value under that distribution. Geometrically, $y_i$ is a barycentric coordinate combination of value vectors — attention can only interpolate, never extrapolate, beyond their convex hull.

In the $n\\times n$ matrix $A$, the diagonal corresponds to self-focus, off-diagonal entries to context. Causal attention restricts to a lower triangle; "induction heads" show a characteristic off-diagonal stripe that copies previously seen patterns. Multi-head attention runs $h$ such routings in parallel subspaces, letting different heads specialise (e.g. syntactic dependencies, positional copying, delimiter tracking). The scaled dot product is a learned, content-based similarity kernel; softmax turns squared-distance-like scores into a probability simplex.`,

    visual_explanation: `Use the interactive **Attention Heatmap Playground**: it displays $A$ as an $n\\times n$ heatmap with tokens on both axes. Hover a cell $(i,j)$ to see the logit $S_{ij}$, its softmax weight, and the contribution $A_{ij}v_j$ to the output. Toggle: (i) causal mask — the upper triangle blanks out; (ii) temperature — remove $\\sqrt{d_k}$ and watch the heatmap collapse to one-hot; (iii) multi-head — switch between heads to see specialised patterns. For the 3-token example below, the unmasked heatmap rows are about $(0.40,0.20,0.40)$, $(0.20,0.40,0.20)$, $(0.33,0.33,0.33)$; with a causal mask the first row becomes $(1,0,0)$. Overlay the convex hull of the three value vectors to show that all outputs lie inside it.`,

    numerical_example: `Take $n=3$, $d_k=d_v=2$, $\\sqrt{d_k}=1.4142$, and (already projected) vectors
$$q_1=(1,0),\\ q_2=(0,1),\\ q_3=(1,1),\\qquad k_1=(1,0),\\ k_2=(0,1),\\ k_3=(1,0),$$
$$v_1=(1,0),\\ v_2=(0,1),\\ v_3=(0,0).$$
Unscaled scores $q_i\\cdot k_j$ give rows $(1,0,1)$, $(0,1,0)$, $(1,1,1)$. After dividing by $1.4142$, the logits are $0.7071$ or $0$. Since $e^{0.7071}=2.0281$ and $e^0=1$:

| Row | Logits | Softmax weights | Output $y_i=\\sum_j A_{ij}v_j$ |
|---|---|---|---|
| $i=1$ | $(0.7071,0,0.7071)$ | $(0.4011,0.1977,0.4011)$ | $(0.4011,0.1977)$ |
| $i=2$ | $(0,0.7071,0)$ | $(0.1977,0.4011,0.1977)$ | $(0.1977,0.4011)$ |
| $i=3$ | $(0.7071,0.7071,0.7071)$ | $(1/3,1/3,1/3)$ | $(1/3,1/3)$ |

Because $v_3=(0,0)$, token 3 contributes nothing despite weight $0.4011$ — attention weights alone do not determine influence; the value magnitude matters too.

**Backward check.** Suppose $dY_1=(1,0)$. Then $dA_1=dY_1V^\\top=(1,0,0)$ and $\\sum_j A_{1j}dA_{1j}=0.4011$, so
$$dS_1=A_1\\odot\\big((1,0,0)-0.4011\\big)=(0.2402,-0.0793,-0.1609),$$
whose entries sum to $0$ as predicted. Then $dQ_1=(1/\\sqrt2)dS_1K=(0.7071)(0.0793,-0.0793)=(0.0561,-0.0561)$. A finite-difference check on $y_1$ matches to ~$10^{-6}$.

**Causal mask.** Row 1 loses positions 2 and 3: logits $(0.7071,-\\infty,-\\infty)$, so $A_1=(1,0,0)$ and $y_1=v_1=(1,0)$ — token 1 can only read itself.`,

    real_world_analogy: `Picture a researcher writing a report with access to a library of note cards (values), each indexed by a topic tag (key). For each sentence they are writing (query), they score every card's relevance, convert those scores into a budget that sums to 100%, and copy a weighted blend of the cards into their draft. The process is content-based (matching topics, not fixed distances), parallel (all sentences can be drafted at once), and soft (many cards contribute). A causal mask is the rule that you may only consult notes written before the current sentence — essential for a fair, no-leakage writing process.`,

    algorithm_pseudocode: `\`\`\`
algorithm ScaledDotProductAttention(X, WQ, WK, WV, causal):
    Q <- X @ WQ ; K <- X @ WK ; V <- X @ WV     # n x dk, n x dk, n x dv
    S <- (Q @ K^T) / sqrt(dk)                    # n x n logits
    if causal: S[i,j] <- -inf for j > i
    m[i] <- max_j S[i,j]                         # subtract row max for stability
    E[i,j] <- exp(S[i,j] - m[i]) ; l[i] <- sum_j E[i,j]
    A[i,j] <- E[i,j] / l[i]                      # row-stochastic
    Y <- A @ V                                   # n x dv
    cache S, A, Q, K, V for backward
    return Y, A

# Backward: dV <- A^T @ dY ; dA <- dY @ V^T
#          dS <- A * (dA - rowsum(dA * A))
#          dQ <- dS @ K / sqrt(dk) ; dK <- dS^T @ Q / sqrt(dk)
\`\`\`
`,

    implementation_scratch: `\`\`\`python
import numpy as np

def softmax_rows(x):
    z = x - x.max(axis=-1, keepdims=True)     # shift for numerical stability
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

def attention_forward(X, WQ, WK, WV, causal=False):
    Q, K, V = X @ WQ, X @ WK, X @ WV
    dk = Q.shape[1]
    S = Q @ K.T / np.sqrt(dk)
    if causal:
        S = np.where(np.triu(np.ones_like(S, dtype=bool), 1), -np.inf, S)
    A = softmax_rows(S)
    return A @ V, (X, Q, K, V, S, A)

def attention_backward(dY, cache, WQ, WK, WV):
    X, Q, K, V, S, A = cache
    dV = A.T @ dY
    dA = dY @ V.T
    dS = A * (dA - (dA * A).sum(axis=-1, keepdims=True))
    dQ = dS @ K / np.sqrt(Q.shape[1])
    dK = dS.T @ Q / np.sqrt(Q.shape[1])
    dX = dQ @ WQ.T + dK @ WK.T + dV @ WV.T
    dWQ, dWK, dWV = X.T @ dQ, X.T @ dK, X.T @ dV
    return dX, (dWQ, dWK, dWV)

X = np.array([[1., 0.], [0., 1.], [1., 1.]])   # toy embeddings
WQ = np.eye(2); WK = np.eye(2); WV = np.eye(2)
Y, cache = attention_forward(X, WQ, WK, WV, causal=False)
print(np.round(Y, 4))   # [[0.4011, 0.1977], [0.1977, 0.4011], [0.3333, 0.3333]]

dY = np.array([[1., 0.], [0., 1.], [0., 0.]])
dX, dW = attention_backward(dY, cache, WQ, WK, WV)
# Gradient check against a central difference of a scalar objective:
def loss(Xp):
    Yp, _ = attention_forward(Xp, WQ, WK, WV)
    return (Yp * dY).sum()
h = 1e-5
for i in range(X.shape[0]):
    for j in range(X.shape[1]):
        Xp = X.copy(); Xp[i, j] += h
        Xm = X.copy(); Xm[i, j] -= h
        fd = (loss(Xp) - loss(Xm)) / (2 * h)
        assert abs(fd - dX[i, j]) < 1e-6, (i, j, fd, dX[i, j])
print("gradient check passed")
\`\`\`
The cache includes \`X\` so the weight gradients \`X.T @ dQ\` etc. are available; the finite-difference loop checks every entry of \`dX\` to $10^{-6}$.`,

    implementation_library: `\`\`\`python
import torch
import torch.nn.functional as F

B, H, N, D = 1, 2, 4, 8                 # batch, heads, sequence, d_k = d_v = d_model/H
x = torch.randn(B, N, H * D, requires_grad=True)
q, k, v = x.chunk(3, dim=-1)            # in real code: learned W_Q, W_K, W_V projections
q, k, v = [t.view(B, N, H, D).transpose(1, 2) for t in (q, k, v)]

# Fused, memory-efficient exact attention (FlashAttention on CUDA):
y = F.scaled_dot_product_attention(q, k, v, is_causal=True)
print(y.shape)                           # torch.Size([1, 2, 4, 8])

y.sum().backward()
print(x.grad.shape)                      # gradients flow through projections too

# Multi-head module used in transformer blocks:
mha = torch.nn.MultiheadAttention(embed_dim=H * D, num_heads=H, batch_first=True)
out, weights = mha(x, x, x, need_weights=True)   # weights: softmax matrix (B, N, N)
\`\`\`
For inference, use a KV cache so keys/values of past tokens are not recomputed; for long contexts prefer \`F.scaled_dot_product_attention\` over a hand-written $n\\times n$ matrix.`,

    code_walkthrough: `**Scratch version.** \`softmax_rows\` subtracts the row maximum before exponentiating; mathematically this is a no-op by shift invariance but prevents overflow. \`attention_forward\` caches $Q,K,V,S,A$ because the backward needs them: softmax derivative needs $A$, and $dK$ needs $Q$. \`attention_backward\` implements the four VJPs in reverse order: $Y\\to A\\to S\\to Q,K,V\\to X$. Each line corresponds exactly to a formula in section 7.

**PyTorch version.** \`F.scaled_dot_product_attention\` computes the same function but tiles the computation so the $n\\times n$ matrix is never materialised in HBM (FlashAttention); it also handles the causal mask and dropout. The reshape-transpose pattern \`(B,N,H,D).transpose(1,2)\` is required because the fused kernel expects \`(B,H,N,D)\`; mixing these up is the most common shape bug. \`need_weights=True\` materialises $A$ for inspection — do not use it in production training because it costs $O(n^2)$ memory.`,

    tensor_memory_analysis: `The dominant tensor is the score/attention matrix of shape $B\\times h\\times n\\times n$. In fp16 (2 bytes), for $B=1$, $h=32$, $n=4096$:
$$1\\cdot32\\cdot4096^2\\cdot2\\ \\text{bytes}=32\\cdot16{,}777{,}216\\cdot2\\approx1.07\\times10^9\\ \\text{bytes}\\approx1.07\\ \\text{GB}$$
per layer if both $S$ and $A$ are kept (about 2.1 GB). Activations $Q,K,V,Y$ cost only $4\\cdot B n d_{\\text{model}}\\cdot2\\approx64$ MB. Projections cost $3d_{\\text{model}}^2$ parameters (~50 M for $d=4096$, ~100 MB in fp32 with Adam states ~400 MB).

FlashAttention avoids storing $S$ and $A$: it keeps running row maxima/sums and the output in SRAM, reducing attention activation memory from $O(n^2)$ to $O(n)$, at the price of extra FLOPs for online softmax rescaling. This is why context length, not parameter count, is the usual memory bottleneck for long-context inference.`,

    time_complexity: `Per head, $QK^\\top$ costs $2n^2d_k$ FLOPs and $AV$ costs $2n^2d_v$; with $d_k=d_v=d_{\\text{model}}/h$ and $h$ heads, attention costs $\\approx4n^2d_{\\text{model}}$. The three projections cost $\\approx6nd_{\\text{model}}^2$. For $n=2048$, $d_{\\text{model}}=2048$: attention $\\approx4(2048)^2(2048)\\approx3.4\\times10^{10}$ FLOPs, projections $\\approx6(2048)(2048)^2\\approx5.2\\times10^{10}$ FLOPs. Attention dominates once $n>\\tfrac32 d_{\\text{model}}$. Backward costs about $2\\times$ forward. Linear alternatives reduce the $n^2$ term to $O(n d^2)$ but change the function.`,

    space_complexity: `Naive implementation stores $S$ and $A$ ($O(Bhn^2)$) plus $O(Bnd_{\\text{model}})$ activations and $O(d_{\\text{model}}^2)$ weights. With FlashAttention the quadratic tensors are never stored: memory is $O(Bnd_{\\text{model}}+Bhn)$ — linear in $n$. During training, checkpointing entire transformer blocks reduces layer activation memory further at ~33% extra compute. For autoregressive decoding, the KV cache stores $K,V$ for all past tokens: $O(B h n d_k)$ per layer, which for 7B models and $n=32$k can exceed weight memory.`,

    experimental_demonstration: `Run four experiments. (1) Reproduce the 3-token example in NumPy and compare with \`F.scaled_dot_product_attention\` — expect agreement to $10^{-6}$. (2) Gradient check: perturb one entry of $Q$ by $h=10^{-4}$ and compare $(L(Q+h)-L(Q-h))/(2h)$ with the analytic $dQ$; relative error should be $<10^{-5}$ in float64. (3) Temperature ablation: run with and without $1/\\sqrt{d_k}$ for $d_k=64$ and plot the entropy of attention rows and the gradient norm on a toy task; unscaled attention should collapse toward one-hot with tiny gradients. (4) Scaling: measure peak memory and time for $n=512,1024,2048,4096$ with and without the fused kernel; expect ~$4\\times$ growth in memory and time per doubling of $n$ for the naive implementation.`,

    benchmark_results: `Illustrative measurements (single A100, fp16, $h=16$, $d_k=64$, $B=1$): naive PyTorch attention at $n=4096$ uses ~2 GB of attention activations and takes tens of milliseconds per layer; FlashAttention reduces attention activation memory to $O(n)$ and is reported by Dao et al. (2022) to give 1.5–2.3x end-to-end speedups on GPT-2 training versus a standard implementation. At $n=512$ the difference is small; at $n=4096$ it is decisive. Do not treat these numbers as universal — they depend on GPU generation, kernel versions and shape. Always report $n$, $h$, $d_k$, precision, and whether the $n^2$ matrix was materialised.`,

    limitations: `- Quadratic time and memory in sequence length for exact attention.
- No built-in notion of distance or order; positional information must be injected explicitly (absolute, relative, RoPE or ALiBi).
- Permutation equivariant without positions, which is a feature for sets but a limitation for sequences.
- Softmax can saturate, producing near-one-hot attention and vanishing gradients.
- Attention weights are not faithful explanations of model decisions; multiple parameterisations yield identical outputs.
- Many heads learn redundant patterns; pruning often leaves quality intact.
- Exact $O(n^2)$ attention is wasteful for tasks needing only local context.`,

    failure_scenarios: `1. **Label leakage**: forgetting the causal mask in a decoder lets position $i$ read future tokens; validation perplexity looks excellent but generation is nonsense.
2. **Overflow in fp16**: exponentiating unmasked logits can overflow; subtract the row max before \`exp\`.
3. **All-masked row**: masking every key in a row makes the softmax denominator zero and produces NaNs that propagate through the whole network.
4. **Missing scale factor**: with $d_k=128$ unscaled logits have standard deviation ~11, so softmax is effectively one-hot and training stalls.
5. **Shape/transposition bug**: confusing \`(B,N,H,D)\` with \`(B,H,N,D)\` silently mixes heads instead of raising an error; unit-test with distinct values per head.
6. **KV-cache mismatch**: using a cache built with a different positional offset or head layout yields plausible-looking but wrong continuations.
7. **OOM at long context**: materialising $Bhn^2$ scores for $n=32$k exceeds GPU memory; use a fused or sparse kernel.`,

    common_misconceptions: `- "Attention weights explain the model." They are one view of an overparameterised computation; the same output can arise from different attention patterns.
- "Self-attention is permutation invariant." It is permutation **equivariant**; permuting inputs permutes outputs identically. Positional encodings break the symmetry.
- "Softmax attention chooses one token." It produces a distribution; hard selection is only a limiting case.
- "More heads are always better." Beyond a task-dependent point, heads are redundant or can be unstable.
- "Scaling is only for numerical stability." It is primarily variance normalisation so the softmax temperature does not grow with $d_k$; the stability benefit is secondary.
- "Attention replaces recurrence, so order no longer matters." Order must be reintroduced through positions; causal masking is separate from position encoding.`,

    alternatives: `- **Additive (Bahdanau) attention**: scores via a learned tanh network, $O(n^2 d)$ but more expensive per pair.
- **Cross-attention**: queries from one sequence, keys/values from another (encoder–decoder, retrieval).
- **Linear / kernel attention**: approximate $\\exp(q\\cdot k)$ with feature maps to get $O(n d^2)$.
- **Sparse patterns** (Longformer, BigBird, Child et al.): local + global/dilated connections, $O(n\\sqrt n)$ or $O(n)$.
- **State-space models / Mamba**: recurrent-like mixing with $O(n d)$ and content-based gating.
- **FlashAttention**: the same exact function, but IO-aware tiling; an implementation alternative, not a mathematical one.
- **RoPE / ALiBi**: alternative ways to inject relative position information into scores.`,

    related_concepts: `\`Dot product → scaled dot-product attention → softmax → multi-head attention → causal mask → positional encoding → transformer block → RMSNorm → residual connections → KV cache → FlashAttention → sparse attention → cross-attention → state-space models.\``,

    research_applications: `- **Language models**: virtually every modern LLM is a stack of causal self-attention + MLP blocks.
- **Vision**: ViTs treat image patches as tokens; attention maps reveal local/global feature specialisation.
- **Protein structure**: AlphaFold's Evoformer uses attention over residue and pair representations.
- **Retrieval-augmented generation**: cross-attention conditions generation on retrieved documents.
- **Interpretability**: analysing heads for induction, copy and syntactic behaviour; circuit-level tracing.
- **Long-context research**: sparse/linear attention, memory hierarchies, positional extrapolation (RoPE, ALiBi).`,

    important_papers: `- Bahdanau D., Cho K., Bengio Y. (2015), *Neural Machine Translation by Jointly Learning to Align and Translate*, ICLR.
- Luong M.-T., Pham H., Manning C. D. (2015), *Effective Approaches to Attention-based Neural Machine Translation*, EMNLP.
- Vaswani A. et al. (2017), *Attention Is All You Need*, NeurIPS — scaled dot-product attention and the transformer.
- Child R. et al. (2019), *Generating Long Sequences with Sparse Transformers*, arXiv:1904.10509.
- Dao T., Fu D., Ermon S., Brunskill E., Jabbari S. (2022), *FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness*, NeurIPS.
- Su J. et al. (2021), *RoFormer: Enhanced Transformer with Rotary Position Embedding*, arXiv:2104.09864.
- Press O., Nof A., Bar Asher S., Levy O. (2022), *Train Short, Test Long: Attention with Linear Biases*, ICLR.`,

    further_reading: `- Vaswani et al. (2017), arXiv:1706.03762 — the original paper, section 3.2.
- Dao et al. (2022), arXiv:2205.14135 — IO-aware exact attention.
- Illustrate Transformers:jalammar.github.io/illustrated-transformer/ — visual walkthrough.
- PyTorch SDPA docs: docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html.
- Hugging Face "Attention Interfaces" documentation for masked and fused variants.`,

    practical_exercises: `1. Implement \`attention_forward\` and \`attention_backward\` in NumPy from the formulas; gradient-check every input against finite differences at float64.
2. Reproduce the 3-token numerical example by hand and in code, including the causal-masked row.
3. Implement multi-head attention as a reshape/transpose wrapper around your single-head function; verify shapes for $B=2,h=4,n=5,d_{\\text{model}}=16$.
4. Plot attention entropy versus $d_k$ with and without the $1/\\sqrt{d_k}$ scale; explain the trend using variance arguments.
5. Train a tiny transformer on a copy task and inspect whether any head develops an induction pattern.
6. Benchmark naive vs fused attention at $n=512,1024,2048$ and report peak memory and time.`,

    debugging_challenges: `- NaNs in attention output: check for all-masked rows or unshifted exponentiation of large logits.
- Attention rows do not sum to 1: you applied softmax over the wrong axis, or forgot to mask before softmax.
- Model can "see the future": the causal mask was built with the wrong triangle or applied to $V$ instead of $S$.
- Gradients of $Q$ are zero: the attention matrix becomes exactly one-hot (missing scale or very large logits).
- Shapes are correct but outputs are garbage: you transposed \`(B,N,H,D)\` incorrectly and mixed heads; test with head-identifying values.
- Peak memory jumps at $n=4096$: you materialised $S$ and $A$; switch to the fused kernel.
- Fused and manual attention disagree: check whether dropout, masking conventions or scaling differ.`,

    advanced_exercises: `1. Prove the softmax VJP and permutation-equivariance lemmas from section 10 on paper.
2. Implement an online-softmax (FlashAttention-style) forward pass in NumPy using tiling, and verify bit-level closeness to the naive result.
3. Derive the gradient with respect to $W_Q,W_K,W_V$ for multi-head attention and implement it.
4. Compare RoPE, ALiBi and learned absolute positions on a length-extrapolation task; plot perplexity versus context length.
5. Implement linear attention with the feature map $\\phi(x)=\\mathrm{elu}(x)+1$ and compare its complexity and accuracy to softmax attention.
6. Measure which heads are redundant by ablation and quantify the accuracy drop when removing the least important 25%.`,

    interview_questions: `- Derive the $1/\\sqrt{d_k}$ factor from the variance of a dot product.
- Write the shapes of $Q,K,V,S,A,Y$ and the backward tensors $dQ,dK,dV,dS,dA$.
- Why is the softmax applied row-wise, and what would column-wise softmax mean?
- Prove that self-attention is permutation equivariant, and explain why positions must be encoded.
- Derive $dS=A\\odot(dA-\\mathrm{rowsum}(dA\\odot A))$.
- What is the time and memory complexity of one attention layer, and how does FlashAttention change memory?
- Why would you use a causal mask, and how is it implemented numerically?
- Are attention weights a valid explanation of a prediction? Why or why not?`,

    research_questions: `- Can exact attention be made subquadratic without sacrificing quality, or is $n^2$ a fundamental expressivity trade-off?
- How do attention heads specialise, and can specialisation be predicted from initialization?
- What is the role of softmax saturation in the "attention collapse" observed in some deep models?
- How should positional information be represented to extrapolate beyond training context length?
- Can attention maps give causally valid explanations, or only correlational ones?
- How does KV-cache quantisation affect long-context generation quality and what error bounds can be proved?`,

    mastery_assessment: `To pass: (1) write the attention equation and derive the scale factor from variance; (2) hand-compute the 3-token example including softmax weights and one backward step; (3) implement forward and backward from scratch and gradient-check to $10^{-5}$; (4) prove permutation equivariance and the softmax VJP; (5) state time/memory complexity and explain what FlashAttention changes; (6) diagnose leakage, saturation, all-masked rows and shape bugs. Complete the linked assessment; reading the page is not mastery.`,

    implementation_submission: `Push a repository with \`attention.py\` (NumPy forward/backward), \`tests/test_gradcheck.py\` (finite differences at float64), \`experiments.ipynb\` (3-token reproduction, temperature ablation, $n$-scaling with naive vs fused attention, entropy plots), and a \`README.md\` containing the derivations of the softmax VJP and equivariance lemma plus a table of measured memory/time. Include the exact reproduction command and note any discrepancy between manual and PyTorch results.`,

    completion_criteria: `All of: the forward and backward equations derived and the worked numbers reproduced on paper; scratch implementation gradient-checked; multi-head version implemented with correct shapes; causal masking verified to prevent leakage; scaling experiment with recorded numbers; assessment score at least 80%; one failure case reproduced and one research question answered in a one-page note citing a paper. Only then mark the concept \`mastered\`.\``,
  },
};
