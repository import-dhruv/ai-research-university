"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

/* ---------- shared helpers ---------- */
const softmax = (xs: number[], t = 1) => {
  const z = xs.map((x) => x / t);
  const m = Math.max(...z);
  const e = z.map((x) => Math.exp(x - m));
  return e.map((x) => x / e.reduce((a, b) => a + b, 0));
};
const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function Heat({ canvas, f, domain, trajectory }: {
  canvas: React.RefObject<HTMLCanvasElement>;
  f: (x: number, y: number) => number;
  domain: [number, number, number, number];
  trajectory: [number, number][];
}) {
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = cv.width, H = cv.height;
    const [xmin, xmax, ymin, ymax] = domain;
    const img = ctx.createImageData(W, H);
    const vals: number[] = [];
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const x = xmin + (px / W) * (xmax - xmin);
      const y = ymax - (py / H) * (ymax - ymin);
      vals.push(Math.log1p(Math.max(0, f(x, y))));
    }
    let lo = Infinity, hi = -Infinity;
    for (const v of vals) { if (v < lo) lo = v; if (v > hi) hi = v; }
    let i = 0;
    for (const v of vals) {
      const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo + 1e-9)));
      const g = Math.round(245 - 210 * t);
      img.data[i++] = Math.round(18 + 40 * (1 - t));
      img.data[i++] = g;
      img.data[i++] = Math.round(58 + 180 * (1 - t));
      img.data[i++] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // axes
    ctx.strokeStyle = "rgba(148,163,184,.2)"; ctx.lineWidth = 1;
    const toPx = (x: number, y: number): [number, number] => [((x - xmin) / (xmax - xmin)) * W, ((ymax - y) / (ymax - ymin)) * H];
    const [ox, oy] = toPx(0, 0);
    ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
    if (trajectory.length > 1) {
      ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 1.8; ctx.beginPath();
      trajectory.forEach(([x, y], k) => { const [px, py] = toPx(x, y); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
      ctx.fillStyle = "#fff";
      for (const [x, y] of trajectory) { const [px, py] = toPx(x, y); ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 7); ctx.fill(); }
    }
  }, [canvas, f, domain, trajectory]);
  return <canvas ref={canvas} width={460} height={290} className="w-full rounded-lg border border-line" />;
}

/* ---------- gradient descent ---------- */
function DescentViz() {
  const [surface, setSurface] = useState<"quad" | "rosenbrock" | "saddle">("quad");
  const [lr, setLr] = useState(0.05);
  const [steps, setSteps] = useState(40);
  const [momentum, setMomentum] = useState(false);
  const fns = useMemo(() => ({
    quad: { f: (x: number, y: number) => 0.5 * x * x + 5 * y * y, g: (x: number, y: number): [number, number] => [x, 10 * y], dom: [-4, 4, -2.5, 2.5] as [number, number, number, number] },
    rosenbrock: { f: (x: number, y: number) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, g: (x: number, y: number): [number, number] => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)], dom: [-2, 2, -1.5, 3] as [number, number, number, number] },
    saddle: { f: (x: number, y: number) => 0.5 * x * x - 0.5 * y * y + 0.15 * y ** 4, g: (x: number, y: number): [number, number] => [x, -y + 0.6 * y ** 3], dom: [-3, 3, -2.5, 2.5] as [number, number, number, number] },
  }), []);
  const cfg = fns[surface];
  const { trajectory, stats } = useMemo(() => {
    let x = surface === "quad" ? 3.5 : -1.2, y = surface === "quad" ? 2.0 : 2.0;
    let vx = 0, vy = 0;
    const traj: [number, number][] = [[x, y]];
    for (let i = 0; i < steps; i++) {
      const [gx, gy] = cfg.g(x, y);
      vx = momentum ? 0.85 * vx - lr * gx : -lr * gx;
      vy = momentum ? 0.85 * vy - lr * gy : -lr * gy;
      x += vx; y += vy;
      if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e5) break;
      traj.push([x, y]);
    }
    return { trajectory: traj, stats: { f: cfg.f(x, y), gx: cfg.g(x, y)[0], gy: cfg.g(x, y)[1], n: traj.length } };
  }, [cfg, lr, steps, momentum, surface]);
  const ref = useRef<HTMLCanvasElement>(null);
  return <VizFrame title="Gradient descent on a loss surface"
    note="Brightness encodes log(1+f). The cyan path is θₜ₊₁ = θₜ − η∇f(θₜ). Increase η past 2/L on the quadratic and the path diverges.">
    <div className="mb-3 flex flex-wrap gap-2">
      <select className="input max-w-[170px]" value={surface} onChange={(e) => setSurface(e.target.value as typeof surface)}>
        <option value="quad">Quadratic f=½x²+5y²</option><option value="rosenbrock">Rosenbrock</option><option value="saddle">Saddle</option>
      </select>
      <label className="flex items-center gap-2 text-[11px] text-muted">η <input type="range" min="0.005" max="0.25" step="0.005" value={lr} onChange={(e) => setLr(+e.target.value)} className="w-28" /><span className="font-mono text-slate-300">{lr.toFixed(3)}</span></label>
      <label className="flex items-center gap-2 text-[11px] text-muted">steps <input type="range" min="1" max="160" value={steps} onChange={(e) => setSteps(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{steps}</span></label>
      <button className={`chip ${momentum ? "border-accent/50 text-accent" : ""}`} onClick={() => setMomentum(!momentum)}>momentum 0.85</button>
    </div>
    <Heat canvas={ref} f={cfg.f} domain={cfg.dom} trajectory={trajectory} />
    <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px] text-muted">
      <div>f(θ) = <span className="text-slate-200">{stats.f.toFixed(4)}</span></div>
      <div>‖∇f‖ = <span className="text-slate-200">{Math.hypot(stats.gx, stats.gy).toFixed(4)}</span></div>
      <div>iterations = <span className="text-slate-200">{stats.n}</span></div>
    </div>
  </VizFrame>;
}

/* ---------- attention ---------- */
function AttentionViz() {
  const tokens = ["The", "cat", "sat", "on", "mat"];
  const emb = tokens.map((_, i) => [Math.cos(i * 0.9), Math.sin(i * 0.7), Math.cos(i * 1.3 + 0.5), Math.sin(i * 0.4)]);
  const [temp, setTemp] = useState(1);
  const [causal, setCausal] = useState(false);
  const [sel, setSel] = useState<[number, number]>([1, 2]);
  const A = useMemo(() => emb.map((q, i) => {
    const scores = emb.map((k, j) => (causal && j > i ? -1e6 : q.reduce((s, v, d) => s + v * k[d], 0) / Math.sqrt(emb[0].length)));
    return softmax(scores, temp);
  }), [temp, causal]);
  return <VizFrame title="Scaled dot-product attention"
    note="Aᵢⱼ = softmaxⱼ(qᵢ·kⱼ/√dₖ). Lower temperature sharpens the distribution; causal masking sets future keys to −∞ before softmax.">
    <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-muted">
      <label className="flex items-center gap-2">temperature <input type="range" min="0.2" max="3" step="0.1" value={temp} onChange={(e) => setTemp(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{temp.toFixed(1)}</span></label>
      <button className={`chip ${causal ? "border-accent/50 text-accent" : ""}`} onClick={() => setCausal(!causal)}>causal mask {causal ? "on" : "off"}</button>
    </div>
    <div className="overflow-x-auto">
      <div className="grid min-w-[420px]" style={{ gridTemplateColumns: `64px repeat(${tokens.length}, 1fr)` }}>
        <div />
        {tokens.map((t) => <div key={t} className="p-1 text-center font-mono text-[10px] text-muted">{t}</div>)}
        {A.map((row, i) => <React.Fragment key={i}>
          <div className="py-2 pr-2 text-right font-mono text-[11px] text-slate-300">{tokens[i]}</div>
          {row.map((v, j) => <button key={j} onClick={() => setSel([i, j])}
            className="m-0.5 h-9 rounded text-[10px] font-mono transition-transform hover:scale-105"
            style={{ background: `rgba(34,211,238,${0.06 + v * 0.85})`, color: v > 0.45 ? "#04121f" : "#a5f3fc", outline: sel[0] === i && sel[1] === j ? "1px solid #e2e8f0" : undefined }}>
            {v.toFixed(2)}
          </button>)}
        </React.Fragment>)}
      </div>
    </div>
    <div className="mt-3 rounded-lg border border-line bg-panel2/60 p-3 font-mono text-[11px] text-muted">
      A<sub>{sel[0]},{sel[1]}</sub> = exp(s<sub>{sel[0]},{sel[1]}</sub>/τ) / Σⱼ exp(s<sub>{sel[0]},j</sub>/τ) = <span className="text-accent">{A[sel[0]][sel[1]].toFixed(4)}</span> · row sum = <span className="text-slate-200">{A[sel[0]].reduce((a, b) => a + b, 0).toFixed(4)}</span>
    </div>
  </VizFrame>;
}

/* ---------- Q-learning gridworld ---------- */
function QViz() {
  const size = 5;
  const [steps, setSteps] = useState(0);
  const [eps, setEps] = useState(0.2);
  const Q = useMemo(() => {
    const rng = mulberry(42);
    const q: number[][][] = Array.from({ length: size }, () => Array.from({ length: size }, () => [0, 0, 0, 0]));
    const acts = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let t = 0; t < steps; t++) {
      let x = 0, y = 0;
      for (let h = 0; h < 40 && (x !== size - 1 || y !== size - 1); h++) {
        const a = rng() < eps ? Math.floor(rng() * 4) : q[y][x].indexOf(Math.max(...q[y][x]));
        const [dx, dy] = acts[a];
        const nx = Math.max(0, Math.min(size - 1, x + dx)), ny = Math.max(0, Math.min(size - 1, y + dy));
        const r = nx === size - 1 && ny === size - 1 ? 1 : -0.04;
        q[y][x][a] += 0.2 * (r + 0.9 * Math.max(...q[ny][nx]) - q[y][x][a]);
        x = nx; y = ny;
      }
    }
    return q;
  }, [steps, eps]);
  const arrows = ["↑", "↓", "←", "→"];
  return <VizFrame title="Q-learning in a 5×5 gridworld"
    note="Q(s,a) ← Q(s,a) + α[r + γ maxₐ′Q(s′,a′) − Q(s,a)]. Each cell shows the greedy action and its value after n update steps.">
    <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-muted">
      <button className="btn-primary" onClick={() => setSteps((s) => s + 200)}>Run 200 episodes</button>
      <button className="btn" onClick={() => setSteps(0)}>Reset</button>
      <label className="flex items-center gap-2">ε <input type="range" min="0" max="0.8" step="0.05" value={eps} onChange={(e) => setEps(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{eps.toFixed(2)}</span></label>
      <span>episodes: <span className="font-mono text-slate-200">{steps}</span></span>
    </div>
    <div className="grid w-fit grid-cols-5 gap-1">
      {Q.flatMap((row, y) => row.map((vals, x) => {
        const best = vals.indexOf(Math.max(...vals));
        const done = x === size - 1 && y === size - 1;
        return <div key={`${x}-${y}`} className="flex h-14 w-14 flex-col items-center justify-center rounded border border-line bg-panel2 text-[11px] font-mono" style={{ background: done ? "rgba(52,211,153,.28)" : undefined }}>
          <span className="text-base text-accent">{done ? "★" : arrows[best]}</span><span className="text-[9px] text-muted">{vals[best].toFixed(2)}</span>
        </div>;
      }))}
    </div>
  </VizFrame>;
}

/* ---------- distributions and KL ---------- */
function DistViz() {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const xs = Array.from({ length: 121 }, (_, i) => -4 + i * (8 / 120));
  const p = xs.map((x) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI)));
  const q = xs.map((x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI));
  const dx = 8 / 120;
  const kl = p.reduce((s, v, i) => s + (v > 1e-12 ? v * Math.log(v / Math.max(q[i], 1e-12)) * dx : 0), 0);
  const path = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${20 + i * 3.6},${190 - Math.min(v, 0.5) * 340}`).join(" ");
  return <VizFrame title="Probability distributions and KL divergence"
    note="D_KL(p‖q) = ∫ p(x) log(p(x)/q(x)) dx ≥ 0, with equality iff p=q. Move μ and σ to see divergence grow.">
    <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-muted">
      <label className="flex items-center gap-2">μ <input type="range" min="-2" max="2" step="0.1" value={mu} onChange={(e) => setMu(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{mu.toFixed(1)}</span></label>
      <label className="flex items-center gap-2">σ <input type="range" min="0.3" max="2" step="0.05" value={sigma} onChange={(e) => setSigma(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{sigma.toFixed(2)}</span></label>
      <span className="font-mono">D_KL(p‖q) = <span className="text-accent">{kl.toFixed(4)}</span> nats</span>
    </div>
    <svg viewBox="0 0 460 210" className="w-full rounded-lg border border-line bg-[#080d18]">
      <line x1="20" y1="190" x2="450" y2="190" stroke="#334155" />
      <path d={path(q)} fill="none" stroke="#8b5cf6" strokeWidth="2" />
      <path d={path(p)} fill="none" stroke="#22d3ee" strokeWidth="2" />
    </svg>
    <div className="mt-2 flex gap-4 text-[10px] text-muted"><span className="text-[#8b5cf6]">— q = N(0,1)</span><span className="text-accent">— p = N(μ,σ²)</span></div>
  </VizFrame>;
}

/* ---------- backprop graph ---------- */
function BackpropViz() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const ab = a * b, s = Math.sin(a), y = ab + s;
  return <VizFrame title="Reverse-mode autodiff on y = a·b + sin(a)"
    note="Forward values (top) and reverse accumulated gradients (bottom). ∂y/∂a = b + cos(a); ∂y/∂b = a.">
    <div className="mb-3 flex gap-3 text-[11px] text-muted">
      <label>a <input type="range" min="-3" max="3" step="0.1" value={a} onChange={(e) => setA(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{a.toFixed(1)}</span></label>
      <label>b <input type="range" min="-3" max="3" step="0.1" value={b} onChange={(e) => setB(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{b.toFixed(1)}</span></label>
    </div>
    <svg viewBox="0 0 460 230" className="w-full rounded-lg border border-line bg-[#080d18] font-mono text-[10px]">
      {[[40, 60, "a", a.toFixed(2)], [40, 160, "b", b.toFixed(2)], [190, 60, "a·b", ab.toFixed(2)], [190, 160, "sin(a)", s.toFixed(2)], [350, 110, "y", y.toFixed(2)]].map(([x, yy, label, val]) => (
        <g key={String(label)}><rect x={Number(x)} y={Number(yy) - 20} width="72" height="40" rx="7" fill="#0f172a" stroke="#334155" /><text x={Number(x) + 36} y={Number(yy) - 4} textAnchor="middle" fill="#94a3b8">{label}</text><text x={Number(x) + 36} y={Number(yy) + 12} textAnchor="middle" fill="#e2e8f0">{val}</text></g>
      ))}
      {[[112, 60, 190, 60], [112, 160, 190, 160], [262, 60, 350, 110], [262, 160, 350, 110], [112, 60, 190, 160]].map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3f3f46" markerEnd="url(#ar)" />)}
      <defs><marker id="ar" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6" fill="#475569" /></marker></defs>
      <text x="30" y="215" fill="#22d3ee">∂y/∂a = b + cos(a) = {(b + Math.cos(a)).toFixed(3)}</text>
      <text x="250" y="215" fill="#94a3b8">∂y/∂b = a = {a.toFixed(3)}</text>
    </svg>
  </VizFrame>;
}

/* ---------- GPU memory ---------- */
function GpuViz() {
  const [paramsB, setParamsB] = useState(7);
  const [bytes, setBytes] = useState(2);
  const [batch, setBatch] = useState(8);
  const [opt, setOpt] = useState<"sgd" | "adam" | "adamw-8bit">("adam");
  const p = paramsB * 1e9 * bytes;
  const g = p;
  const states = opt === "sgd" ? 0 : opt === "adam" ? 2 * p : 0.25 * p;
  const act = batch * 1e6 * bytes * 12;
  const total = (p + g + states + act) / 1e9;
  const bars = [["Parameters", p / 1e9], ["Gradients", g / 1e9], ["Optimizer state", states / 1e9], ["Actuations (est.)", act / 1e9]];
  return <VizFrame title="GPU memory budget for training"
    note="Estimates weights + gradients + optimizer state + activation working space. Toggle precision and optimizer to see why 7B full fine-tuning needs 80GB-class accelerators.">
    <div className="mb-3 flex flex-wrap gap-3 text-[11px] text-muted">
      <label>params <input type="range" min="0.1" max="70" step="0.1" value={paramsB} onChange={(e) => setParamsB(+e.target.value)} className="w-24" /><span className="font-mono text-slate-300">{paramsB}B</span></label>
      <label>bytes/param <select className="input w-20 py-1" value={bytes} onChange={(e) => setBytes(+e.target.value)}><option value={4}>4</option><option value={2}>2</option><option value={1}>1</option></select></label>
      <label>optimizer <select className="input w-28 py-1" value={opt} onChange={(e) => setOpt(e.target.value as typeof opt)}><option value="sgd">SGD</option><option value="adam">Adam fp32</option><option value="adamw-8bit">AdamW 8-bit</option></select></label>
    </div>
    <div className="space-y-2">
      {bars.map(([label, v]) => <div key={String(label)}><div className="mb-1 flex justify-between text-[11px]"><span className="text-muted">{label}</span><span className="font-mono text-slate-300">{Number(v).toFixed(2)} GB</span></div><div className="h-3 rounded bg-panel2"><div className="h-3 rounded bg-accent2/70" style={{ width: `${Math.min(100, Number(v) / Math.max(total, 1) * 100)}%` }} /></div></div>)}
    </div>
    <div className="mt-4 rounded-lg border border-warn/30 bg-warn/5 p-3 text-xs text-warn">Estimated total: <span className="font-mono">{total.toFixed(1)} GB</span> — excluding fragmentation, CUDA context and communication buffers.</div>
  </VizFrame>;
}

function VizFrame({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return <div className="card overflow-hidden">
    <div className="border-b border-line px-5 py-3"><div className="text-[13px] font-semibold text-slate-100">{title}</div><div className="mt-1 text-[11px] leading-5 text-muted">{note}</div></div>
    <div className="p-5">{children}</div>
  </div>;
}

const MAP: Record<string, () => React.JSX.Element> = {
  descent: DescentViz, attention: AttentionViz, ql: QViz, distributions: DistViz, backprop: BackpropViz, gpu: GpuViz,
};

export function Visualizer({ kind }: { kind: string }) {
  const C = MAP[kind];
  return C ? <C /> : null;
}

export function VisualizerGallery() {
  return <div className="space-y-6">
    <DescentViz /><AttentionViz /><BackpropViz /><QViz /><DistViz /><GpuViz />
  </div>;
}
