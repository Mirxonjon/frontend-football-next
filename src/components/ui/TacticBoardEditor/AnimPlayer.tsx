"use client";

// PF-style animation mode for the tactic board (port of Pro Football's
// AnimatedPitch BookPlayer, adapted to our Board model): each step's arrows
// fade in first, then players and the ball move — longer moves get more time.
// Controls: ⏮ prev · ❚❚/▶ · ⏭ next · ↺ replay · ½× slow. Loops at the end.

import { useEffect, useRef, useState } from "react";
import PitchBackground, { type PitchVariant } from "../Pitch/PitchBackground";
import { EquipGlyph, SoccerBall, type EquipType } from "../Pitch/TacticShapes";
import s from "./TacticBoardEditor.module.scss";

type Actor = { id: string; kind: "player" | "ball"; color: string; num?: number | string; size: number; frames: [number, number][] };
type FieldItem = { id: string; type: EquipType; x: number; y: number; color: string; size?: number };
type TextItem = { id: string; x: number; y: number; text: string };
type LineStyle = "run" | "pass" | "shot" | "lob";
type Line = { id: string; style: LineStyle; color: string; x1: number; y1: number; x2: number; y2: number };
export type AnimBoard = {
  actors: Actor[];
  field: FieldItem[];
  texts: TextItem[];
  lines: Line[];
  stepCount: number;
  variant: PitchVariant;
};

const W = 200;
const H = 110;

// ── PF timing (AnimatedPitch.tsx): START pad, arrows PRE, move, HOLD, END ──
const START = 1.2, PRE = 1.0, HOLD = 0.7, END = 3.0;

const dist = (a: [number, number], b: [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const fAt = (a: Actor, i: number) => a.frames[Math.min(i, a.frames.length - 1)];

/** How busy step k is: the longest move, how many players and balls move. */
function load(b: AnimBoard, k: number) {
  let far = 0, movers = 0, balls = 0;
  for (const a of b.actors) {
    const L = dist(fAt(a, k), fAt(a, k + 1));
    if (a.kind === "ball") {
      if (L > 1.5) { balls++; far = Math.max(far, L / 1.6); }
    } else {
      if (L > 1.5) movers++;
      far = Math.max(far, L);
    }
  }
  return { far, movers, balls };
}

function timing(b: AnimBoard, slow: boolean) {
  const base = Math.max(2.0, 1.15 * 1.8);
  const moves = b.stepCount - 1;
  const pres: number[] = [], movs: number[] = [], starts: number[] = [];
  let t = START;
  for (let k = 0; k < moves; k++) {
    const { far, movers, balls } = load(b, k);
    const still = far < 1.5 && balls === 0;
    const mv = base * (still ? 0.55 : Math.min(2.2, Math.max(1, far / 45))) * (slow ? 1.8 : 1);
    const pr = PRE * (1 + Math.min(0.7, Math.max(0, movers - 3) * 0.1 + Math.max(0, balls - 1) * 0.25)) * (slow ? 1.4 : 1);
    starts.push(t);
    pres.push(pr);
    movs.push(mv);
    t += pr + mv + HOLD;
  }
  return { pres, movs, starts, moves, total: t + END };
}

/** Where the animation is at second sec: frame time t, arrow step and its opacity. */
function at(b: AnimBoard, sec: number, slow: boolean) {
  const { pres, movs, starts, moves } = timing(b, slow);
  if (sec < START) return { t: 0, step: 0, op: 0, k: -1 };
  let k = 0;
  while (k < moves && sec >= starts[k] + pres[k] + movs[k] + HOLD) k++;
  if (k >= moves) return { t: moves, step: moves, op: 0, k: moves };
  const r = sec - starts[k], pre = pres[k], move = movs[k];
  if (r < pre) return { t: k, step: k, op: r / pre, k };
  if (r < pre + move) return { t: k + (r - pre) / move, step: k, op: 1, k };
  return { t: k + 1, step: k, op: 1, k };
}

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const posAt = (a: Actor, t: number): [number, number] => {
  const i = Math.floor(t), f = t - i;
  const p0 = fAt(a, i), p1 = fAt(a, i + 1);
  return [lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f)];
};

const LINE_DASH: Record<LineStyle, string | undefined> = {
  run: "2.6 1.8",
  pass: undefined,
  shot: "0.4 1.6",
  lob: undefined,
};

/** Arrows of one step (auto-built from the actors' movement). */
function StepArrows({ b, k, opacity, marker }: { b: AnimBoard; k: number; opacity: number; marker: string }) {
  if (k < 0 || k >= b.stepCount - 1 || opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {b.actors.map((a) => {
        const p0 = fAt(a, k), p1 = fAt(a, k + 1);
        if (dist(p0, p1) <= 1.5) return null;
        return (
          <line
            key={`ar-${a.id}`}
            x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]}
            stroke="#fff"
            strokeOpacity={a.kind === "ball" ? 0.95 : 0.8}
            strokeWidth={a.kind === "ball" ? 0.9 : 0.7}
            strokeDasharray={a.kind === "ball" ? undefined : "2.4 1.8"}
            markerEnd={`url(#${marker})`}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

export default function AnimPlayer({
  board,
  t,
}: {
  board: AnimBoard;
  t: (uz: string, ru: string) => string;
}) {
  const [playing, setPlaying] = useState(true);
  const [slow, setSlow] = useState(false);
  const [sec, setSec] = useState(0);
  const secRef = useRef(0);
  const { pres, movs, starts, moves, total } = timing(board, slow);

  useEffect(() => {
    secRef.current = 0;
    setSec(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.stepCount]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let next = secRef.current + dt;
      if (next > total) next = 0; // PF loops
      secRef.current = next;
      setSec(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  const go = (v: number) => {
    secRef.current = v;
    setSec(v);
  };
  const pos = at(board, sec, slow);
  /** jump to the end of step k (paused): the move done, its arrows visible */
  const toStep = (k: number) => {
    setPlaying(false);
    go(k < 0 ? 0 : starts[k] + pres[k] + movs[k] + 0.01);
  };
  const shown = pos.k < 0 ? 0 : Math.min(pos.k + 1, moves);
  const done = pos.k < 0 ? 0 : pos.k >= moves ? moves : pos.t >= pos.k + 1 ? pos.k + 1 : pos.k;

  // Auto caption for the current step (PF narrates from the book; we summarise)
  const caption = (() => {
    if (pos.k < 0) return t("Boshlang'ich holat", "Исходное положение");
    if (pos.k >= moves) return t("Yakuniy holat", "Финальное положение");
    const { far, movers, balls } = load(board, pos.k);
    if (far < 1.5 && balls === 0)
      return t(
        "Hamma joyida turadi: to'xtash, keyin harakat davom etadi.",
        "Все на местах: пауза, затем движение продолжается."
      );
    const parts: string[] = [];
    if (movers > 0) parts.push(`${movers} ${t("o'yinchi harakatlanadi", "игрок(а) двигаются")}`);
    if (balls > 0) parts.push(t("to'p uzatiladi", "мяч передаётся"));
    return parts.join(" · ");
  })();

  const ballIds = new Set(board.actors.filter((a) => a.kind === "ball").map((a) => a.id));

  return (
    <div className={s.animWrap}>
      <div className={s.animPitch}>
        <svg viewBox={`0 0 ${W} ${H}`} className={s.animSvg}>
          <defs>
            <marker id="apArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto">
              <path d="M0 0L10 5L0 10Z" fill="#fff" />
            </marker>
          </defs>
          <PitchBackground w={W} h={H} variant={board.variant} />

          {/* coach annotations stay visible */}
          {board.lines.map((l) => (
            <line
              key={l.id}
              x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
              stroke={l.color}
              strokeOpacity={0.85}
              strokeWidth={l.style === "shot" ? 1.1 : 0.8}
              strokeDasharray={LINE_DASH[l.style]}
              markerEnd="url(#apArrow)"
              strokeLinecap="round"
            />
          ))}
          {board.field.map((f) => (
            <EquipGlyph key={f.id} type={f.type} color={f.color} x={f.x} y={f.y} s={f.size ?? 1} />
          ))}
          {board.texts.map((tx) => (
            <text key={tx.id} x={tx.x} y={tx.y} className={s.boardText}>{tx.text}</text>
          ))}

          {/* previous step arrows stay as a faint trace (PF) */}
          <StepArrows b={board} k={pos.step - 1} opacity={0.18} marker="apArrow" />
          <StepArrows b={board} k={pos.step} opacity={pos.op} marker="apArrow" />

          {/* ghosts where the movers started this step */}
          {pos.k >= 0 && pos.k < moves &&
            board.actors.map((a) => {
              if (a.kind !== "player") return null;
              const p0 = fAt(a, pos.k), p1 = fAt(a, pos.k + 1);
              if (dist(p0, p1) <= 1.5) return null;
              return <circle key={`gh-${a.id}`} cx={p0[0]} cy={p0[1]} r={4.4 * a.size} fill={a.color} opacity={0.28} />;
            })}

          {/* ball trail while it travels */}
          {pos.k >= 0 && pos.k < moves && pos.t > pos.k && pos.t < pos.k + 1 &&
            board.actors.map((a) => {
              if (!ballIds.has(a.id)) return null;
              const p0 = fAt(a, pos.k);
              const cur = posAt(a, pos.t);
              if (dist(p0, fAt(a, pos.k + 1)) <= 1.5) return null;
              return <line key={`tr-${a.id}`} x1={p0[0]} y1={p0[1]} x2={cur[0]} y2={cur[1]} stroke="#fff" strokeOpacity={0.6} strokeWidth={0.8} strokeLinecap="round" />;
            })}

          {/* actors at the interpolated positions */}
          {board.actors.map((a) => {
            const [x, y] = posAt(a, pos.t);
            if (a.kind === "ball") return <SoccerBall key={a.id} x={x} y={y} r={2.6 * a.size} />;
            return (
              <g key={a.id}>
                <circle cx={x} cy={y} r={4.4 * a.size} fill={a.color} stroke="#fff" strokeWidth={1.1} />
                {a.num != null && (
                  <text x={x} y={y} dy={1.9} fontSize={5} fontWeight={800} fill="#fff" textAnchor="middle">{a.num}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className={s.animStep} aria-live="polite">
        {pos.k < 0
          ? t("Boshlang'ich holat", "Исходное положение")
          : pos.k >= moves
            ? t("Yakuniy holat", "Финальное положение")
            : `${t("Qadam", "Шаг")} ${shown} / ${moves}`}
      </div>
      <div className={s.animCap} aria-live="polite">{caption}</div>
      <div className={s.animBarLine}>
        <i style={{ width: `${Math.min(100, (sec / total) * 100)}%` }} />
      </div>
      <div className={s.animCtl}>
        <button type="button" onClick={() => toStep(done - 2)} disabled={pos.k < 0} aria-label={t("Oldingi qadam", "Пред. шаг")}>⏮</button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? t("Pauza", "Пауза") : t("Davom", "Играть")}>
          {playing ? "❚❚" : "▶"}
        </button>
        <button type="button" onClick={() => toStep(Math.min(done, moves - 1))} disabled={done >= moves} aria-label={t("Keyingi qadam", "След. шаг")}>⏭</button>
        <button type="button" onClick={() => { go(0); setPlaying(true); }} aria-label={t("Boshidan", "Сначала")}>↺</button>
        <button type="button" className={slow ? s.animOn : undefined} onClick={() => { const f = sec / total; setSlow(!slow); go(f * timing(board, !slow).total); }} aria-label={t("Sekin", "Медленно")}>
          ½×
        </button>
      </div>
    </div>
  );
}
