"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type {
  AnimActor,
  AnimFieldItem,
  DrillAnimationData,
} from "../../../store/drills/drillsSlice";
import PitchBackground from "../Pitch/PitchBackground";
import { EquipGlyph, SoccerBall, type EquipType } from "../Pitch/TacticShapes";
import PFPlayer from "../PFScene/PFPlayer";
import type { BookScene } from "@/lib/pf/scene";
import s from "./DrillAnimation.module.scss";

/** PF import v2 sahnasi bormi — bo'lsa kitob dvigateli bilan ijro etiladi. */
export const pfSceneOf = (anim?: DrillAnimationData | null): BookScene | null => {
  const sc = anim?.format === "pf" ? (anim.scene as BookScene | undefined) : undefined;
  return sc && Array.isArray(sc.players) && sc.players.length ? sc : null;
};

// Base milliseconds per keyframe transition at 1x speed.
const STEP_MS = 950;

const TEAM_COLORS: Record<string, string> = {
  a: "#1F6B4A",
  b: "#C0392B",
  home: "#1F6B4A",
  away: "#C0392B",
};

type Props = {
  animation?: DrillAnimationData | null;
  autoPlay?: boolean;
  controls?: boolean;
  /** Max rendered height in px; width follows the pitch aspect ratio. */
  maxHeight?: number;
};

function pointAt(path: [number, number][] | undefined, t: number): [number, number] | null {
  if (!path || path.length === 0) return null;
  if (path.length === 1) return path[0];
  const clamped = Math.max(0, Math.min(t, path.length - 1));
  const i = Math.floor(clamped);
  if (i >= path.length - 1) return path[path.length - 1];
  const f = clamped - i;
  const [ax, ay] = path[i];
  const [bx, by] = path[i + 1];
  return [ax + (bx - ax) * f, ay + (by - ay) * f];
}

function actorColor(actor: AnimActor): string {
  if (actor.color) return actor.color;
  return TEAM_COLORS[actor.id?.[0] ?? ""] ?? "#1F6B4A";
}

export default function DrillAnimation({
  animation,
  autoPlay = true,
  controls = true,
  maxHeight = 360,
}: Props) {
  // PF sahnasi: qadam-baqadam kitob animatsiyasi (strelkalar, izoh, halqalar).
  const pfScene = pfSceneOf(animation);
  if (pfScene) {
    return <PFPlayer scene={pfScene} autoPlay={autoPlay} maxHeight={maxHeight} />;
  }
  return (
    <LegacyAnimation animation={animation} autoPlay={autoPlay} controls={controls} maxHeight={maxHeight} />
  );
}

// Eski (admin muharriri) flat-path formatining pleyeri — o'zgarishsiz qoladi.
function LegacyAnimation({ animation, autoPlay = true, controls = true, maxHeight = 360 }: Props) {
  const W = animation?.width ?? 200;
  const H = animation?.height ?? 110;

  const actors = useMemo<AnimActor[]>(() => animation?.actors ?? [], [animation]);
  const field = useMemo<AnimFieldItem[]>(() => animation?.field ?? [], [animation]);

  // Highest keyframe index across all actors (actors with shorter paths hold
  // their final position).
  const maxStep = useMemo(() => {
    const fromActors = actors.reduce(
      (m, a) => Math.max(m, (a.path?.length ?? 1) - 1),
      0
    );
    return Math.max(fromActors, (animation?.steps ?? 1) - 1, 0);
  }, [actors, animation]);

  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(autoPlay && maxStep > 0);
  const [speed, setSpeed] = useState(1);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  // Reset when the animation payload changes.
  useEffect(() => {
    setT(0);
    setPlaying(autoPlay && maxStep > 0);
  }, [animation, autoPlay, maxStep]);

  useEffect(() => {
    if (!playing) return;
    const loop = (ts: number) => {
      if (lastRef.current == null) lastRef.current = ts;
      const dt = ts - lastRef.current;
      lastRef.current = ts;
      setT((prev) => {
        const next = prev + (dt / STEP_MS) * speed;
        if (next >= maxStep) {
          setPlaying(false);
          return maxStep;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
    };
  }, [playing, speed, maxStep]);

  const togglePlay = () => {
    if (t >= maxStep) {
      setT(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const restart = () => {
    setT(0);
    setPlaying(true);
  };

  if (!animation || actors.length === 0) {
    return (
      <div className={s.empty} style={{ maxHeight }}>
        Animatsiya yo&apos;q
      </div>
    );
  }

  return (
    <div className={s.wrap}>
      <div
        className={s.stage}
        style={{ maxHeight, aspectRatio: `${W} / ${H}` }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={s.svg}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <marker
              id="df-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>

          {/* Pitch */}
          <PitchBackground w={W} h={H} />

          {/* Static field furniture */}
          {field.map((it, i) => (
            <FieldMark key={i} item={it} />
          ))}

          {/* Planned movement paths (faint) + direction arrow */}
          {actors.map((a) => {
            if (!a.path || a.path.length < 2) return null;
            const isBall = a.kind === "ball";
            const d = a.path.map((p) => p.join(",")).join(" ");
            return (
              <polyline
                key={`path-${a.id}`}
                points={d}
                className={isBall ? s.ballPath : s.runPath}
                markerEnd="url(#df-arrow)"
              />
            );
          })}

          {/* Moving tokens */}
          {actors.map((a) => {
            const pos = pointAt(a.path, t);
            if (!pos) return null;
            const [x, y] = pos;
            if (a.kind === "ball") {
              return <SoccerBall key={a.id} x={x} y={y} r={2.6} />;
            }
            return (
              <g key={a.id}>
                <circle cx={x} cy={y} r={4.4} fill={actorColor(a)} className={s.player} />
                {a.num != null && (
                  <text x={x} y={y} className={s.playerNum} dy="1.4">
                    {a.num}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {controls && maxStep > 0 && (
        <div className={s.controls}>
          <button type="button" className={s.btn} onClick={togglePlay}>
            {t >= maxStep ? "↻" : playing ? "❚❚" : "►"}
          </button>
          <button type="button" className={s.btn} onClick={restart} aria-label="restart">
            ⟲
          </button>
          <input
            type="range"
            min={0}
            max={maxStep}
            step={0.01}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
            className={s.scrub}
          />
          <div className={s.speeds}>
            {[0.5, 1, 1.5].map((sp) => (
              <button
                key={sp}
                type="button"
                className={`${s.speedBtn} ${speed === sp ? s.speedActive : ""}`}
                onClick={() => setSpeed(sp)}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function FieldMark({ item }: { item: AnimFieldItem }) {
  const x = item.x ?? 0;
  const y = item.y ?? 0;
  const color = item.color ?? "#f39c12";
  const anyItem = item as { style?: string; text?: string; size?: number };

  if (item.type === "line") {
    const x2 = item.x2 ?? x;
    const y2 = item.y2 ?? y;
    const style = anyItem.style;
    if (style) {
      const lc = (item as { color?: string }).color ?? "#fff";
      const dash = style === "run" ? undefined : style === "shot" ? "1 1.6" : style === "lob" ? "3 2" : "2.4 1.8";
      if (style === "lob") {
        const mx = (x + x2) / 2;
        const my = (y + y2) / 2 - Math.hypot(x2 - x, y2 - y) * 0.22;
        return <path d={`M ${x},${y} Q ${mx},${my} ${x2},${y2}`} fill="none" stroke={lc} strokeWidth={0.9} strokeDasharray={dash} markerEnd="url(#df-arrow)" />;
      }
      return <line x1={x} y1={y} x2={x2} y2={y2} stroke={lc} strokeWidth={0.9} strokeDasharray={dash} markerEnd="url(#df-arrow)" />;
    }
    return <line x1={x} y1={y} x2={x2} y2={y2} stroke={color} strokeWidth={0.8} />;
  }

  if (item.type === "text") {
    return (
      <text x={x} y={y} fontSize={4} fill="#fff" textAnchor="middle" style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,.5)", strokeWidth: 0.6 }}>
        {anyItem.text ?? ""}
      </text>
    );
  }

  // All other types are equipment glyphs (cone/disc/mannequin/pole/hurdle/…).
  return <EquipGlyph type={item.type as EquipType} color={color} x={x} y={y} s={anyItem.size ?? 1} />;
}
