import Link from "next/link";
import { concepts, papers, projects } from "@/content";
import { PageHeader } from "@/components/ui";

const TRACKS = [
  ["Mechanistic interpretability", "interpretability", ["Probing", "activation patching", "circuit analysis", "sparse autoencoders"], "Find a circuit for a specific behavior in a small model and validate it with causal interventions."],
  ["AI alignment & scalable oversight", "alignment", ["Reward modeling", "debate", "weak-to-strong generalization", "constitutional methods"], "Design an oversight protocol and measure whether it detects deliberate reward hacking."],
  ["Reasoning models", "reasoning", ["Chain-of-thought", "test-time compute", "process reward models", "verifiers"], "Compare budget-scaled sampling against a longer trained model at equal FLOPs."],
  ["World models & embodied AI", "embodied", ["Dyna", "Dreamer", "MuZero", "sim-to-real"], "Train a latent dynamics model and plan through it on a survival task."],
  ["Neural architecture search", "architecture-search", ["Search spaces", "weight sharing", "zero-cost proxies", "NAS-Bench"], "Reproduce a weight-sharing NAS run and test proxy–true-correlation."],
  ["Causal representation learning", "causal-representation", ["Interventions", "identifiability", "invariant risk minimization", "counterfactuals"], "Test whether learned representations support valid counterfactual queries under shift."],
  ["Neurosymbolic AI", "neurosymbolic", ["Differentiable logic", "program induction", "constraint layers", "reasoning"], "Build a differentiable constraint layer and evaluate constraint satisfaction and generalization."],
  ["Scientific machine learning", "scientific-ml", ["PINNs", "operators", "molecular property prediction", "theorem proving"], "Train a neural operator on a PDE family and compare to a classical solver."],
  ["Efficient AI", "efficient-ai", ["Quantization", "pruning", "distillation", "sparsity"], "Build an end-to-end compression pipeline and report accuracy/latency/memory trade-offs."],
  ["Generalization theory", "generalization", ["Double descent", "implicit bias", "sharpness", "uniform convergence"], "Empirically test a generalization bound on a controlled synthetic task."],
  ["AGI research", "agi", ["Evaluations", "capability forecasts", "open problems", "systems"], "Write a falsifiable thesis about a capability bottleneck and design an experiment to test it."],
  ["AI for healthcare", "healthcare", ["Clinical prediction", "medical imaging", "privacy", "evaluation"], "Reproduce a clinical prediction study with leakage checks and subgroup analysis."],
] as const;

export default function SpecializationsPage() {
  return (
    <div>
      <PageHeader eyebrow="Expandable research tracks" title="Advanced research specializations"
        description="Each track has prerequisites, core literature, implementation milestones and open research problems. Tracks are data-driven and expandable without restructuring the platform." />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {TRACKS.map(([title, id, milestones, problem]) => {
          const relatedPapers = papers.filter((p) => p.domains.includes(id) || milestones.some((m) => p.title.toLowerCase().includes(m.toLowerCase().slice(0, 8)))).slice(0, 4);
          const relatedConcepts = concepts.filter((c) => milestones.some((m) => c.title.toLowerCase().includes(m.toLowerCase().slice(0, 9)))).slice(0, 5);
          return <section key={id} className="card p-5">
            <h2 className="text-[15px] font-semibold text-slate-100">{title}</h2>
            <div className="mt-4 label">Prerequisites</div>
            <p className="mt-1 text-[12px] text-muted">Optimization · Probability · Deep Learning · Evaluation Science · {title.includes("AI") ? "Research Methods" : "Scientific Computing"}</p>
            <div className="mt-4 label">Implementation milestones</div>
            <ul className="mt-2 space-y-1.5">{milestones.map((m) => <li key={m} className="flex gap-2 text-[12px] text-slate-300"><span className="text-accent">→</span>{m}</li>)}</ul>
            <div className="mt-4 label">Open research problem</div>
            <p className="mt-1 text-[12px] leading-5 text-slate-300">{problem}</p>
            <div className="mt-4 label">Core literature</div>
            <div className="mt-2 space-y-1">{relatedPapers.length ? relatedPapers.map((p) => <Link key={p.id} href={`/papers/${p.id}`} className="block truncate text-[11px] text-accent2">{p.title}</Link>) : <span className="text-[11px] text-slate-600">Papers indexed in the library — see reading sequences</span>}</div>
            <div className="mt-4 flex flex-wrap gap-1.5">{relatedConcepts.map((c) => <Link key={c.id} href={`/concept/${c.id}`} className="chip hover:border-accent/50">{c.title}</Link>)}</div>
            <div className="mt-4 border-t border-line pt-3"><Link href={`/search?q=${encodeURIComponent(title)}`} className="text-[11px] text-accent2">Find projects & concepts →</Link> <span className="ml-2 font-mono text-[10px] text-muted">{projects.filter((p) => p.domainId === "research-specializations").length} specialization projects</span></div>
          </section>;
        })}
      </div>
    </div>
  );
}
