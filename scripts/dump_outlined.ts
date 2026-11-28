import { concepts } from "../src/content/index";
import { papers } from "../src/content/papers";

// The 16 hand-reviewed flagship pages are never regenerated.
const HAND_AUTHORED = new Set([
  "gradient-descent", "svd-pca", "bayes-theorem", "kl-divergence", "taylor-expansion",
  "newtons-method", "backpropagation", "self-attention", "softmax-cross-entropy",
  "adam-w", "rmsnorm", "bellman-equations", "q-learning", "ppo", "convolution",
  "diffusion-models",
]);

const toAuthor = concepts.filter((c) => !HAND_AUTHORED.has(c.id)).map((c) => ({
  id: c.id, title: c.title, domainId: c.domainId, field: c.field,
  subfield: c.subfield, module: c.module, topic: c.topic,
  difficulty: c.difficulty, estMinutes: c.estMinutes,
  summary: c.summary, prerequisites: c.prerequisites, related: c.related,
}));
const paperIndex = papers.map((p) => ({ id: p.id, title: p.title, year: p.year, venue: p.venue, domains: p.domains }));
console.log(JSON.stringify({ concepts: toAuthor, papers: paperIndex }));
