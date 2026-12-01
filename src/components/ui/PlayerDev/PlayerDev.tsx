"use client";

// Rivojlanish (player development) tab + player card, ported from Pro Football:
// 1–5 marks in four FIFA/UEFA areas, simple field tests, personal goals and a
// parent PDF report. Data: Player profile fields + PlayerEval rows (backend).

import { useEffect, useMemo, useState } from "react";
import { Modal, Spin, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  fetchTeamEvals,
  upsertPlayerEval,
  updatePlayer,
  type Player,
  type PlayerEvalRow,
  type PlayerGoal,
  type Team,
} from "@/store/teams/teamsSlice";
import {
  MARK_AREAS,
  MARK_LABEL,
  POSITIONS,
  TEST,
  areaAvg,
  bandOf,
  fmtTest,
  itemsFor,
  lastMarked,
  lastTest,
  playerAge,
  testsFor,
  trend,
  type PlayerEval,
} from "@/content/devtests";
import { printPlayerReport } from "@/lib/printDoc";
import { PlayerFormModal } from "./TeamForms";
import FT_API from "@/api/api";
import s from "./PlayerDev.module.scss";

const today = () => new Date().toISOString().slice(0, 10);
const d10 = (d: string) => String(d).slice(0, 10);

/** Table columns (PF Rivojlanish table): the key tests. */
const TABLE_TESTS = ["h", "w", "s10", "juggle", "shot"];

type Lang = string;
type T = (uz: string, ru: string) => string;
const L = (lang: Lang) => (p: { uz: string; ru: string }) => (lang === "ru" ? p.ru : p.uz);

export default function DevTab({ team }: { team: Team }) {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const t: T = (uz, ru) => (lang === "ru" ? ru : uz);
  const loc = L(lang);
  const { evals, evalsLoading, saving } = useAppSelector((st) => st.teams);

  const [testDay, setTestDay] = useState(false);
  const [testDate, setTestDate] = useState(today());
  const [vals, setVals] = useState<Record<number, Record<string, string>>>({});
  // id, not object — the card stays live after profile edits
  const [cardId, setCardId] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchTeamEvals(team.id));
  }, [dispatch, team.id]);

  const players = team.players ?? [];
  const byPlayer = useMemo(() => {
    const m = new Map<number, PlayerEvalRow[]>();
    for (const e of evals) {
      const arr = m.get(e.playerId) ?? [];
      arr.push(e);
      m.set(e.playerId, arr);
    }
    return m;
  }, [evals]);

  const ageOf = (p: Player) =>
    playerAge(p.birthDate ?? (p.born ? `${p.born}-07-01` : null), team.name);
  const cardPlayer = players.find((p) => p.id === cardId) ?? null;
  // Union of tests offered across the squad's ages (columns of the test-day table)
  const dayTests = useMemo(() => {
    const ids = new Set<string>();
    players.forEach((p) => testsFor(ageOf(p)).forEach((x) => ids.add(x.id)));
    return Object.values(TEST).filter((x) => ids.has(x.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players, team.name]);

  const saveTestDay = async () => {
    const jobs = players
      .map((p) => {
        const row = vals[p.id] ?? {};
        const tests: Record<string, number> = {};
        for (const [k, v] of Object.entries(row)) {
          const n = parseFloat(String(v).replace(",", "."));
          if (!Number.isNaN(n)) tests[k] = n;
        }
        return Object.keys(tests).length
          ? dispatch(upsertPlayerEval({ playerId: p.id, date: testDate, tests })).unwrap()
          : null;
      })
      .filter(Boolean);
    if (!jobs.length) {
      messageApi.info(t("Hech narsa kiritilmadi", "Ничего не введено"));
      return;
    }
    try {
      await Promise.all(jobs);
      messageApi.success(t("Test natijalari saqlandi", "Результаты тестов сохранены"));
      setTestDay(false);
      setVals({});
    } catch {
      messageApi.error(t("Saqlab bo'lmadi", "Не удалось сохранить"));
    }
  };

  const cell = (list: PlayerEvalRow[], testId: string) => {
    const lt = lastTest(list as PlayerEval[], testId);
    if (!lt) return <span className={s.dim}>—</span>;
    const def = TEST[testId];
    const tr = trend(def, lt.prev, lt.v);
    return (
      <>
        {fmtTest(lt.v, def.step)}
        {tr !== 0 && (
          <span className={tr > 0 ? s.trendUp : s.trendDown}> {tr > 0 ? "▲" : "▼"}</span>
        )}
      </>
    );
  };

  return (
    <div>
      {contextHolder}
      <div className={s.devHead}>
        <p className={s.devHint}>
          {t(
            "Baholar (1–5) va test natijalari. O'yinchi ismini bosing: kartasi, baholash va ota-onalar uchun PDF ochiladi.",
            "Оценки (1–5) и результаты тестов. Нажмите на имя игрока: откроется карточка, оценка и PDF для родителей."
          )}
        </p>
        {!testDay ? (
          <button type="button" className={s.testDayBtn} onClick={() => setTestDay(true)}>
            ◎ {t("Test kuni", "День тестов")}
          </button>
        ) : (
          <div className={s.testDayBar}>
            <input
              type="date"
              className={s.dateInput}
              value={testDate}
              onChange={(e) => setTestDate(e.target.value || today())}
            />
            <button type="button" className={s.testDayBtn} disabled={saving} onClick={saveTestDay}>
              {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
            </button>
            <button type="button" className={s.ghost} onClick={() => { setTestDay(false); setVals({}); }}>
              {t("Bekor", "Отмена")}
            </button>
          </div>
        )}
      </div>

      {evalsLoading ? (
        <Spin />
      ) : !players.length ? (
        <p className={s.subtle}>{t("Avval o'yinchi qo'shing.", "Сначала добавьте игроков.")}</p>
      ) : (
        <div className={s.tableWrap}>
          <table className={s.devTable}>
            <thead>
              <tr>
                <th>{t("O'yinchi", "Игрок")}</th>
                {!testDay &&
                  MARK_AREAS.map((a) => <th key={a.id}>{loc(a.name)}</th>)}
                {(testDay ? dayTests : TABLE_TESTS.map((id) => TEST[id])).map((def) => (
                  <th key={def.id}>
                    <span className={testDay ? s.howHint : undefined} title={testDay ? loc(def.how) : undefined}>
                      {loc(def.name)}
                    </span>{" "}
                    <span>({loc(def.unit)})</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {players.map((p) => {
                const list = byPlayer.get(p.id) ?? [];
                const marked = lastMarked(list as PlayerEval[]);
                const offered = testDay ? testsFor(ageOf(p)).map((x) => x.id) : [];
                return (
                  <tr key={p.id}>
                    <td>
                      <button type="button" className={s.playerCell} onClick={() => setCardId(p.id)}>
                        <span className={s.numBadge}>{p.number ?? "–"}</span>
                        {p.name}
                      </button>
                    </td>
                    {!testDay &&
                      MARK_AREAS.map((a) => {
                        const v = areaAvg(marked, a.id);
                        return (
                          <td key={a.id}>
                            {v == null ? <span className={s.dim}>—</span> : <span className={s.markVal}>{v.toFixed(1)}</span>}
                          </td>
                        );
                      })}
                    {(testDay ? dayTests : TABLE_TESTS.map((id) => TEST[id])).map((def) =>
                      testDay ? (
                        <td key={def.id}>
                          {offered.includes(def.id) ? (
                            <input
                              className={s.testInput}
                              inputMode="decimal"
                              placeholder={fmtPlaceholder(list, def.id)}
                              value={vals[p.id]?.[def.id] ?? ""}
                              onChange={(e) =>
                                setVals((v) => ({ ...v, [p.id]: { ...v[p.id], [def.id]: e.target.value } }))
                              }
                            />
                          ) : (
                            <span className={s.dim}>—</span>
                          )}
                        </td>
                      ) : (
                        <td key={def.id}>{cell(list, def.id)}</td>
                      )
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PlayerCard
        player={cardPlayer}
        team={team}
        evals={cardPlayer ? ((byPlayer.get(cardPlayer.id) ?? []) as PlayerEval[]) : []}
        onClose={() => setCardId(null)}
        lang={lang}
      />
    </div>
  );
}

function fmtPlaceholder(list: PlayerEvalRow[], testId: string): string {
  const lt = lastTest(list as PlayerEval[], testId);
  return lt ? fmtTest(lt.v, TEST[testId].step) : "";
}

// ─── Player card modal ─────────────────────────────────────────────────────
function PlayerCard({
  player,
  team,
  evals,
  onClose,
  lang,
}: {
  player: Player | null;
  team: Team;
  evals: PlayerEval[];
  onClose: () => void;
  lang: Lang;
}) {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const t: T = (uz, ru) => (lang === "ru" ? ru : uz);
  const loc = L(lang);

  const [goalText, setGoalText] = useState("");
  const [marking, setMarking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [att, setAtt] = useState<{ total: number; present: number } | null>(null);

  const playerId = player?.id ?? null;
  useEffect(() => {
    setAtt(null);
    setMarking(false);
    setEditing(false);
    if (playerId == null) return;
    FT_API.get(`/me/players/${playerId}/attendance-summary`)
      .then((res) => setAtt(res.data?.data ?? res.data))
      .catch(() => undefined);
  }, [playerId]);

  if (!player) return <Modal open={false} footer={null} onCancel={onClose} />;

  const age = playerAge(
    player.birthDate ?? (player.born ? `${player.born}-07-01` : null),
    team.name
  );
  const band = bandOf(age);
  const marked = lastMarked(evals);
  const posLabel = POSITIONS.find((x) => x.key === player.position);
  const goals: PlayerGoal[] = (player.goals as PlayerGoal[]) ?? [];

  const saveGoals = async (next: PlayerGoal[]) => {
    try {
      await dispatch(updatePlayer({ id: player.id, goals: next })).unwrap();
    } catch {
      messageApi.error(t("Saqlab bo'lmadi", "Не удалось сохранить"));
    }
  };
  const addGoal = () => {
    const text = goalText.trim();
    if (!text) return;
    setGoalText("");
    saveGoals([...goals, { id: `g${Date.now()}`, text, done: false, date: today() }]);
  };

  const heightNow = lastTest(evals, "h");
  const weightNow = lastTest(evals, "w");

  return (
    <Modal open={!!player} footer={null} onCancel={onClose} width={640} destroyOnHidden>
      {contextHolder}
      <div className={s.cardHead}>
        <span className={s.cardAvatar}>
          {player.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={player.photo} alt="" />
          ) : (
            player.number ?? player.name[0]
          )}
        </span>
        <div>
          <h3 className={s.cardName}>{player.name}</h3>
          <p className={s.cardMeta}>
            №{player.number ?? "–"}
            {posLabel ? ` · ${t(posLabel.uz, posLabel.ru)}` : ""}
            {player.position2 &&
              ` / ${POSITIONS.find((x) => x.key === player.position2) ? t(POSITIONS.find((x) => x.key === player.position2)!.uz, POSITIONS.find((x) => x.key === player.position2)!.ru) : ""}`}
            {age != null ? ` · ${age} ${t("yosh", "лет")}` : ""}
            <br />
            {t("Yosh bosqichi", "Возрастной этап")}: {loc(band.name)}
          </p>
        </div>
      </div>

      {/* Profil */}
      <div className={s.cardSection}>
        <h4 className={s.cardSecTitle}>
          {t("Profil", "Профиль")}
          <button type="button" className={s.ghost} onClick={() => setEditing((v) => !v)}>
            {editing ? t("Yopish", "Закрыть") : `✎ ${t("Profilni tahrirlash", "Редактировать профиль")}`}
          </button>
        </h4>
        <div className={s.profGrid}>
          <div className={s.profItem}>
            {t("Bo'yi", "Рост")}
            <b>{heightNow ? `${fmtTest(heightNow.v, 0.5)} sm` : "—"}</b>
          </div>
          <div className={s.profItem}>
            {t("Vazni", "Вес")}
            <b>{weightNow ? `${fmtTest(weightNow.v, 0.1)} kg` : "—"}</b>
          </div>
          <div className={s.profItem}>
            {t("Tug'ilgan", "Рождение")}
            <b>{player.birthDate ? d10(player.birthDate) : player.born ? String(player.born) : "—"}</b>
          </div>
          <div className={s.profItem}>
            {t("Oyoq", "Нога")}
            <b>{player.foot === "R" ? t("O'ng", "Правая") : player.foot === "L" ? t("Chap", "Левая") : player.foot === "B" ? t("Ikkalasi", "Обе") : "—"}</b>
          </div>
          {player.school && (
            <div className={s.profItem}>
              {t("Maktab", "Школа")}
              <b>{player.school}</b>
            </div>
          )}
          {player.phone && (
            <div className={s.profItem}>
              {t("Telefoni", "Телефон")}
              <b>{player.phone}</b>
            </div>
          )}
          {player.joined && (
            <div className={s.profItem}>
              {t("Jamoada", "В команде с")}
              <b>{d10(player.joined)}</b>
            </div>
          )}
          {player.parentName && (
            <div className={s.profItem}>
              {t("Ota-ona", "Родитель")}
              <b>{player.parentName}{player.parentPhone ? ` · ${player.parentPhone}` : ""}</b>
            </div>
          )}
          {player.emergency && (
            <div className={s.profItem}>
              {t("Favqulodda aloqa", "Экстренная связь")}
              <b>{player.emergency}</b>
            </div>
          )}
          {player.medical && (
            <div className={s.profItem} style={{ gridColumn: "1 / -1" }}>
              {t("Tibbiy", "Медицина")}
              <b>{player.medical}</b>
            </div>
          )}
        </div>
      </div>

      <PlayerFormModal
        key={`edit-${player.id}-${editing}`}
        open={editing}
        teamId={player.teamId}
        player={player}
        lang={lang}
        onClose={() => setEditing(false)}
      />

      {/* Shaxsiy maqsadlar */}
      <div className={s.cardSection}>
        <h4 className={s.cardSecTitle}>{t("Shaxsiy maqsadlar", "Личные цели")}</h4>
        {goals.map((g) => (
          <label key={g.id} className={s.goalRow}>
            <input
              type="checkbox"
              checked={!!g.done}
              onChange={() =>
                saveGoals(goals.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))
              }
            />
            <span className={g.done ? s.goalDone : undefined}>{g.text}</span>
          </label>
        ))}
        <div className={s.goalAdd}>
          <input
            className={s.goalInput}
            placeholder={t("Yangi maqsad, masalan: chap oyoq bilan aniq pas", "Новая цель, например: точный пас левой")}
            value={goalText}
            onChange={(e) => setGoalText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addGoal()}
          />
          <button type="button" className={s.miniBtn} onClick={addGoal}>+</button>
        </div>
      </div>

      {/* Davomat */}
      <div className={s.cardSection}>
        <h4 className={s.cardSecTitle}>{t("Davomat", "Посещаемость")}</h4>
        {att && att.total > 0 ? (
          <p className={s.subtle}>
            {t("Kelgan", "Присутствовал")}: <b>{att.present}</b> / {att.total}{" "}
            ({Math.round((att.present / att.total) * 100)}%)
          </p>
        ) : (
          <p className={s.subtle}>{t("Hali davomat belgilanmagan.", "Посещаемость ещё не отмечена.")}</p>
        )}
      </div>

      {/* Baholar */}
      <div className={s.cardSection}>
        <h4 className={s.cardSecTitle}>{t("Baholar", "Оценки")}</h4>
        {marking ? (
          <MarkForm player={player} age={age} lang={lang} onDone={() => setMarking(false)} />
        ) : marked ? (
          <>
            {MARK_AREAS.map((a) => {
              const v = areaAvg(marked, a.id);
              if (v == null) return null;
              const r = Math.round(v);
              return (
                <div key={a.id} className={s.areaRow}>
                  <span className={s.areaName}>{loc(a.name)}</span>
                  <span className={s.stars}>{"★".repeat(r)}{"☆".repeat(5 - r)}</span>
                  <b>{v.toFixed(1)}</b>
                </div>
              );
            })}
            <p className={s.subtle}>
              {d10(marked.date)} · {loc(MARK_LABEL[Math.max(0, Math.round(areaAvgAll(marked)) - 1)])}
            </p>
          </>
        ) : (
          <p className={s.subtle}>
            {t("Hali baholanmagan. «Baholash» tugmasini bosing.", "Ещё не оценён. Нажмите «Оценить».")}
          </p>
        )}
      </div>

      {/* Testlar */}
      <div className={s.cardSection}>
        <h4 className={s.cardSecTitle}>{t("Testlar", "Тесты")}</h4>
        <div className={s.testGrid}>
          {testsFor(age).map((def) => {
            const lt = lastTest(evals, def.id);
            if (!lt) return null;
            const series = evals
              .filter((e) => e.tests && typeof e.tests[def.id] === "number")
              .map((e) => e.tests![def.id]);
            const tr = trend(def, lt.prev, lt.v);
            return (
              <div key={def.id} className={s.testCard}>
                <div className={s.tLabel}>{loc(def.name)}</div>
                <div className={s.tVal}>
                  {fmtTest(lt.v, def.step)}
                  <span>{loc(def.unit)}</span>
                  {tr !== 0 && (
                    <span className={tr > 0 ? s.trendUp : s.trendDown}>{tr > 0 ? "▲" : "▼"}</span>
                  )}
                </div>
                {series.length > 1 && <Spark points={series} better={def.better} />}
              </div>
            );
          })}
        </div>
        {!testsFor(age).some((d) => lastTest(evals, d.id)) && (
          <p className={s.subtle}>
            {t("Hali test o'tkazilmagan — «Test kuni» dan boshlang.", "Тесты ещё не проводились — начните с «Дня тестов».")}
          </p>
        )}
      </div>

      <div className={s.cardActions}>
        <button
          type="button"
          className={s.ghost}
          onClick={() => printPlayerReport(player, team.name, evals, lang)}
        >
          🗎 {t("Ota-onaga hisobot (PDF)", "Отчёт родителям (PDF)")}
        </button>
        {!marking && (
          <button type="button" className={s.testDayBtn} onClick={() => setMarking(true)}>
            + {t("Baholash", "Оценить")}
          </button>
        )}
      </div>
    </Modal>
  );
}

function areaAvgAll(e: PlayerEval): number {
  const vals = MARK_AREAS.map((a) => areaAvg(e, a.id)).filter((x): x is number => x != null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
}

/** Tiny progress sparkline for one test series. */
function Spark({ points, better }: { points: number[]; better: "low" | "high" | null }) {
  const w = 104, h = 22, pad = 2;
  const min = Math.min(...points), max = Math.max(...points);
  const span = max - min || 1;
  const xy = points.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = points[points.length - 1], prev = points[points.length - 2];
  const good = better == null ? true : better === "low" ? last <= prev : last >= prev;
  return (
    <svg className={s.spark} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={xy.join(" ")} fill="none" stroke={good ? "#1f6b4a" : "#c0392b"} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Baholash (1–5 marks) form ─────────────────────────────────────────────
function MarkForm({ player, age, lang, onDone }: { player: Player; age: number | null; lang: Lang; onDone: () => void }) {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const t: T = (uz, ru) => (lang === "ru" ? ru : uz);
  const loc = L(lang);
  const [date, setDate] = useState(today());
  const [marks, setMarks] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");

  const save = async () => {
    if (!Object.keys(marks).length) {
      messageApi.info(t("Kamida bitta baho qo'ying", "Поставьте хотя бы одну оценку"));
      return;
    }
    try {
      await dispatch(
        upsertPlayerEval({ playerId: player.id, date, marks, note: note.trim() || undefined })
      ).unwrap();
      messageApi.success(t("Baholar saqlandi", "Оценки сохранены"));
      onDone();
    } catch {
      messageApi.error(t("Saqlab bo'lmadi", "Не удалось сохранить"));
    }
  };

  return (
    <div>
      {contextHolder}
      <div className={s.testDayBar}>
        <input type="date" className={s.dateInput} value={date} onChange={(e) => setDate(e.target.value || today())} />
        <span className={s.subtle}>1 = {loc(MARK_LABEL[0])} · 5 = {loc(MARK_LABEL[4])}</span>
      </div>
      {MARK_AREAS.map((a) => (
        <div key={a.id} className={s.markArea}>
          <p className={s.markAreaTitle}>{loc(a.name)}</p>
          {itemsFor(a.items, age).map((it) => {
            const key = `${a.id}.${it.id}`;
            return (
              <div key={it.id} className={s.markRow}>
                <span className={s.markName}>{loc(it.name)}</span>
                <span className={s.markBtns}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={marks[key] === n ? s.markOn : undefined}
                      onClick={() =>
                        setMarks((m) => {
                          const next = { ...m };
                          if (next[key] === n) delete next[key];
                          else next[key] = n;
                          return next;
                        })
                      }
                    >
                      {n}
                    </button>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      ))}
      <textarea
        className={s.noteInput}
        rows={2}
        placeholder={t("Izoh (ixtiyoriy)", "Комментарий (необязательно)")}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className={s.cardActions}>
        <button type="button" className={s.ghost} onClick={onDone}>{t("Bekor", "Отмена")}</button>
        <button type="button" className={s.testDayBtn} onClick={save}>{t("Saqlash", "Сохранить")}</button>
      </div>
    </div>
  );
}
