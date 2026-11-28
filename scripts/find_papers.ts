import { allPapers } from "../src/content/index";
const terms = ["ImageNet", "Reinforcement Learning: An Introduction", "Probabilistic Graphical Models", "Artificial Intelligence: A Modern Approach", "Deep Learning: An", "Neural Turing", "Bayesian Nonparametric", "Stochastic Gradient Langevin"];
for (const t of terms) console.log(t, "=>", allPapers.filter(p=>p.title.toLowerCase().includes(t.toLowerCase())).slice(0,4).map(p=>p.id+" | "+p.title).join(" ;; "));
