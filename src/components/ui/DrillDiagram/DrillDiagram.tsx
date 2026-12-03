"use client";

// Static drill diagram (PF BookStatic style): the pitch with equipment, every
// player at the start position and the whole movement drawn as arrows. Used
// as the card thumbnail in the drill library.

import { useId } from "react";
import PitchBackground, { type PitchVariant } from "../Pitch/PitchBackground";
import { SoccerBall } from "../Pitch/TacticShapes";
import { FieldMark, pfSceneOf } from "../DrillAnimation/DrillAnimation";
import { BookStatic } from "../PFScene/PFBook";
import type { DrillAnimationData } from "@/store/drills/drillsSlice";

type Actor = {
  id: string;
  kind?: string;
  color?: string;
  num?: number | string;
  size?: number;
  path: [number, number][];
};

const polyLen = (pts: [number, number][]) => {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
};

export default function DrillDiagram({ animation, className }: { animation: DrillAnimationData; className?: string }) {
  const pfScene = pfSceneOf(animation);
  if (pfScene) return <BookStatic scene={pfScene} className={className} />;
  return <LegacyDiagram animation={animation} className={className} />;
}

function LegacyDiagram({ animation, className }: { animation: DrillAnimationData; className?: string }) {
  const mid = "dg" + useId().replace(/:/g, "");
  const W = animation.width ?? 200;
  const H = animation.height ?? 110;
  const actors = ((animation.actors ?? []) as Actor[]).filter((a) => a.path?.length);
  const ballIds = new Set(animation.ball ?? []);
  const isBall = (a: Actor) => a.kind === "ball" || ballIds.has(a.id);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-hidden="true">
      <defs>
        <marker id={`${mid}w`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#fff" />
        </marker>
        {/* FieldMark lines reference this shared id */}
        <marker id="df-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="context-stroke" />
        </marker>
      </defs>

      <PitchBackground w={W} h={H} variant={(animation.variant as PitchVariant) ?? "full"} />

      {(animation.field ?? []).map((it, i) => (
        <FieldMark key={i} item={it} />
      ))}

      {/* whole movement as arrows: players dashed, the ball solid */}
      {actors.map((a) => {
        if (a.path.length < 2 || polyLen(a.path) < 2) return null;
        return (
          <polyline
            key={`t-${a.id}`}
            points={a.path.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#fff"
            strokeOpacity={isBall(a) ? 0.95 : 0.75}
            strokeWidth={isBall(a) ? 0.9 : 0.65}
            strokeDasharray={isBall(a) ? undefined : "2.2 1.7"}
            markerEnd={`url(#${mid}w)`}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}

      {actors.map((a) => {
        const [x, y] = a.path[0];
        if (isBall(a)) return <SoccerBall key={a.id} x={x} y={y} r={2.6 * (a.size ?? 1)} />;
        return (
          <g key={a.id}>
            <circle cx={x} cy={y} r={4.4 * (a.size ?? 1)} fill={a.color ?? "#D9342B"} stroke="#fff" strokeWidth={1.1} />
            {a.num != null && (
              <text x={x} y={y} dy={1.9} fontSize={5} fontWeight={800} fill="#fff" textAnchor="middle">
                {a.num}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
