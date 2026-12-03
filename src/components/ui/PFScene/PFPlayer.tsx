"use client";

// Pro Football AnimatedPitch/BookPlayer porti: qadam-baqadam animatsiya.
// Har qadamning strelkalari avval ko'rinadi (pre), keyin o'yinchilar va to'p
// harakatlanadi (move), so'ng qisqa pauza (HOLD). Qadam yorlig'i "Qadam N/M",
// pastda sahnadan avtomatik hosil qilingan izoh (narrate) ko'rsatiladi.

import { useEffect, useMemo, useRef, useState } from "react";
import { ballAt, bookSteps, route, tracks, type BookScene } from "@/lib/pf/scene";
import { narrate, type Lang } from "@/lib/pf/narrate";
import { BookFrame } from "./PFBook";
import { useAppSelector } from "@/store/config-store";
import s from "./PFScene.module.scss";

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ---------- timeline of a book animation (seconds) ----------
const START = 1.2,
  PRE = 1.0,
  HOLD = 0.7,
  END = 3.0;

const len2 = (pts: number[][]) => {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
};

/** How busy step k is: the longest run or pass, how many players and balls move. */
function load(sc: BookScene, k: number) {
  let far = 0,
    movers = 0,
    balls = 0;
  for (const p of sc.players) {
    const L = len2(route(sc, p, k));
    if (L > 1.5 && !p.quiet) movers++;
    far = Math.max(far, L);
  }
  for (const tr of tracks(sc)) {
    const a = tr[k],
      b = tr[Math.min(k + 1, sc.steps - 1)];
    if (a === b) continue;
    const pa = ballAt(sc, tr, k),
      pb = ballAt(sc, tr, k + 1);
    if (pa && pb) {
      balls++;
      far = Math.max(far, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 1.6);
    }
  }
  return { far, movers, balls };
}

export function timing(sc: BookScene, slow: boolean) {
  const base = Math.max(2.0, (sc.speed ?? 1.15) * 1.8);
  const moves = sc.steps - 1;
  const pres: number[] = [],
    movs: number[] = [],
    starts: number[] = [];
  let t = START;
  for (let k = 0; k < moves; k++) {
    const { far, movers, balls } = load(sc, k);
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

/** Where the animation is at second s: frame time t, the current step and its arrows' opacity. */
export function at(sc: BookScene, sec: number, slow: boolean) {
  const { pres, movs, starts, moves } = timing(sc, slow);
  if (sec < START) return { t: 0, step: 0, op: 0, k: -1 };
  let k = 0;
  while (k < moves && sec >= starts[k] + pres[k] + movs[k] + HOLD) k++;
  if (k >= moves) return { t: moves, step: moves, op: 0, k: moves };
  const r = sec - starts[k],
    pre = pres[k],
    move = movs[k];
  if (r < pre) return { t: k, step: k, op: r / pre, k };
  if (r < pre + move) return { t: k + (r - pre) / move, step: k, op: 1, k };
  return { t: k + 1, step: k, op: 1, k };
}

const L = {
  ready: ["Boshlang'ich holat", "Исходное положение"],
  finalPos: ["Yakuniy holat", "Финальное положение"],
  stepN: ["Qadam", "Шаг"],
  cont: ["Davomi", "Продолжение"],
  prevStep: ["Oldingi qadam", "Предыдущий шаг"],
  nextStep: ["Keyingi qadam", "Следующий шаг"],
  pause: ["Pauza", "Пауза"],
  play: ["Ijro", "Воспроизвести"],
  replay: ["Qaytadan", "Сначала"],
  slow: ["Sekin", "Медленно"],
} as const;

/** The book animation: step by step, with the arrows of each step shown before it plays. */
export default function PFPlayer({
  scene,
  autoPlay = true,
  maxHeight,
}: {
  scene: BookScene;
  autoPlay?: boolean;
  maxHeight?: number;
}) {
  const langRaw = useAppSelector((st: { lang?: { lang?: string } }) => st.lang?.lang);
  const lang: Lang = langRaw === "ru" ? "ru" : "uz";
  const li = lang === "uz" ? 0 : 1;
  const tr = (k: keyof typeof L) => L[k][li];

  const story = useMemo(() => narrate(scene, lang), [scene, lang]);
  const [playing, setPlaying] = useState(autoPlay && !reduceMotion());
  const [slow, setSlow] = useState(false);
  const [sec, setSec] = useState(0);
  const sRef = useRef(0);
  const { pres, movs, starts, moves, total } = useMemo(() => timing(scene, slow), [scene, slow]);

  useEffect(() => {
    sRef.current = 0;
    setSec(0);
  }, [scene]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let next = sRef.current + dt;
      if (next > total) next = 0; // loop
      sRef.current = next;
      setSec(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  const go = (v: number) => {
    sRef.current = v;
    setSec(v);
  };
  const pos = at(scene, sec, slow);
  // jump to the end of a step (paused): the move is done and its arrows stay visible
  const toStep = (k: number) => {
    setPlaying(false);
    go(k < 0 ? 0 : starts[k] + pres[k] + movs[k] + 0.01);
  };
  const shown = pos.k < 0 ? 0 : Math.min(pos.k + 1, moves);
  const done = pos.k < 0 ? 0 : pos.k >= moves ? moves : pos.t >= pos.k + 1 ? pos.k + 1 : pos.k;

  return (
    <div className={s.apitch}>
      <BookFrame scene={scene} t={pos.t} step={pos.step} stepOpacity={pos.op} maxHeight={maxHeight} className={s.pitchSvg} />
      <div className={s.step} aria-live="polite">
        {pos.k < 0
          ? tr("ready")
          : pos.k >= moves
            ? tr("finalPos")
            : `${tr("stepN")} ${shown} / ${moves}${pos.k >= bookSteps(scene) - 1 ? " · " + tr("cont") : ""}`}
      </div>
      <div className={s.cap} aria-live="polite">
        {pos.k < 0 || pos.k >= moves ? (
          <span className={s.muted}>{pos.k < 0 ? tr("ready") : tr("finalPos")}</span>
        ) : (
          <>
            <b>{pos.k + 1}.</b> {(story[pos.k] ?? []).join(" ") || "—"}
          </>
        )}
      </div>
      <div className={s.bar}>
        <i style={{ width: `${Math.min(100, (sec / total) * 100)}%` }} />
      </div>
      <div className={s.ctl}>
        <button type="button" onClick={() => toStep(done - 2)} aria-label={tr("prevStep")} disabled={pos.k < 0}>
          ⏮
        </button>
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? tr("pause") : tr("play")}>
          {playing ? "❚❚" : "▶"}
        </button>
        <button type="button" onClick={() => toStep(Math.min(done, moves - 1))} aria-label={tr("nextStep")} disabled={done >= moves}>
          ⏭
        </button>
        <button
          type="button"
          onClick={() => {
            go(0);
            setPlaying(true);
          }}
          aria-label={tr("replay")}
        >
          ↺
        </button>
        <button
          type="button"
          aria-pressed={slow}
          onClick={() => {
            const f = sec / total;
            setSlow(!slow);
            go(f * timing(scene, !slow).total);
          }}
          aria-label={tr("slow")}
        >
          ½×
        </button>
      </div>
    </div>
  );
}
