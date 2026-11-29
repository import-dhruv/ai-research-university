"use client";

import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const INK = "#0a0a0a";
const MUTED = "#666666";
const LINE = "#d4d4d4";
const SURFACE = "#f5f5f5";

const spring = () => Easing.spring({ damping: 200 });
const bezier = () => Easing.bezier(0.16, 1, 0.3, 1);

function Label({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        opacity: interpolate(frame, [delay, delay + 0.4 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() }),
        translate: interpolate(frame, [delay, delay + 0.5 * fps], ["0px 14px", "0px 0px"], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() }),
        fontFamily: "monospace",
        fontSize: 18,
        letterSpacing: 2,
        color: MUTED,
        textTransform: "uppercase",
      }}
    >
      {children}
    </div>
  );
}

/** 39 bars rising with staggered spring easing — one per concept section. */
export const ConceptCascade: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#ffffff", padding: 70, color: INK, fontFamily: "sans-serif" }}>
      <Label delay={2}>39-section concept page</Label>
      <div style={{ marginTop: 26, fontSize: 46, fontWeight: 700 }}>Derive. Implement. Verify.</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 230, marginTop: 46 }}>
        {Array.from({ length: 39 }, (_, i) => {
          const start = i * 2.2;
          const h = interpolate(frame, [start, start + 0.55 * fps], [0, 70 + ((i * 17) % 130)], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: spring(),
          });
          return <div key={i} style={{ width: 16, height: Math.max(0, h), background: i % 5 === 0 ? INK : "#9a9a9a", borderRadius: 4 }} />;
        })}
      </div>
      <div style={{ marginTop: 28, fontFamily: "monospace", fontSize: 18, color: MUTED }}>
        opacity / translate / scale — driven by useCurrentFrame + interpolate
      </div>
    </AbsoluteFill>
  );
};

/** Paper tiles streaming in with bezier easing and a shared rhythm. */
export const PaperStream: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = ["Attention Is All You Need", "Deep RL", "DDPM", "Scaling Laws", "Mechanistic Interpretability", "Evals"];
  return (
    <AbsoluteFill style={{ background: "#ffffff", padding: 70, color: INK, fontFamily: "sans-serif" }}>
      <Label delay={2}>1,987 papers · 70 reading sequences</Label>
      <div style={{ marginTop: 24, fontSize: 44, fontWeight: 700 }}>Read one paper at a time.</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 38 }}>
        {items.map((title, i) => {
          const start = i * 7;
          const opacity = interpolate(frame, [start, start + 0.4 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() });
          const x = interpolate(frame, [start, start + 0.5 * fps], ["-60px 0px", "0px 0px"], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() });
          return (
            <div key={title} style={{
              opacity, translate: x, border: `1px solid ${LINE}`, borderRadius: 10,
              padding: "14px 18px", fontSize: 22, background: SURFACE,
            }}>
              <span style={{ fontFamily: "monospace", color: MUTED, marginRight: 16 }}>{String(i + 1).padStart(2, "0")}</span>
              {title}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Progress ring with spring scale and rotating satellites. */
export const MasteryPulse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, 2.6 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() });
  const scale = interpolate(frame, [0, 0.8 * fps], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: spring(), output: "perceptual-scale" as never });
  const radius = 110;
  const circ = 2 * Math.PI * radius;
  return (
    <AbsoluteFill style={{ background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: "sans-serif", color: INK }}>
      <Label delay={2}>Mastery engine</Label>
      <div style={{ marginTop: 30, scale, width: 280, height: 280 }}>
        <svg viewBox="0 0 280 280" width={280} height={280}>
          <circle cx="140" cy="140" r={radius} fill="none" stroke={LINE} strokeWidth="14" />
          <circle cx="140" cy="140" r={radius} fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} transform="rotate(-90 140 140)" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (frame / fps) * 0.7 + (i / 8) * Math.PI * 2;
            return <circle key={i} cx={140 + 150 * Math.cos(a)} cy={140 + 150 * Math.sin(a)} r={i % 2 ? 4 : 6} fill={i % 2 ? "#999" : INK} />;
          })}
        </svg>
      </div>
      <div style={{ marginTop: 24, fontFamily: "monospace", fontSize: 20 }}>{Math.round(progress * 100)}% evidenced</div>
    </AbsoluteFill>
  );
};

/** Animated dependency graph with edges drawn by dash offset. */
export const GraphReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    return { x: 400 + 210 * Math.cos(a), y: 250 + 170 * Math.sin(a) };
  });
  return (
    <AbsoluteFill style={{ background: "#ffffff", padding: 40, fontFamily: "sans-serif", color: INK }}>
      <Label delay={2}>Knowledge graph</Label>
      <svg viewBox="0 0 800 500" width="100%" height="420">
        {nodes.map((n, i) => {
          const next = nodes[(i + 3) % nodes.length];
          const dash = interpolate(frame, [i * 4, i * 4 + 0.7 * fps], [0, 900], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: bezier() });
          return <line key={`e${i}`} x1={n.x} y1={n.y} x2={next.x} y2={next.y} stroke={i % 3 === 0 ? INK : "#b5b5b5"} strokeWidth={i % 3 === 0 ? 2 : 1}
            strokeDasharray={dash} strokeDashoffset={900 - dash} />;
        })}
        {nodes.map((n, i) => {
          const s = interpolate(frame, [i * 3, i * 3 + 0.4 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: spring() });
          return <circle key={`n${i}`} cx={n.x} cy={n.y} r={9 * s} fill={i % 4 === 0 ? INK : "#8a8a8a"} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const MOTION_COMPOSITIONS = [
  { id: "ConceptCascade", title: "Concept Cascade", component: ConceptCascade, duration: 150, description: "39 rising bars, one per concept section — staggered spring motion." },
  { id: "PaperStream", title: "Paper Stream", component: PaperStream, duration: 180, description: "Paper tiles slide in with cubic-bezier easing." },
  { id: "MasteryPulse", title: "Mastery Pulse", component: MasteryPulse, duration: 150, description: "Progress ring with spring scale and orbiting satellites." },
  { id: "GraphReveal", title: "Graph Reveal", component: GraphReveal, duration: 160, description: "Dependency edges draw themselves, then nodes pop in." },
] as const;
