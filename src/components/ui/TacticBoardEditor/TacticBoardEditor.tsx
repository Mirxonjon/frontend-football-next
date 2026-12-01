"use client";

import { useEffect, useRef, useState } from "react";
import type { DrillAnimationData } from "../../../store/drills/drillsSlice";
import PitchBackground, { type PitchVariant } from "../Pitch/PitchBackground";
import {
  EquipGlyph,
  EquipIcon,
  SoccerBall,
  EQUIP_CATALOG,
  QUICK_EQUIP,
  PLAYER_COLORS,
  LINE_COLORS,
  FORMATIONS,
  type EquipDef,
  type EquipType,
} from "../Pitch/TacticShapes";
import AnimPlayer from "./AnimPlayer";
import s from "./TacticBoardEditor.module.scss";

const W = 200;
const H = 110;
const STEP_MS = 950;
const TEAM_A = "#2f6fe0";
const TEAM_B = "#d64545";

type LineStyle = "run" | "pass" | "shot" | "lob";
type Tool = "move" | "delete" | LineStyle | "equip" | "player" | "text";

type Actor = { id: string; kind: "player" | "ball"; color: string; num?: number | string; size: number; frames: [number, number][] };
type Field = { id: string; type: EquipType; x: number; y: number; color: string; size: number };
type TextItem = { id: string; x: number; y: number; text: string };
type Line = { id: string; style: LineStyle; color: string; x1: number; y1: number; x2: number; y2: number };
type Board = { actors: Actor[]; field: Field[]; texts: TextItem[]; lines: Line[]; stepCount: number; variant: PitchVariant };
type Drag = { kind: "actor" | "field" | "text"; id: string } | null;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const clone = (b: Board): Board => JSON.parse(JSON.stringify(b));

type Props = {
  initialData?: DrillAnimationData | null;
  initialTitle?: string;
  saving?: boolean;
  isExisting?: boolean;
  onSave: (title: string, data: DrillAnimationData) => void;
  onDelete?: () => void;
  onBack?: () => void;
  t: (uz: string, ru: string) => string;
};

export default function TacticBoardEditor({
  initialData,
  initialTitle,
  saving,
  isExisting,
  onSave,
  onDelete,
  onBack,
  t,
}: Props) {
  const [board, setBoard] = useState<Board>({ actors: [], field: [], texts: [], lines: [], stepCount: 1, variant: "full" });
  const [step, setStep] = useState(0);
  const [tool, setTool] = useState<Tool>("move");
  const [title, setTitle] = useState(initialTitle ?? "Taktik doska");
  const [playing, setPlaying] = useState(false);
  const [playT, setPlayT] = useState(0);
  const [modal, setModal] = useState<null | "players" | "equip" | "text" | "field" | "formation">(null);
  const [draft, setDraft] = useState<Line | null>(null);
  const [showAll, setShowAll] = useState(false);
  // PF-style mode: edit the board or watch the smooth step animation
  const [animMode, setAnimMode] = useState(false);
  const [lineColor, setLineColor] = useState(LINE_COLORS[0]);

  // placement config
  const [equipSel, setEquipSel] = useState<EquipDef>(EQUIP_CATALOG[0]);
  const [equipSize, setEquipSize] = useState(1);
  const [playerColor, setPlayerColor] = useState(PLAYER_COLORS[0]);
  const [playerSize, setPlayerSize] = useState(1);
  const [textDraft, setTextDraft] = useState("");

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<Drag>(null);
  const idRef = useRef(1);
  const histRef = useRef<Board[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);
  const nextId = (p: string) => `${p}${idRef.current++}`;

  const push = () => {
    histRef.current.push(clone(board));
    if (histRef.current.length > 50) histRef.current.shift();
  };
  const undo = () => {
    const prev = histRef.current.pop();
    if (prev) {
      setBoard(prev);
      setStep((v) => Math.min(v, prev.stepCount - 1));
    }
  };
  const setB = (fn: (b: Board) => Board) => setBoard((b) => fn(b));

  // Load existing board.
  useEffect(() => {
    if (!initialData) return;
    const steps = Math.max(1, initialData.steps ?? Math.max(1, ...(initialData.actors ?? []).map((a) => a.path?.length ?? 1)));
    const actors: Actor[] = (initialData.actors ?? []).map((a, i) => {
      const path = (a.path?.length ? a.path : [[W / 2, H / 2]]) as [number, number][];
      const frames: [number, number][] = [];
      for (let k = 0; k < steps; k++) frames.push(path[Math.min(k, path.length - 1)]);
      return { id: a.id || `a${i}`, kind: a.kind === "ball" ? "ball" : "player", color: a.color || TEAM_A, num: a.num, size: (a as any).size ?? 1, frames };
    });
    const field: Field[] = [];
    const texts: TextItem[] = [];
    const lines: Line[] = [];
    (initialData.field ?? []).forEach((f: any, i) => {
      if (f.type === "line" && f.x2 != null) lines.push({ id: `l${i}`, style: f.style ?? "pass", color: f.color ?? "#fff", x1: f.x ?? 0, y1: f.y ?? 0, x2: f.x2, y2: f.y2 ?? 0 });
      else if (f.type === "text") texts.push({ id: `t${i}`, x: f.x ?? W / 2, y: f.y ?? H / 2, text: f.text ?? "" });
      else field.push({ id: `f${i}`, type: f.type, x: f.x ?? W / 2, y: f.y ?? H / 2, color: f.color ?? "#f39c12", size: f.size ?? 1 });
    });
    setBoard({ actors, field, texts, lines, stepCount: steps, variant: (initialData as any).variant ?? "full" });
    setStep(0);
    setTitle(initialTitle ?? "Taktik doska");
  }, [initialData, initialTitle]);

  // Playback
  useEffect(() => {
    if (!playing) return;
    const max = board.stepCount - 1;
    if (max <= 0) {
      setPlaying(false);
      return;
    }
    const loop = (ts: number) => {
      if (lastRef.current == null) lastRef.current = ts;
      const dt = ts - lastRef.current;
      lastRef.current = ts;
      setPlayT((p) => {
        const n = p + dt / STEP_MS;
        if (n >= max) {
          setPlaying(false);
          return max;
        }
        return n;
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastRef.current = null;
    };
  }, [playing, board.stepCount]);

  const toPitch = (cxp: number, cyp: number): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const rect = svg.getBoundingClientRect();
    return [clamp(((cxp - rect.left) / rect.width) * W, 2, W - 2), clamp(((cyp - rect.top) / rect.height) * H, 2, H - 2)];
  };

  // ── Players ──────────────────────────────────────────────────────────────
  const hasActor = (id: string) => board.actors.some((a) => a.id === id);
  const makeFrames = (x: number, y: number) => Array.from({ length: board.stepCount }, () => [x, y] as [number, number]);

  const toggleRoster = (team: "A" | "B", num: number) => {
    const id = `${team}${num}`;
    push();
    if (hasActor(id)) setB((b) => ({ ...b, actors: b.actors.filter((a) => a.id !== id) }));
    else {
      const x = team === "A" ? 56 : 144;
      const y = 12 + (num - 1) * ((H - 24) / 10);
      setB((b) => ({ ...b, actors: [...b.actors, { id, kind: "player", color: team === "A" ? TEAM_A : TEAM_B, num, size: 1, frames: makeFrames(x, y) }] }));
    }
  };
  const toggleBall = () => {
    push();
    if (hasActor("ball")) setB((b) => ({ ...b, actors: b.actors.filter((a) => a.id !== "ball") }));
    else setB((b) => ({ ...b, actors: [...b.actors, { id: "ball", kind: "ball", color: "#fff", size: 1, frames: makeFrames(W / 2, H / 2) }] }));
  };

  const applyFormation = (key: string, team: "A" | "B") => {
    const f = FORMATIONS.find((x) => x.key === key);
    if (!f) return;
    push();
    const color = team === "A" ? TEAM_A : TEAM_B;
    const players: Actor[] = f.players.map(([xr, yr], i) => {
      const x = team === "A" ? 6 + xr * (W - 12) : W - 6 - xr * (W - 12);
      const y = 8 + yr * (H - 16);
      return { id: `${team}${i + 1}`, kind: "player", color, num: i + 1, size: 1, frames: makeFrames(x, y) };
    });
    setB((b) => ({ ...b, actors: [...b.actors.filter((a) => !a.id.startsWith(team) || a.id === "ball"), ...players] }));
    setModal(null);
  };

  // ── Pitch interactions ─────────────────────────────────────────────────────
  const isLine = (tl: Tool): tl is LineStyle => tl === "pass" || tl === "shot" || tl === "lob";

  const onPitchDown = (e: React.PointerEvent) => {
    if (playing) return;
    const [x, y] = toPitch(e.clientX, e.clientY);
    if (tool === "equip") {
      push();
      setB((b) => ({ ...b, field: [...b.field, { id: nextId("f"), type: equipSel.type, x, y, color: equipSel.color, size: equipSize }] }));
    } else if (tool === "player") {
      push();
      setB((b) => ({ ...b, actors: [...b.actors, { id: nextId("p"), kind: playerColor.key === "coach" ? "player" : "player", color: playerColor.color, size: playerSize, frames: makeFrames(x, y) }] }));
    } else if (tool === "text" && textDraft.trim()) {
      push();
      setB((b) => ({ ...b, texts: [...b.texts, { id: nextId("t"), x, y, text: textDraft.trim() }] }));
    } else if (isLine(tool)) {
      setDraft({ id: nextId("l"), style: tool, color: lineColor, x1: x, y1: y, x2: x, y2: y });
      svgRef.current?.setPointerCapture(e.pointerId);
    }
  };

  const startDrag = (e: React.PointerEvent, target: Drag) => {
    e.stopPropagation();
    if (playing) return;
    if (tool === "delete") {
      push();
      if (target?.kind === "actor") setB((b) => ({ ...b, actors: b.actors.filter((a) => a.id !== target.id) }));
      else if (target?.kind === "field") setB((b) => ({ ...b, field: b.field.filter((f) => f.id !== target!.id) }));
      else if (target?.kind === "text") setB((b) => ({ ...b, texts: b.texts.filter((x) => x.id !== target!.id) }));
      return;
    }
    if (tool === "equip" || tool === "player" || tool === "text" || isLine(tool)) return;
    push();
    dragRef.current = target;
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const onMove = (e: React.PointerEvent) => {
    const [x, y] = toPitch(e.clientX, e.clientY);
    if (draft) {
      setDraft((d) => (d ? { ...d, x2: x, y2: y } : d));
      return;
    }
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.kind === "actor")
      setBoard((b) => ({ ...b, actors: b.actors.map((a) => (a.id === drag.id ? { ...a, frames: a.frames.map((fr, i) => (i === step ? [x, y] : fr)) } : a)) }));
    else if (drag.kind === "field") setBoard((b) => ({ ...b, field: b.field.map((f) => (f.id === drag.id ? { ...f, x, y } : f)) }));
    else setBoard((b) => ({ ...b, texts: b.texts.map((tx) => (tx.id === drag.id ? { ...tx, x, y } : tx)) }));
  };

  const onUp = (e: React.PointerEvent) => {
    if (draft) {
      if (Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 4) {
        push();
        const d = draft;
        setB((b) => ({ ...b, lines: [...b.lines, d] }));
      }
      setDraft(null);
    }
    if (dragRef.current) {
      dragRef.current = null;
      try {
        svgRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
  };

  // ── Steps ──────────────────────────────────────────────────────────────────
  const addStep = () => {
    push();
    setB((b) => ({ ...b, actors: b.actors.map((a) => ({ ...a, frames: [...a.frames, a.frames[a.frames.length - 1]] })), stepCount: b.stepCount + 1 }));
    setStep(board.stepCount);
    setPlaying(false);
  };
  const deleteStep = () => {
    if (board.stepCount <= 1) return;
    push();
    setB((b) => ({ ...b, actors: b.actors.map((a) => ({ ...a, frames: a.frames.filter((_, i) => i !== step) })), stepCount: b.stepCount - 1 }));
    setStep((v) => Math.max(0, Math.min(v, board.stepCount - 2)));
  };
  const reset = () => {
    setPlaying(false);
    setPlayT(0);
    setStep(0);
  };
  const exportData = (): DrillAnimationData => ({
    width: W,
    height: H,
    steps: board.stepCount,
    speed: 0.8,
    variant: board.variant,
    field: [
      ...board.field.map((f) => ({ type: f.type, x: f.x, y: f.y, color: f.color, size: f.size })),
      ...board.texts.map((tx) => ({ type: "text", x: tx.x, y: tx.y, text: tx.text })),
      ...board.lines.map((l) => ({ type: "line", x: l.x1, y: l.y1, x2: l.x2, y2: l.y2, style: l.style, color: l.color })),
    ] as DrillAnimationData["field"],
    actors: board.actors.map((a) => ({ id: a.id, kind: a.kind, color: a.color, num: a.num as number, size: a.size, path: a.frames } as any)),
    ball: board.actors.filter((a) => a.kind === "ball").map((a) => a.id),
  });

  const pos = (a: Actor): [number, number] => {
    if (playing || playT > 0) {
      const i = Math.floor(playT);
      const f = playT - i;
      const p0 = a.frames[Math.min(i, a.frames.length - 1)];
      const p1 = a.frames[Math.min(i + 1, a.frames.length - 1)];
      return [lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f)];
    }
    return a.frames[Math.min(step, a.frames.length - 1)];
  };

  const tools: { key: Tool; label: string; icon: string }[] = [
    { key: "move", label: t("Surish", "Двигать"), icon: "✥" },
    { key: "pass", label: t("Pas", "Пас"), icon: "⇢" },
    { key: "shot", label: t("Zarba", "Удар"), icon: "⇢" },
    { key: "lob", label: t("Oshirma pas", "Навес"), icon: "⤴" },
    { key: "delete", label: t("O'chirish", "Удалить"), icon: "⌫" },
  ];

  const playerCount = board.actors.filter((a) => a.kind === "player").length;
  const fieldVariants: { key: PitchVariant; label: string }[] = [
    { key: "full", label: t("To'liq maydon", "Полное поле") },
    { key: "half-r", label: t("Yarim (o'ng)", "Половина (пр.)") },
    { key: "half-l", label: t("Yarim (chap)", "Половина (лев.)") },
    { key: "penalty", label: t("Jarima maydoni", "Штрафная") },
    { key: "central", label: t("Markaziy zona", "Центр. зона") },
    { key: "grid", label: t("Kvadratlar", "Квадраты") },
    { key: "blank", label: t("Chiziqsiz", "Без линий") },
  ];

  const roster = (team: "A" | "B") => (
    <div className={s.rosterGrid}>
      {Array.from({ length: 11 }).map((_, i) => {
        const num = i + 1;
        const on = hasActor(`${team}${num}`);
        return (
          <button key={num} type="button" className={`${s.jersey} ${team === "A" ? s.teamA : s.teamB} ${on ? s.jerseyOn : ""}`} onClick={() => toggleRoster(team, num)}>
            {num}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={s.fs}>
      {/* Top bar */}
      <div className={s.topbar}>
        <button type="button" className={s.back} onClick={onBack}>
          ← {t("Orqaga", "Назад")}
        </button>
        <input className={s.name} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("Mashq nomi", "Название")} />
        <button type="button" className={s.undo} onClick={undo} title={t("Qaytarish", "Отменить")}>
          ↶
        </button>
        {isExisting && onDelete && (
          <button type="button" className={s.del} onClick={onDelete}>
            {t("O'chirish", "Удалить")}
          </button>
        )}
        <button type="button" className={s.save} disabled={saving} onClick={() => onSave(title.trim() || "Taktik doska", exportData())}>
          {saving ? "…" : t("Saqlash", "Сохранить")}
        </button>
      </div>

      <div className={s.main}>
        {/* Left panel */}
        {!animMode && (
        <aside className={s.panel}>
          <button type="button" className={`${s.ball} ${hasActor("ball") ? s.ballOn : ""}`} onClick={toggleBall} title={t("To'p", "Мяч")}>
            <span />
          </button>
          {roster("A")}
          <div className={s.tools}>
            {tools.map((tl) => (
              <button key={tl.key} type="button" className={`${s.tool} ${tool === tl.key ? s.toolOn : ""} ${tl.key === "delete" ? s.toolDel : ""}`} onClick={() => setTool(tl.key)}>
                <span className={s.ti}>{tl.icon}</span>
                {tl.label}
              </button>
            ))}
          </div>
        </aside>
        )}

        {/* Pitch */}
        <div className={s.stageWrap}>
          {animMode ? (
            <AnimPlayer board={board} t={t} />
          ) : (
          <>
          <div className={s.stage} style={{ aspectRatio: `${W} / ${H}` }}>
            <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={s.svg} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
              <defs>
                <marker id="tbr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="#f5c542" />
                </marker>
                <marker id="tbp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
                </marker>
              </defs>

              <g onPointerDown={onPitchDown}>
                <PitchBackground w={W} h={H} variant={board.variant} />
              </g>

              {board.lines.map((l) => (
                <LineEl key={l.id} l={l} onRemove={tool === "delete" ? () => { push(); setB((b) => ({ ...b, lines: b.lines.filter((x) => x.id !== l.id) })); } : undefined} />
              ))}
              {draft && <LineEl l={draft} preview />}

              {board.field.map((f) => (
                <g key={f.id} onPointerDown={(e) => startDrag(e, { kind: "field", id: f.id })} className={s.grab}>
                  <EquipGlyph type={f.type} color={f.color} x={f.x} y={f.y} s={f.size} />
                </g>
              ))}

              {board.texts.map((tx) => (
                <text key={tx.id} x={tx.x} y={tx.y} className={`${s.txt} ${s.grab}`} onPointerDown={(e) => startDrag(e, { kind: "text", id: tx.id })}>
                  {tx.text}
                </text>
              ))}

              {(showAll || !playing) &&
                board.actors.map((a) =>
                  a.frames.length > 1 ? (
                    <polyline key={`p-${a.id}`} points={a.frames.map((p) => p.join(",")).join(" ")} className={a.kind === "ball" ? s.ballPath : s.runPath} markerEnd="url(#tbr)" />
                  ) : null,
                )}

              {board.actors.map((a) => {
                const [x, y] = pos(a);
                if (a.kind === "ball")
                  return (
                    <g key={a.id} className={s.grab} onPointerDown={(e) => startDrag(e, { kind: "actor", id: a.id })}>
                      <SoccerBall x={x} y={y} r={2.6 * a.size} />
                      {/* invisible hit area so the detailed ball stays easy to grab */}
                      <circle cx={x} cy={y} r={3.6 * a.size} fill="transparent" />
                    </g>
                  );
                return (
                  <g key={a.id} onPointerDown={(e) => startDrag(e, { kind: "actor", id: a.id })} className={s.grab}>
                    <circle cx={x} cy={y} r={4.4 * a.size} fill={a.color} className={s.player} />
                    {a.num != null && <text x={x} y={y} className={s.pnum} dy={1.5} style={{ fontSize: 4 * a.size }}>{a.num}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
          <p className={s.hint}>
            {t(
              "Raqamni bosib o'yinchi qo'ying. Pastdagi chiziqni tanlab pas/zarba torting. Harakat uchun «+ Qadam».",
              "Нажмите номер, чтобы добавить игрока. Выберите линию снизу и протяните. Движение — «+ Шаг».",
            )}
          </p>
          </>
          )}
        </div>

        {/* Right panel */}
        {!animMode && (
        <aside className={s.panel}>
          {roster("B")}
          <div className={s.quickEquip}>
            {QUICK_EQUIP.map((k) => {
              const def = EQUIP_CATALOG.find((e) => e.key === k)!;
              return (
                <button key={k} type="button" className={`${s.qeq} ${tool === "equip" && equipSel.key === k ? s.qeqOn : ""}`} onClick={() => { setEquipSel(def); setTool("equip"); }}>
                  <EquipIcon type={def.type} color={def.color} />
                </button>
              );
            })}
          </div>
          <button type="button" className={s.formationBtn} onClick={() => setModal("formation")}>
            ⚙ {t("Formatsiya", "Схема")}
          </button>
        </aside>
        )}
      </div>

      {/* Bottom bar */}
      <div className={s.bottom}>
        {/* PF mode toggle: edit / animation */}
        <div className={s.animBar}>
          <div className={s.modeSeg}>
            <button
              type="button"
              className={!animMode ? s.modeOn : undefined}
              onClick={() => setAnimMode(false)}
            >
              ✎ <span>{t("Tahrir", "Правка")}</span>
            </button>
            <button
              type="button"
              className={animMode ? s.modeOn : undefined}
              disabled={board.stepCount < 2}
              title={board.stepCount < 2 ? t("Avval «+ Qadam» qo'shing", "Сначала добавьте «+ Шаг»") : undefined}
              onClick={() => { setModal(null); reset(); setAnimMode(true); }}
            >
              ▶ <span>{t("Animatsiya", "Анимация")}</span>
            </button>
          </div>

          {animMode ? (
            <span className={s.animHint}>
              {t(
                "Animatsiya qadamma-qadam ko'rsatilmoqda. O'zgartirish uchun «Tahrir» bosing.",
                "Анимация идёт по шагам. Нажмите «Правка», чтобы изменить."
              )}
            </span>
          ) : (
          <>
          <button type="button" className={s.sBtn} onClick={() => { reset(); setStep((v) => Math.max(0, v - 1)); }} disabled={step === 0}>‹</button>
          <span className={s.stepLbl}>{step + 1}/{board.stepCount}</span>
          <button type="button" className={s.sBtn} onClick={() => { reset(); setStep((v) => Math.min(board.stepCount - 1, v + 1)); }} disabled={step >= board.stepCount - 1}>›</button>
          <button type="button" className={s.addStep} onClick={addStep}>+ {t("Qadam", "Шаг")}</button>
          <button type="button" className={s.sBtn} onClick={deleteStep} disabled={board.stepCount <= 1} title={t("Qadamni o'chirish", "Удалить шаг")}>🗑</button>
          <label className={s.chk}>
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            {t("Barcha qadamlar chizig'i", "Линии всех шагов")}
          </label>
          <span className={s.counter}>{playerCount} {t("o'yinchi", "игр.")} · {hasActor("ball") ? 1 : 0} {t("to'p", "мяч")} · {board.stepCount} {t("qadam", "шаг")}</span>
          </>
          )}
        </div>

        {/* tool row: line styles + palette tabs */}
        {!animMode && (
        <div className={s.toolRow}>
          <div className={s.lineStyles}>
            {(["run", "pass", "shot", "lob"] as LineStyle[]).map((st) => (
              <button
                key={st}
                type="button"
                className={`${s.lbtn} ${tool === st ? s.lbtnOn : ""}`}
                onClick={() => setTool(st)}
                title={t(
                  st === "run" ? "Yugurish" : st === "pass" ? "Pas" : st === "shot" ? "Zarba" : "Oshirma pas",
                  st === "run" ? "Бег" : st === "pass" ? "Пас" : st === "shot" ? "Удар" : "Навес",
                )}
              >
                <LinePreview style={st} color={lineColor} />
              </button>
            ))}
            <span className={s.lsDivider} />
            {LINE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`${s.colorDot} ${lineColor === c ? s.colorDotOn : ""}`}
                style={{ background: c }}
                onClick={() => setLineColor(c)}
                title={t("Chiziq rangi", "Цвет линии")}
              />
            ))}
          </div>

          <div className={s.palTabs}>
            <button type="button" className={`${s.palTab} ${modal === "players" ? s.palOn : ""}`} onClick={() => setModal("players")}>
              <span className={s.palDots}><i /><i /></span>
              <span>{t("O'yinchilar", "Игроки")}</span>
            </button>
            <button type="button" className={`${s.palTab} ${modal === "equip" ? s.palOn : ""}`} onClick={() => setModal("equip")}>
              <JihozIcon />
              <span>{t("Jihozlar", "Инвентарь")}</span>
            </button>
            <button type="button" className={`${s.palTab} ${modal === "text" ? s.palOn : ""}`} onClick={() => setModal("text")}>
              <span className={s.palT}>T</span>
              <span>{t("Yozuv", "Текст")}</span>
            </button>
            <button type="button" className={`${s.palTab} ${modal === "field" ? s.palOn : ""}`} onClick={() => setModal("field")}>
              <FieldIcon />
              <span>{t("Maydon", "Поле")}</span>
            </button>
          </div>
        </div>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <div className={s.modalWrap} onClick={() => setModal(null)}>
          <div className={s.modal} onClick={(e) => e.stopPropagation()}>
            <div className={s.modalHead}>
              <b>{modal === "players" ? t("O'yinchilar", "Игроки") : modal === "equip" ? t("Jihozlar", "Инвентарь") : modal === "text" ? t("Yozuv", "Текст") : modal === "field" ? t("Maydon", "Поле") : t("Formatsiya", "Схема")}</b>
              <button type="button" onClick={() => setModal(null)}>✕</button>
            </div>

            {modal === "players" && (
              <>
                <div className={s.colorRow}>
                  {PLAYER_COLORS.map((c) => (
                    <button key={c.key} type="button" className={`${s.colorBtn} ${playerColor.key === c.key ? s.colorOn : ""}`} onClick={() => { setPlayerColor(c); setTool("player"); }}>
                      <span style={{ background: c.color, boxShadow: c.ring ? `inset 0 0 0 1.5px ${c.ring}` : undefined }} />
                      {t(c.label, c.labelRu)}
                    </button>
                  ))}
                </div>
                <Slider label={t("O'yinchi hajmi", "Размер игрока")} value={playerSize} set={setPlayerSize} />
              </>
            )}

            {modal === "equip" && (
              <>
                <div className={s.equipGrid}>
                  {EQUIP_CATALOG.map((def) => (
                    <button key={def.key} type="button" className={`${s.eqCell} ${equipSel.key === def.key ? s.eqOn : ""}`} onClick={() => { setEquipSel(def); setTool("equip"); }} title={def.label}>
                      <EquipIcon type={def.type} color={def.color} />
                    </button>
                  ))}
                </div>
                <Slider label={t("Jihoz hajmi", "Размер инвентаря")} value={equipSize} set={setEquipSize} />
                <p className={s.modalHint}>{t("Qo'yish uchun jihozni tanlab maydonga bosing.", "Выберите инвентарь и нажмите на поле.")}</p>
              </>
            )}

            {modal === "text" && (
              <>
                <input className={s.textInput} value={textDraft} onChange={(e) => setTextDraft(e.target.value)} placeholder={t("Masalan: A, 10 m, 1-zona", "Например: A, 10 м, зона 1")} />
                <button type="button" className={s.placeBtn} disabled={!textDraft.trim()} onClick={() => { setTool("text"); setModal(null); }}>
                  {t("Maydonga qo'yish", "Поставить на поле")}
                </button>
              </>
            )}

            {modal === "field" && (
              <div className={s.fieldGrid}>
                {fieldVariants.map((v) => (
                  <button key={v.key} type="button" className={`${s.fieldCell} ${board.variant === v.key ? s.fieldOn : ""}`} onClick={() => { push(); setB((b) => ({ ...b, variant: v.key })); setModal(null); }}>
                    <svg viewBox="0 0 60 38" className={s.fieldPrev}><PitchBackground w={60} h={38} stripes={6} variant={v.key} /></svg>
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            )}

            {modal === "formation" && (
              <div className={s.formGrid}>
                {FORMATIONS.map((f) => (
                  <div key={f.key} className={s.formCell}>
                    <div className={s.formName}>{f.key}</div>
                    <div className={s.formBtns}>
                      <button type="button" className={s.formA} onClick={() => applyFormation(f.key, "A")}>{t("Ko'k", "Синий")}</button>
                      <button type="button" className={s.formB} onClick={() => applyFormation(f.key, "B")}>{t("Qizil", "Красный")}</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Slider({ label, value, set }: { label: string; value: number; set: (v: number) => void }) {
  return (
    <div className={s.slider}>
      <span>{label}</span>
      <button type="button" onClick={() => set(Math.max(0.5, Math.round((value - 0.1) * 10) / 10))}>−</button>
      <input type="range" min={0.5} max={1.8} step={0.1} value={value} onChange={(e) => set(Number(e.target.value))} />
      <button type="button" onClick={() => set(Math.min(1.8, Math.round((value + 0.1) * 10) / 10))}>+</button>
      <b>{Math.round(value * 100)}%</b>
    </div>
  );
}

function LineEl({ l, preview, onRemove }: { l: Line; preview?: boolean; onRemove?: () => void }) {
  const dash = l.style === "run" ? undefined : l.style === "shot" ? "1 1.6" : l.style === "lob" ? "3 2" : "2.4 1.8";
  const c = l.color || "#fff";
  const common = { stroke: c, strokeWidth: 0.9, strokeDasharray: dash, markerEnd: "url(#tbp)", opacity: preview ? 0.6 : 1, onPointerDown: onRemove, style: { cursor: onRemove ? "pointer" : "default" } as React.CSSProperties };
  if (l.style === "lob") {
    const mx = (l.x1 + l.x2) / 2;
    const my = (l.y1 + l.y2) / 2 - Math.hypot(l.x2 - l.x1, l.y2 - l.y1) * 0.22;
    return <path d={`M ${l.x1},${l.y1} Q ${mx},${my} ${l.x2},${l.y2}`} fill="none" {...common} />;
  }
  return <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} {...common} />;
}

function LinePreview({ style, color = "#eafbf1" }: { style: LineStyle; color?: string }) {
  const dash = style === "run" ? undefined : style === "shot" ? "1.2 1.8" : style === "lob" ? "3 2" : "2.6 1.8";
  const mid = `lp-${style}`;
  return (
    <svg viewBox="0 0 34 12" width="42" height="15">
      <defs>
        <marker id={mid} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
        </marker>
      </defs>
      {style === "lob" ? (
        <path d="M4 9 Q17 -1 30 9" fill="none" stroke={color} strokeWidth={1.5} strokeDasharray={dash} markerEnd={`url(#${mid})`} />
      ) : (
        <line x1={4} y1={6} x2={30} y2={6} stroke={color} strokeWidth={1.5} strokeDasharray={dash} markerEnd={`url(#${mid})`} />
      )}
    </svg>
  );
}

function JihozIcon() {
  return (
    <svg viewBox="0 0 22 22" width="20" height="20">
      <polygon points="8,5 4,16 12,16" fill="#e8820c" />
      <rect x="3.3" y="15.4" width="9.4" height="1.6" rx="0.6" fill="#c56e0a" />
      <circle cx="16" cy="8" r="3.4" fill="none" stroke="#cfd3d6" strokeWidth={1.4} />
      <circle cx="16" cy="8" r="1" fill="#cfd3d6" />
    </svg>
  );
}

function FieldIcon() {
  return (
    <svg viewBox="0 0 24 18" width="22" height="17">
      <rect x="1.5" y="1.5" width="21" height="15" rx="1.5" fill="#2f9158" stroke="#cfd3d6" strokeWidth={1} />
      <line x1={12} y1={1.5} x2={12} y2={16.5} stroke="#cfd3d6" strokeWidth={0.8} />
      <circle cx={12} cy={9} r={2.6} fill="none" stroke="#cfd3d6" strokeWidth={0.8} />
    </svg>
  );
}
