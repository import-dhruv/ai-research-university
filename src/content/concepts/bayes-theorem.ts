import type { Concept } from "@/lib/types";

export const bayesTheorem: Concept = {
  id: "bayes-theorem",
  title: "Bayes' Theorem and Bayesian Inference",
  domainId: "probability-statistics",
  field: "Probability and Statistics",
  subfield: "Conditional probability",
  module: "Bayesian inference",
  topic: "Posterior computation",
  difficulty: "intermediate",
  estMinutes: 180,
  status: "deep",
  summary:
    "Bayes' theorem inverts conditional probabilities: the posterior odds of a hypothesis equal its prior odds multiplied by the likelihood ratio of the observed data, with the evidence playing the role of a normalization constant.",
  prerequisites: ["probability-axioms", "conditional-probability", "random-variables", "probability-distributions", "expectation-and-variance", "joint-distributions"],
  related: ["maximum-likelihood", "map-estimation", "conjugate-priors", "markov-chain-monte-carlo", "variational-inference", "beta-binomial", "evidence-lower-bound", "naive-bayes"],
  visual: "bayes",
  papers: ["bayes1763", "laplace1774", "jeffreys1939", "metropolis1953", "gelfand1990", "gelman2013"],
  tags: ["probability", "inference", "posterior", "conditional", "bayes"],
  updated: "2026-11-28",
  sections: {
    overview: `**Bayes' theorem** tells us how to update beliefs in light of evidence. For two events $H$ (hypothesis) and $D$ (data) with $P(D)>0$,
$$
P(H\\mid D)=\\frac{P(D\\mid H)\\,P(H)}{P(D)} .
$$
The four terms have names: $P(H)$ is the **prior** (belief before seeing data), $P(D\\mid H)$ the **likelihood** (how plausible the observed data is under the hypothesis), $P(D)$ the **evidence** or marginal likelihood, and $P(H\\mid D)$ the **posterior** (belief after seeing data).

Bayesian inference applies this identity to a parameter $\\theta$ and dataset $D$:
$$
p(\\theta\\mid D)=\\frac{p(D\\mid\\theta)\\,p(\\theta)}{\\int p(D\\mid\\theta')p(\\theta')\\,d\\theta'} .
$$
The whole enterprise rests on one tautology — the product rule — but its consequences (base-rate effects, sequential updating, priors as regularizers, full uncertainty quantification) are anything but trivial.`,

    why_exists: `We routinely observe effects and want their causes: a positive test and the question "do I have the disease?", a data set and "which model generated it?", a user click and "which ad was relevant?". These require **inverse probability** — going from $P(D\\mid H)$ (forward, usually specified by a model) to $P(H\\mid D)$ (backward, what we actually want). Bayes' theorem is the exact algebraic link.

Frequentist alternatives answer a different question: "how surprising is this data if a fixed null is true?", yielding $p$-values and confidence intervals with long-run frequency guarantees. They do not produce a probability distribution over hypotheses, cannot incorporate prior knowledge cleanly, and struggle with nuisance parameters and small samples. Bayesian inference instead treats uncertainty about $\\theta$ as a probability distribution, giving directly interpretable statements such as "there is a 95% probability that $\\theta\\in[2.1,3.4]$ given the data and prior".

The theorem also makes **sequential learning** effortless: today's posterior becomes tomorrow's prior, so beliefs are updated continuously rather than recomputed from scratch. This is the mathematical basis of spam filters, belief networks, Kalman filters, and probabilistic programming.`,

    historical_background: `The Reverend **Thomas Bayes** (1702–1761) derived a special case of the theorem for the binomial parameter in an essay published posthumously in 1763 by Richard Price, *An Essay towards solving a Problem in the Doctrine of Chances*. **Pierre-Simon Laplace** independently rediscovered and greatly generalized the result in 1774 (and in the *Théorie analytique des probabilités*, 1812), giving the modern continuous form and the "inverse probability" program.

The 19th century saw both enormous success (Laplace's celestial mechanics) and a backlash against priors as "subjective". The frequentist tradition of Fisher, Neyman and Pearson marginalized Bayesian methods for much of the 20th century. A revival came from **Frank Ramsey (1926)** and **Bruno de Finetti (1930s)**, who derived probability from coherence of betting odds; **Harold Jeffreys (1939)** developed objective priors; **Leonard Savage (1954)** axiomatized subjective expected utility. Computational breakthroughs — **Metropolis et al. (1953)**, **Hastings (1970)**, **Gelfand and Smith (1990)** — made posterior computation feasible for complex models, and **Jaynes (2003)** framed inference as maximum-entropy logic. Today Bayesian methods are standard in statistics, machine learning, and science.`,

    fundamental_problem: `Given a likelihood $p(D\\mid\\theta)$ specified by a generative model and a prior $p(\\theta)$, compute the posterior $p(\\theta\\mid D)$ and summaries of it (mean, credible interval, model evidence).

Three obstacles:
1. **Normalization**: the evidence $Z=p(D)=\\int p(D\\mid\\theta)p(\\theta)\\,d\\theta$ is an integral over the whole parameter space, typically intractable in high dimensions.
2. **Sequentiality**: data arrives in streams; we want an update rule, not a batch recomputation.
3. **Calibration**: priors and likelihoods must faithfully encode knowledge; misspecification can dominate with little data and be washed out with much data — understanding when is subtle.`,

    first_principles: `Start from the product rule of probability. The joint distribution of $H$ and $D$ can be factored two ways:
$$
P(H,D)=P(H\\mid D)P(D)=P(D\\mid H)P(H).
$$
Equating them and dividing by $P(D)$ gives Bayes' theorem. Nothing more is needed — it is a logical identity, not a model assumption.

For a partition $\\{H_i\\}$ of the sample space, the law of total probability gives the denominator:
$$
P(D)=\\sum_i P(D\\mid H_i)P(H_i),
$$
so the full discrete theorem is
$$
P(H_j\\mid D)=\\frac{P(D\\mid H_j)P(H_j)}{\\sum_i P(D\\mid H_i)P(H_i)} .
$$
In **odds form**, canceling the common denominator gives the cleanest statement:
$$
\\underbrace{\\frac{P(H\\mid D)}{P(\\neg H\\mid D)}}_{\\text{posterior odds}}=\\underbrace{\\frac{P(D\\mid H)}{P(D\\mid\\neg H)}}_{\\text{likelihood ratio}}\\cdot\\underbrace{\\frac{P(H)}{P(\\neg H)}}_{\\text{prior odds}} .
$$
Belief update is multiplication of odds by evidence strength — an elegant, fully sequential rule.`,

    prerequisites: `You need: (a) the axioms of probability and conditional probability $P(A\\mid B)=P(A,B)/P(B)$; (b) joint and marginal distributions, the law of total probability, and independence; (c) random variables, probability mass/density functions, expectation and variance; (d) common families — Bernoulli, binomial, Gaussian, Beta — and the idea of a parametrized likelihood; (e) basic calculus for the continuous case; (f) logarithms, since all stable implementations work in log space. See the linked concepts.`,

    mathematical_formulation: `**Discrete.** $P(H_j\\mid D)=\\dfrac{P(D\\mid H_j)P(H_j)}{\\sum_i P(D\\mid H_i)P(H_i)}$.

**Continuous.** $p(\\theta\\mid D)=\\dfrac{p(D\\mid\\theta)p(\\theta)}{Z}$, with $Z=\\int p(D\\mid\\theta)p(\\theta)\\,d\\theta$.

**With $n$ i.i.d. observations $x_1,\\.\\dots,x_n$:**
$$
p(\\theta\\mid x_{1:n})\\propto p(\\theta)\\prod_{i=1}^n p(x_i\\mid\\theta),\\qquad \\log p(\\theta\\mid D)=\\log p(\\theta)+\\sum_i\\log p(x_i\\mid\\theta)-\\log Z .
$$
**MAP estimate.** $\\theta_{\\mathrm{MAP}}=\\arg\\max_\\theta p(\\theta\\mid D)=\\arg\\max_\\theta [\\log p(D\\mid\\theta)+\\log p(\\theta)]$ — maximum likelihood plus a prior penalty.

**Conjugacy.** If the posterior lies in the same family as the prior, the update is closed-form. For $x\\sim\\mathrm{Binomial}(n,\\theta)$ and $\\theta\\sim\\mathrm{Beta}(\\alpha,\\beta)$:
$$
\\theta\\mid x\\sim\\mathrm{Beta}(\\alpha+x,\\beta+n-x) .
$$
**Odds form.** $\\mathrm{odds}(\\theta\\mid D)=\\mathrm{LR}(D)\\cdot\\mathrm{odds}(\\theta)$, iterated over observations.`,

    notation_dictionary: `| Symbol | Meaning | Type |
|---|---|---|
| $H,H_j$ | hypothesis / discrete candidate model | event |
| $D$ | observed data | event / dataset |
| $\\theta$ | unknown parameter | vector |
| $P(H),p(\\theta)$ | prior probability / density | distribution |
| $P(D\\mid H),p(D\\mid\\theta)$ | likelihood | function of $\\theta$ |
| $P(D),Z$ | evidence / marginal likelihood | scalar |
| $P(H\\mid D),p(\\theta\\mid D)$ | posterior | distribution |
| $\\mathrm{LR}=P(D\\mid H)/P(D\\mid\\neg H)$ | likelihood ratio | scalar |
| $\\mathrm{odds}(H)=P(H)/P(1-H)$ | odds of an event | scalar |
| $x_{1:n}$ | $n$ i.i.d. observations | data |
| $\\alpha,\\beta$ | Beta prior shape parameters | scalars |
| $\\propto$ | proportional to (equality up to a constant) | relation |
| $\\mathbb{E}[\\theta\\mid D]$ | posterior mean | vector |
| $\\mathrm{CI}_{95\\%}$ | 95% credible interval | interval |`,

    derivation: `**Step 1 — factor the joint twice.** $P(H,D)=P(H\\mid D)P(D)$ and also $=P(D\\mid H)P(H)$.

**Step 2 — solve for the target.** $P(H\\mid D)=P(D\\mid H)P(H)/P(D)$.

**Step 3 — expand the denominator.** If $\\{H_i\\}$ partitions the space, $P(D)=\\sum_i P(D\\mid H_i)P(H_i)$, giving the normalized discrete formula.

**Step 4 — continuous version.** Replace sums by integrals: $Z=\\int p(D\\mid\\theta)p(\\theta)\\,d\\theta$. The posterior density is the product of prior and likelihood divided by $Z$.

**Step 5 — sequential updating.** With two independent datasets $D_1,D_2$ given $\\theta$:
$$
p(\\theta\\mid D_1,D_2)\\propto p(D_2\\mid\\theta)p(\\theta\\mid D_1),
$$
so we may set $p_{\\text{new}}(\\theta)=p(\\theta\\mid D_1)$ and apply the same rule again. For a Beta-Binomial model this is just $\\alpha\\leftarrow\\alpha+x$, $\\beta\\leftarrow\\beta+n-x$.

**Step 6 — log-space implementation.** Because products of many likelihoods underflow, compute $\\log p(\\theta\\mid D)=\\log p(\\theta)+\\sum_i\\log p(x_i\\mid\\theta)$ and normalize by subtracting $\\log\\sum_\\theta\\exp(\\cdot)$ (the log-sum-exp trick).`,

    proofs: `**Lemma (law of total probability).** For a partition $\\{H_i\\}$, $P(D)=\\sum_i P(D\\mid H_i)P(H_i)$.
*Proof.* $D=\\bigcup_i(D\\cap H_i)$ with the events disjoint, so $P(D)=\\sum_i P(D\\cap H_i)=\\sum_i P(D\\mid H_i)P(H_i)$. $\\square$

**Theorem (Bayes' theorem).** For $P(D)>0$, $P(H\\mid D)=P(D\\mid H)P(H)/P(D)$.
*Proof.* From the product rule, $P(H\\mid D)P(D)=P(D\\mid H)P(H)$; divide by $P(D)$. $\\square$

**Proposition (Beta-Binomial conjugacy).** If $\\theta\\sim\\mathrm{Beta}(\\alpha,\\beta)$ and $X\\mid\\theta\\sim\\mathrm{Binomial}(n,\\theta)$, then $\\theta\\mid X=x\\sim\\mathrm{Beta}(\\alpha+x,\\beta+n-x)$.
*Proof.* The likelihood is $\\binom nx\\theta^x(1-\\theta)^{n-x}$ and the prior density is $\\theta^{\\alpha-1}(1-\\theta)^{\\beta-1}/B(\\alpha,\\beta)$. Their product is proportional to $\\theta^{\\alpha+x-1}(1-\\theta)^{\\beta+n-x-1}$, the kernel of $\\mathrm{Beta}(\\alpha+x,\\beta+n-x)$. $\\square$

**Theorem (Doob consistency, sketch).** Under correct model specification and a prior assigning positive mass to every Kullback–Leibler neighborhood of the true $\\theta_0$, the posterior concentrates on $\\theta_0$ almost surely as $n\\to\\infty$. * intuition:* the log-likelihood ratio between a false $\\theta$ and $\\theta_0$ has negative expected value $-\\mathrm{KL}(\\theta_0\\|\\theta)$, so it drifts to $-\\infty$ by the law of large numbers, while the prior mass near $\\theta_0$ stays positive. $\\square$

**Proof intuition.** Bayes' theorem is a rearrangement; all the content lives in the model (likelihood + prior) and in whether the evidence integral can be computed.`,

    geometric_interpretation: `Think of the prior as a mass distribution over the space of hypotheses. Observing data multiplies each point's mass by its likelihood $p(D\\mid\\theta)$ — a reweighting — and then renormalizes so total mass is one. Regions that explain the data gain mass; regions that do not lose mass. The posterior is therefore the prior "tilted" by the likelihood.

In odds space the update is especially geometric: a log-odds axis, where the prior is a starting position and each observation adds a fixed displacement $\\log \\mathrm{LR}$. Repeated evidence walks the belief along this line. For two parameters, the posterior is a contour region of the joint likelihood reshaped by the prior — with abundant data the likelihood dominates and the prior's shape fades; with scarce data the prior dominates.`,

    visual_explanation: `Use the interactive **Bayes Update Lab**: three stacked curves — prior (blue), likelihood (orange), posterior (green) — over a parameter grid. Move a slider for the number of observations $n$ and watch the posterior narrow and shift toward the true parameter. A second view shows a tree diagram for the medical-testing example: branches for disease/no disease and positive/negative test, with branch widths proportional to probability; the false-positive path is wide because the healthy population is large. A log-odds strip shows sequential updates as successive arrows of length $\\log \\mathrm{LR}_i$.`,

    numerical_example: `**Medical test.** Disease prevalence $P(H)=0.01$, sensitivity $P(+\\mid H)=0.99$, specificity $P(-\\mid\\neg H)=0.95$, so $P(+\\mid\\neg H)=0.05$. Then
$$
P(H\\mid +)=\\frac{0.99\\cdot0.01}{0.99\\cdot0.01+0.05\\cdot0.99}=\\frac{0.0099}{0.0594}=\\frac16\\approx16.7\\% .
$$
Even with a highly accurate test, a positive result means only ~1 in 6 chance of disease because the healthy population is 99 times larger. In odds form: prior odds $0.01/0.99=1/99$; likelihood ratio $0.99/0.05=19.8$; posterior odds $=19.8/99=0.2=1/5$, i.e. $p=1/6$. A **second independent positive test** multiplies odds again by $19.8$: new odds $=(1/5)\\cdot19.8=3.96$, so $p=3.96/4.96\\approx79.8\\%$.

**Beta-Binomial.** Prior $\\theta\\sim\\mathrm{Beta}(2,2)$ (mean 0.5); observe 7 heads in 10 tosses. Posterior is $\\mathrm{Beta}(9,5)$, mean $9/14\\approx0.643$, posterior standard deviation $\\sqrt{ab/[(a+b)^2(a+b+1)]}=\\sqrt{45/(196\\cdot15)}\\approx0.123$. A 95% credible interval is roughly $[0.40,0.85]$ — full uncertainty, not just the point estimate $0.7$.`,

    real_world_analogy: `A detective begins with a suspicion (prior) based on motive and opportunity. Each new clue has a likelihood under the "guilty" and "innocent" stories. A clue ten times more likely if guilty multiplies the odds of guilt by ten — no matter how strong, one clue cannot overcome an absurdly low initial prior unless it is very strong indeed. This is exactly why a rare disease needs multiple positive tests. A spam filter works the same way: each word's frequency in spam versus ham contributes a log-likelihood-ratio, and the sum plus prior log-odds decides the message.`,

    algorithm_pseudocode: `\`\`\`
algorithm BayesUpdate(discrete prior p(H_i), likelihoods p(D|H_i)):
    for each i: w_i <- p(D|H_i) * p(H_i)         # work in log space if many terms
    Z <- sum_i w_i                                # evidence
    for each i: p(H_i|D) <- w_i / Z
    return posterior, Z

algorithm GridPosterior(theta_grid, log_prior, log_likelihood_of_data):
    for each theta in grid:
        log_w[theta] <- log_prior(theta) + log_likelihood(theta | data)
    log_w <- log_w - max(log_w)                   # avoid overflow
    w <- exp(log_w); posterior <- w / sum(w)
    return posterior, logsumexp(log_w)

algorithm SequentialUpdate(prior, data_stream, update_rule):
    belief <- prior
    for each batch B in data_stream:
        belief <- update_rule(belief, B)          # posterior becomes next prior
    return belief
\`\`\``,

    implementation_scratch: `\`\`\`python
import numpy as np
from scipy.special import logsumexp
from scipy.stats import beta

def bayes_discrete(prior, likelihood):
    """P(H|D) from a prior vector and per-hypothesis likelihoods."""
    log_w = np.log(prior) + np.log(likelihood)
    return np.exp(log_w - logsumexp(log_w))

def bayes_grid(theta, log_prior_fn, log_lik_fn):
    """Numerically normalize an unnormalized log posterior on a grid."""
    log_w = np.array([log_prior_fn(t) + log_lik_fn(t) for t in theta])
    log_z = logsumexp(log_w)
    return np.exp(log_w - log_z), log_z

def beta_binomial_update(a, b, successes, trials):
    """Conjugate update: returns posterior Beta parameters."""
    return a + successes, b + (trials - successes)

# Medical test: prior odds 1/99, LR = 0.99/0.05
post = bayes_discrete(np.array([0.01, 0.99]), np.array([0.99, 0.05]))
print(post[0])                                     # 0.16666...
print(beta_binomial_update(2, 2, 7, 10))           # (9, 5)
a, b = beta_binomial_update(2, 2, 7, 10)
print(a/(a+b), beta.std(a, b))                     # ~0.643, ~0.123
\`\`\``,

    implementation_library: `\`\`\`python
import pymc as pm
import numpy as np
import arviz as az

with pm.Model() as model:
    theta = pm.Beta("theta", alpha=2, beta=2)       # prior
    y = pm.Binomial("y", n=10, p=theta, observed=7) # likelihood
    idata = pm.sample(2000, tune=1000, target_accept=0.9)
print(az.summary(idata, var_names=["theta"]))       # mean ~0.64, sd ~0.12

# Exact posterior via scipy for comparison
from scipy.stats import beta
print(beta.mean(9, 5), beta.ppf([0.025, 0.975], 9, 5))
\`\`\`
For lightweight work use \`scipy.stats\` conjugate updates; for arbitrary models use PyMC or NumPyro (JAX-based, faster with GPUs). Always compare MCMC output against an exact conjugate answer when one exists — that is the fastest way to validate a model.`,

    code_walkthrough: `**Discrete function.** \`np.log(prior) + np.log(likelihood)\` finds the unnormalized log posterior; \`logsumexp\` computes $\\log\\sum_i e^{\\ell_i}$ stably, avoiding overflow. Exponentiating after subtracting the maximum gives probabilities summing to one.

**Grid function.** \`log_prior_fn\` and \`log_lik_fn\` are user-supplied callables; \`log_z\` is the log evidence, useful for comparing models. The grid approximation's bias is $O(\\Delta^2)$ for smooth posteriors, where $\\Delta$ is the grid spacing.

**Conjugate update.** Heroinically simple: add successes to $\\alpha$ and failures to $\\beta$. This is exactly sequential Bayes — calling the update with 3 successes then 4 is identical to calling it once with 7.

**PyMC model.** \`pm.Beta\` is the prior node, \`pm.Binomial(..., observed=7)\` conditions on data, and \`pm.sample\` runs NUTS (Hamiltonian MCMC). \`az.summary\` reports posterior mean, sd, and 94% highest-density intervals. Check \`r_hat < 1.01\` and adequate effective sample size before trusting results.`,

    tensor_memory_analysis: `A discrete posterior over $K$ hypotheses is a length-$K$ vector: $K$ floats for the prior, $K$ for likelihoods, $K$ for the posterior — $3K\\cdot4$ bytes in fp32. A $d$-dimensional grid with $G$ points per axis needs $G^d$ evaluations, the curse of dimensionality: $G=100,d=5$ already means $10^{10}$ points and 40 GB. MCMC instead stores $S$ chains of $d$-dimensional draws: $S\\times d$ floats (e.g. 4000 $\\times$ 10 = 40k floats, 160 KB), paying CPU time for memory savings. Log-space arrays double the constant factor but prevent underflow. For mixture models with $K$ components, storing per-component responsibilities costs $O(NK)$ for $N$ data points.`,

    time_complexity: `Discrete Bayes: $O(K)$ per update. Conjugate Beta-Binomial: $O(1)$ per update. Grid posterior with $G$ points and $n$ observations: $O(Gn)$ if the likelihood is evaluated naively, reducible to $O(G)$ with sufficient statistics. MCMC: $O(S\\cdot n\\cdot c)$ for $S$ draws with per-datum likelihood cost $c$; NUTS additionally evaluates gradients. Variational inference: $O(I\\cdot n)$ for $I$ optimization steps, usually far faster than MCMC but approximate. Exact evidence computation is generally #P-hard for graphical models; this intractability is why approximate inference is a whole research field.`,

    space_complexity: `Discrete: $O(K)$. Conjugate: $O(1)$ (two sufficient statistics!). Grid: $O(G^d)$. MCMC: $O(Sd)$ for draws plus $O(d^2)$ for HMC mass matrices; storing all $n$ observations is $O(nd)$ unless streaming/minibatching. Variational: $O(d)$ for a mean-field Gaussian ($2d$ parameters). The contrast — $O(1)$ for conjugacy versus $O(G^d)$ for grids — explains why conjugate models dominated early Bayesian practice.`,

    experimental_demonstration: `Simulate 1,000,000 people with 1% disease prevalence, applying a test with 99% sensitivity and 95% specificity. Count positives: expect about $0.01\\cdot0.99+0.99\\cdot0.05=0.0594$ of the population, of whom $0.0099/0.0594\\approx16.7\\%$ are truly sick — matching the analytic answer within sampling error. Second experiment: run a grid posterior for Beta-Binomial with $n\\in\\{1,5,20,100\\}$ and plot posterior mean and 95% CI; verify the interval shrinks like $O(1/\\sqrt n)$. Third: compare PyMC's NUTS posterior for the Beta-Binomial model with the exact Beta(9,5) density; report Wasserstein distance and Monte Carlo standard error.`,

    benchmark_results: `On the Beta-Binomial model, exact conjugacy is instantaneous; a 1000-point grid takes milliseconds; PyMC NUTS with 2000 draws plus 1000 tuning steps takes seconds but generalizes to models with thousands of parameters where grids are impossible. Report posterior mean error, interval coverage, effective samples per second, and $\\hat R$ (should be $<1.01$). Caveat: MCMC diagnostics can look good while the model is misspecified — "converged" does not mean "correct". Always validate on a model with a known answer and check posterior predictive fits against real data.`,

    limitations: `- Results depend on the prior, especially with little data; this is feature or bug depending on whether genuine prior knowledge exists.
- The evidence integral is intractable for most nontrivial models, forcing approximation (MCMC, VI, Laplace) with diagnostic burden.
- Subjective priors can be abused to encode desired conclusions; sensitivity analysis is mandatory.
- Computation scales poorly with dimension and data size compared with point-estimation methods.
- Posterior predictive checks rely on the model family being adequate; Bayes cannot rescue a wrong likelihood.
- Improper priors can yield improper posteriors in small samples.
- Communication: credible intervals are not confidence intervals; conflating them causes real errors in reporting.`,

    failure_scenarios: `1. **Base-rate neglect**: ignoring $P(H)=0.01$ and reporting $P(H\\mid +)\\approx0.99$ (the sensitivity). This is the most common real-world error, made by clinicians and courts alike.
2. **Double-counting data**: applying an update twice to the same observation multiplies the likelihood ratio squared, overconfident by an exponential factor.
3. **Zero prior probability**: $p(\\theta_0)=0$ makes the posterior zero forever, no matter how strong the evidence — never assign exactly zero to a plausible hypothesis (use a small $\\epsilon$).
4. **Numerical underflow**: multiplying 1000 likelihoods directly gives 0; work in log space with \`logsumexp\`.
5. **Improper posterior**: with a flat prior on an unbounded parameter and a likelihood that does not decay fast enough, $Z=\\infty$ and no posterior exists.
6. **MCMC multimodality**: chains can get stuck in one mode and report a falsely narrow posterior; run multiple chains and inspect trace plots.
7. **Misleading intervals**: a 95% credible interval is a statement about $\\theta$ given the data and prior, not about repeated-sampling coverage.`,

    common_misconceptions: `- "$P(D\\mid H)=P(H\\mid D)$." False — that is exactly the confusion Bayes' theorem corrects (the prosecutor's fallacy).
- "Bayes is just multiplying numbers; the prior is arbitrary." Priors encode assumptions and can be justified by symmetry, maximum entropy, or reference rules; the real question is sensitivity.
- "Bayesian inference always beats frequentist." It wins on interpretability and small-sample uncertainty, but requires computation and honest priors.
- "The posterior mean is the answer." The full posterior is the answer; a point estimate discards uncertainty.
- "More data always makes priors irrelevant." True for regular identifiable models, but not for weakly identified parameters or hierarchical models with few groups.
- "MAP = Bayesian inference." MAP is a point estimate; it ignores posterior spread and is not invariant to parameterization.`,

    alternatives: `- **Maximum likelihood (MLE)**: maximize $p(D\\mid\\theta)$; no prior, asymptotic guarantees, simple optimization.
- **MAP estimation**: add $\\log p(\\theta)$ as a regularizer — a point estimate, not full inference.
- **Frequentist inference**: $p$-values, confidence intervals, hypothesis tests with long-run error control.
- **Laplace approximation**: Gaussian around the mode; cheap, fails for skewed or multimodal posteriors.
- **Variational inference**: optimize a parametric family to minimize KL to the posterior; fast but biased.
- **Approximate Bayesian computation (ABC)**: simulation-based when the likelihood is intractable.
- **Conjugate / analytical updates**: exact and $O(1)$ whenever available.
- **Belief propagation / Kalman filters**: exact sequential inference for graphical and linear-Gaussian models.`,

    related_concepts: `\`Probability axioms → conditional probability → product rule → law of total probability → Bayes' theorem → prior/likelihood/posterior → conjugate priors → beta-binomial → marginal likelihood → MAP → maximum likelihood → MCMC → variational inference → credible intervals → naive Bayes → Bayesian networks.\``,

    research_applications: `- **Clinical diagnosis and epidemiology**: translating test sensitivity/specificity into post-test probability; disease surveillance.
- **Machine learning**: Bayesian neural networks, Gaussian processes, variational autoencoders, model evidence for hyperparameter selection.
- **NLP**: naive Bayes classifiers, topic models (LDA), language-model priors.
- **Robotics and control**: Kalman and particle filters for state estimation under uncertainty.
- **Astronomy and physics**: parameter estimation from noisy observations, model comparison via Bayes factors.
- **Legal and forensic science**: likelihood-ratio frameworks for evaluating evidence (with base-rate care).
- **Decision theory**: combining posterior beliefs with utility functions for optimal actions.`,

    important_papers: `- Bayes T. (1763), *An Essay towards solving a Problem in the Doctrine of Chances*, Philosophical Transactions 53:370–418 — original inverse probability.
- Laplace P.-S. (1774), *Mémoire sur la probabilité des causes par les événements* — generalization to a prior/posterior framework.
- Jeffreys H. (1939), *Theory of Probability* — objective priors and Bayesian testing.
- Savage L. J. (1954), *The Foundations of Statistics* — axiomatic subjective probability.
- Metropolis N., Rosenbluth A., Rosenbluth M., Teller A., Teller E. (1953), *Equation of State Calculations by Fast Computing Machines*, J. Chem. Phys. 21:1087 — MCMC.
- Hastings W. K. (1970), *Monte Carlo sampling methods using Markov chains and their applications*, Biometrika 57:97–109 — Metropolis–Hastings.
- Gelfand A. E., Smith A. F. M. (1990), *Sampling-based approaches to calculating marginal densities*, JASA 85:398–409 — Gibbs sampling revolution.
- Gelman A., Carlin J., Stern H., Dunson D., Vehtari A., Rubin D. (2013), *Bayesian Data Analysis*, 3rd ed. — modern reference.`,

    further_reading: `- Gelman et al., *Bayesian Data Analysis* (3rd ed., 2013), chapters 1–5.
- McElreath, *Statistical Rethinking* (2nd ed., 2020) — intuitive, code-first.
- Jaynes, *Probability Theory: The Logic of Science* (2003), chapters 1–6.
- Berger, *Statistical Decision Theory and Bayesian Analysis* (2nd ed., 1985).
- Kruschke, *Doing Bayesian Data Analysis* (2nd ed., 2014) — accessible with R/JAGS.
- PyMC documentation and ArviZ tutorials: pymc.io, arviz.org.`,

    practical_exercises: `1. Reproduce the medical-test example analytically and by simulating 10,000 patients; report the posterior probability to two decimals.
2. Show that two independent positive tests give odds $19.8^2/99$ and compute the resulting probability.
3. Implement \`bayes_grid\` for a Gaussian likelihood with unknown mean and a Normal prior; plot prior, likelihood, posterior for $n=1,5,20$.
4. Verify conjugacy numerically: compare \`beta_binomial_update(2,2,7,10)\` against a fine grid posterior; report the maximum absolute density error.
5. Implement a naive Bayes spam classifier with Laplace smoothing; report accuracy and calibration on a small dataset.
6. Compute a Bayes factor between two binomial models and discuss its sensitivity to the prior.`,

    debugging_challenges: `- Posterior does not sum to one. You forgot the evidence $Z$; normalize with \`logsumexp\`.
- All posterior probabilities are zero or NaN. Likelihoods underflowed; move to log space.
- Posterior never changes from the prior. Likelihood is constant — check that you conditioned on the data, not on a dummy variable.
- Conjugate update gives parameters outside their valid range. Check that successes $\\le$ trials and $\\alpha,\\beta>0$.
- MCMC chains disagree ($\\hat R>1.01$). Run longer, increase \`target_accept\`, reparameterize (non-centered for hierarchical models).
- Posterior too narrow / overconfident. You may have applied the same evidence twice, or used an overly concentrated prior.`,

    advanced_exercises: `1. Prove Doob consistency for the Beta-Binomial case directly using the law of large numbers.
2. Derive the Normal–Normal conjugate update for unknown mean with known variance, including the posterior precision as prior precision + $n/\\sigma^2$.
3. Implement a Kalman filter as sequential Bayes for a linear-Gaussian state-space model; verify against the closed-form filter.
4. Compare exact, Laplace, variational, and MCMC posteriors on a skewed model; quantify KL divergence to the exact posterior.
5. Show that the evidence equals the probability of the data under the prior predictive distribution and use it to derive Occam's razor for model comparison.
6. Construct a prior-to-posterior sensitivity plot: vary $\\alpha$ in Beta$(\\alpha,\\alpha)$ from 0.1 to 10 and report how the posterior mean changes.`,

    interview_questions: `- State Bayes' theorem and derive it from the product rule in two lines.
- A disease has 0.1% prevalence and a test has 99% sensitivity and 99% specificity. What is $P(\\text{disease}\\mid+)$? (Compute: $\\approx9.0\\%$.)
- Explain prior, likelihood, evidence, and posterior, and why the evidence can usually be ignored for parameter inference but not for model comparison.
- Derive the Beta-Binomial conjugate update; why is conjugacy useful computationally?
- Distinguish a credible interval from a confidence interval with a concrete example.
- When does a flat prior produce a flat posterior? When can it produce an improper posterior?
- Explain in log-odds terms how two independent pieces of evidence combine.`,

    research_questions: `- How should priors be chosen in high-dimensional models where subjective elicitation is infeasible?
- What are the consistency guarantees under model misspecification, and how should the "true" parameter be defined then?
- Can posterior computation be made scalable with rigorous error bounds rather than heuristics?
- How do we quantify and communicate prior sensitivity in published analyses?
- What is the right Bayesian account of model selection when the number of candidate models grows with $n$?`,

    mastery_assessment: `To pass: (1) derive Bayes' theorem from the product rule without notes; (2) solve the medical-test problem in both probability and odds form; (3) implement the discrete and grid updaters in log space and reproduce the Beta-Binomial conjugacy numerically; (4) explain base-rate neglect, double-counting and underflow with examples; (5) answer the interview questions. Complete the linked assessment; reading alone is not mastery.\``,

    implementation_submission: `Push a repository containing \`bayes.py\` (discrete update, grid posterior with \`logsumexp\`, conjugate Beta-Binomial), \`experiments.ipynb\` (medical test with simulation, grid convergence, MCMC vs. exact comparison), a \`README.md\` with derivations and the observed numbers, and tests asserting $P(H\\mid+)=1/6$ for the test example and $\\mathrm{Beta}(9,5)$ after 7/10 successes. Include a plot of posterior width versus $n$. Submit the repository URL and exact reproduction command.\``,

    completion_criteria: `All of: every section read; theorem and conjugacy proofs reproduced on paper; scratch updaters passing tests; three experiments with recorded numbers and plots; at least one failure scenario reproduced and explained; a one-page answer to a research question citing at least one paper. Only then mark the concept \`mastered\`.\`\``,
  },
};
