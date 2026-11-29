"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { PageHeader, Stat } from "@/components/ui";
import { Button, Badge } from "@/components/ui/shadcn";
import { MOTION_COMPOSITIONS } from "@/motion/compositions";
import { cn } from "@/lib/utils";

const Player = dynamic(() => import("@remotion/player").then((m) => m.Player as React.ComponentType<Record<string, unknown>>), { ssr: false });

export default function MotionPage() {
  const [active, setActive] = useState(0);
  const comp = MOTION_COMPOSITIONS[active];
  return (
    <div>
      <PageHeader eyebrow="Motion lab" title="Frame-driven animation, built with Remotion patterns"
        description="Every animation here is driven by useCurrentFrame + interpolate with bezier/spring easing and individual scale/translate/rotate properties — the patterns from the remotion-dev/skills repository. No CSS keyframe shortcuts."
        aside={<div className="flex items-center gap-2"><Sparkles size={15} className="text-muted-foreground" /><Badge variant="secondary">4 compositions</Badge></div>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Compositions" value={MOTION_COMPOSITIONS.length} hint="editable React markup" />
        <Stat label="Easing" value="spring + bezier" hint="frame-driven, not CSS" />
        <Stat label="Concepts animated" value="39" hint="one bar per section" />
        <Stat label="Papers animated" value="1,987" hint="streamed reading path" />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {MOTION_COMPOSITIONS.map((c, i) => <Button key={c.id} size="sm" variant={i === active ? "accent" : "outline"} onClick={() => setActive(i)}>{c.title}</Button>)}
      </div>

      <div className="card mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          <div><div className="text-sm font-semibold text-foreground">{comp.title}</div><div className="mt-1 text-[11px] text-muted-foreground">{comp.description}</div></div>
          <Badge variant="secondary">{comp.duration} frames · 30 fps</Badge>
        </div>
        <div className="bg-white p-4">
          <div className="mx-auto max-w-3xl overflow-hidden rounded-md border border-border" style={{ width: "100%", aspectRatio: "800 / 500" }}>
            <Player
              component={comp.component}
              durationInFrames={comp.duration}
              compositionWidth={800}
              compositionHeight={500}
              fps={30}
              controls
              autoPlay
              loop
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        </div>
      </div>

      <div className="card mt-5 p-5 text-[12px] leading-6 text-muted-foreground">
        Motion primitives used: <code className="rounded bg-secondary px-1">useCurrentFrame()</code>, <code className="rounded bg-secondary px-1">interpolate()</code> with clamped ranges, <code className="rounded bg-secondary px-1">Easing.spring()</code> for physical pushes, <code className="rounded bg-secondary px-1">Easing.bezier(0.16, 1, 0.3, 1)</code> for editorial reveals, and individual <code className="rounded bg-secondary px-1">scale / translate / rotate</code> style properties instead of transform strings.
      </div>
    </div>
  );
}
