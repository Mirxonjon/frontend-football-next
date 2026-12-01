"use client";

// PF "Taqvim" + more: week view (PF-style day columns), a month grid on top of
// it, and the season-block planner as the third tab. Sessions created in the
// builder appear here; day cells deep-link back to /sessions.

import { useEffect, useRef, useState } from "react";
import { Spin, Input, InputNumber, Select, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import { useNavigate } from "@/lib/router-compat";
import {
  fetchSeasonPlans,
  fetchSeasonPlanById,
  createSeasonPlan,
  updateSeasonPlan,
  deleteSeasonPlan,
  type SeasonBlockKind,
} from "@/store/seasonPlans/seasonPlansSlice";
import type { TrainingSession, SessionStatus } from "@/store/sessions/sessionsSlice";
import { printSeasonPlan } from "@/lib/printDoc";
import FT_API from "@/api/api";
import s from "./SeasonPlanPage.module.scss";

type BuilderBlock = {
  uid: string;
  kind: SeasonBlockKind;
  titleUz: string;
  titleRu: string;
  weeks: number;
  focusUz?: string;
  focusRu?: string;
};

const KINDS: Record<SeasonBlockKind, { uz: string; ru: string; color: string }> = {
  PREP: { uz: "Tayyorgarlik", ru: "Подготовка", color: "#2f80ed" },
  COMP: { uz: "Musobaqa", ru: "Соревнования", color: "#1f6b4a" },
  TRANS: { uz: "O'tish", ru: "Переход", color: "#e08f1e" },
};

const TEMPLATE: Omit<BuilderBlock, "uid">[] = [
  { kind: "PREP", titleUz: "Umumiy jismoniy tayyorgarlik", titleRu: "Общая физподготовка", weeks: 2 },
  { kind: "PREP", titleUz: "Maxsus jismoniy tayyorgarlik", titleRu: "Специальная физподготовка", weeks: 2 },
  { kind: "PREP", titleUz: "Mavsum oldi o'yinlari", titleRu: "Предсезонные игры", weeks: 2 },
  { kind: "COMP", titleUz: "Musobaqa davri, 1-yarim", titleRu: "Соревнования, 1-я половина", weeks: 14 },
  { kind: "COMP", titleUz: "Musobaqa davri, 2-yarim", titleRu: "Соревнования, 2-я половина", weeks: 14 },
  { kind: "TRANS", titleUz: "O'tish davri", titleRu: "Переходный период", weeks: 4 },
];

// ── Calendar helpers ────────────────────────────────────────────────────────
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
/** Monday of the given date's week. */
const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

const DOWS_UZ = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
const DOWS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const MONTHS_UZ = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const MONTHS_RU = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const MON_SHORT_UZ = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const MON_SHORT_RU = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

const STATUS_DOT: Record<SessionStatus, string> = {
  DRAFT: "#94a3b8",
  PLANNED: "#2f80ed",
  DONE: "#1f6b4a",
};

export default function SeasonPlanPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const ru = lang === "ru";
  const t = (uz: string, ruS: string) => (ru ? ruS : uz);
  const pick = (uz?: string | null, ruS?: string | null) => (ru ? ruS : uz) || "";
  const { list, listLoading, listError, saving } = useAppSelector((st) => st.seasonPlans);

  const [tab, setTab] = useState<"week" | "month" | "season">("week");

  // ── Calendar state: sessions of the visible range ──────────────────────
  const [anchor, setAnchor] = useState(() => new Date());
  const [calSessions, setCalSessions] = useState<TrainingSession[]>([]);
  const [calLoading, setCalLoading] = useState(false);

  const weekStart = mondayOf(anchor);
  const monthFirst = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const gridStart = mondayOf(monthFirst);
  const rangeFrom = tab === "week" ? weekStart : gridStart;
  const rangeTo = tab === "week" ? addDays(weekStart, 6) : addDays(gridStart, 41);

  useEffect(() => {
    if (tab === "season") return;
    let alive = true;
    setCalLoading(true);
    FT_API.get("/me/sessions", { params: { from: iso(rangeFrom), to: iso(rangeTo) } })
      .then((res) => {
        if (!alive) return;
        setCalSessions((res.data?.data ?? res.data ?? []) as TrainingSession[]);
      })
      .catch(() => alive && setCalSessions([]))
      .finally(() => alive && setCalLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, iso(rangeFrom), iso(rangeTo)]);

  const byDay = new Map<string, TrainingSession[]>();
  for (const sess of calSessions) {
    if (!sess.scheduledDate) continue;
    const key = String(sess.scheduledDate).slice(0, 10);
    const arr = byDay.get(key) ?? [];
    arr.push(sess);
    byDay.set(key, arr);
  }
  byDay.forEach((arr) =>
    arr.sort((a, b) => (a.scheduledTime ?? "99").localeCompare(b.scheduledTime ?? "99"))
  );

  const todayIso = iso(new Date());
  const shift = (n: number) =>
    setAnchor((a) => (tab === "week" ? addDays(a, n * 7) : new Date(a.getFullYear(), a.getMonth() + n, 1)));

  const sumMin = (sess: TrainingSession) =>
    (sess.items ?? []).reduce((sm, it) => sm + (it.durationMin ?? 0), 0);

  const SessEntry = ({ sess }: { sess: TrainingSession }) => (
    <button
      type="button"
      className={s.calSess}
      onClick={() => navigate(`/sessions?sel=${sess.id}`)}
      title={sess.title}
    >
      <span className={s.calSessTop}>
        <i style={{ background: STATUS_DOT[sess.status ?? "DRAFT"] }} />
        {sess.scheduledTime ?? "—"}
        {sess.team ? ` · ${sess.team.name}` : ""}
      </span>
      <span className={s.calSessName}>
        {sess.title} · {sumMin(sess)} {t("daq", "мин")}
      </span>
    </button>
  );

  // ── Season planner (existing builder) ──────────────────────────────────
  const [mode, setMode] = useState<"list" | "build">("list");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("Mavsum rejasi");
  const [startDate, setStartDate] = useState("");
  const [blocks, setBlocks] = useState<BuilderBlock[]>([]);
  const uidRef = useRef(1);
  const nextUid = () => `b${uidRef.current++}`;

  useEffect(() => {
    dispatch(fetchSeasonPlans());
  }, [dispatch]);

  const startNew = () => {
    setEditingId(null);
    setTitle("Mavsum rejasi");
    setStartDate("");
    setBlocks([]);
    setMode("build");
  };

  const editPlan = async (id: number) => {
    const res = await dispatch(fetchSeasonPlanById(id)).unwrap().catch(() => null);
    if (!res) return;
    setEditingId(res.id);
    setTitle(res.title);
    setStartDate(res.startDate ? res.startDate.slice(0, 10) : "");
    setBlocks(
      res.blocks.map((b) => ({
        uid: nextUid(),
        kind: b.kind,
        titleUz: b.titleUz ?? "",
        titleRu: b.titleRu ?? "",
        weeks: b.weeks,
        focusUz: b.focusUz ?? "",
        focusRu: b.focusRu ?? "",
      }))
    );
    setMode("build");
  };

  const applyTemplate = () => setBlocks(TEMPLATE.map((b) => ({ ...b, uid: nextUid() })));
  const addBlock = () =>
    setBlocks((prev) => [...prev, { uid: nextUid(), kind: "PREP", titleUz: "", titleRu: "", weeks: 1 }]);
  const patchBlock = (uid: string, patch: Partial<BuilderBlock>) =>
    setBlocks((prev) => prev.map((b) => (b.uid === uid ? { ...b, ...patch } : b)));
  const removeBlock = (uid: string) => setBlocks((prev) => prev.filter((b) => b.uid !== uid));
  const moveBlock = (uid: string, dir: -1 | 1) =>
    setBlocks((prev) => {
      const i = prev.findIndex((b) => b.uid === uid);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const copy = prev.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const totalWeeks = blocks.reduce((sum, b) => sum + (b.weeks || 0), 0);

  const handleSave = async () => {
    const payload = {
      title,
      startDate: startDate || null,
      blocks: blocks.map((b, idx) => ({
        kind: b.kind,
        titleUz: b.titleUz || null,
        titleRu: b.titleRu || b.titleUz || null,
        weeks: b.weeks || 1,
        focusUz: b.focusUz || null,
        focusRu: b.focusRu || null,
        sequenceOrder: idx,
      })),
    };
    try {
      if (editingId) {
        await dispatch(updateSeasonPlan({ id: editingId, ...payload })).unwrap();
      } else {
        await dispatch(createSeasonPlan(payload)).unwrap();
      }
      messageApi.success(t("Saqlandi", "Сохранено"));
      setMode("list");
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Saqlash uchun tizimga kiring", "Войдите, чтобы сохранить")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────
  const periodLabel =
    tab === "week"
      ? `${weekStart.getDate()} ${(ru ? MON_SHORT_RU : MON_SHORT_UZ)[weekStart.getMonth()]} – ${addDays(weekStart, 6).getDate()} ${(ru ? MON_SHORT_RU : MON_SHORT_UZ)[addDays(weekStart, 6).getMonth()]}`
      : `${(ru ? MONTHS_RU : MONTHS_UZ)[anchor.getMonth()]} ${anchor.getFullYear()}`;

  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Taqvim", "Календарь")}</h1>
          <p className={s.subtitle}>
            {tab === "season"
              ? t("Yilni bloklar va haftalarga bo'lib rejalashtiring.", "Планируйте год по блокам и неделям.")
              : t("Haftalik va oylik mashg'ulotlar.", "Тренировки по неделям и месяцам.")}
          </p>
        </div>
        {tab === "season" ? (
          mode === "list" ? (
            <button type="button" className={s.primary} onClick={startNew}>
              + {t("Yangi reja", "Новый план")}
            </button>
          ) : (
            <button type="button" className={s.ghost} onClick={() => setMode("list")}>
              ← {t("Ortga", "Назад")}
            </button>
          )
        ) : (
          <div className={s.calNav}>
            <button type="button" className={s.ghost} onClick={() => shift(-1)}>
              ‹ {tab === "week" ? t("Oldingi hafta", "Пред. неделя") : t("Oldingi oy", "Пред. месяц")}
            </button>
            <button type="button" className={s.ghost} onClick={() => setAnchor(new Date())}>
              {t("Bugun", "Сегодня")}
            </button>
            <button type="button" className={s.ghost} onClick={() => shift(1)}>
              {tab === "week" ? t("Keyingi hafta", "След. неделя") : t("Keyingi oy", "След. месяц")} ›
            </button>
          </div>
        )}
      </header>

      {/* View tabs (PF: Hafta | Mavsum rejasi — plus our month view) */}
      <div className={s.viewTabs}>
        <button type="button" className={`${s.viewTab} ${tab === "week" ? s.viewTabOn : ""}`} onClick={() => setTab("week")}>
          🗓 {t("Hafta", "Неделя")}
        </button>
        <button type="button" className={`${s.viewTab} ${tab === "month" ? s.viewTabOn : ""}`} onClick={() => setTab("month")}>
          🗓 {t("Oy", "Месяц")}
        </button>
        <button type="button" className={`${s.viewTab} ${tab === "season" ? s.viewTabOn : ""}`} onClick={() => setTab("season")}>
          📋 {t("Mavsum rejasi", "План сезона")}
        </button>
        {tab !== "season" && <span className={s.periodLabel}>{periodLabel}</span>}
      </div>

      {/* ── Week view ── */}
      {tab === "week" && (
        <div className={s.weekGrid}>
          {Array.from({ length: 7 }, (_, i) => {
            const day = addDays(weekStart, i);
            const key = iso(day);
            const isToday = key === todayIso;
            const daySessions = byDay.get(key) ?? [];
            return (
              <div key={key} className={`${s.dayCol} ${isToday ? s.dayColToday : ""}`}>
                <div className={s.dayHead}>
                  <b>{(ru ? DOWS_RU : DOWS_UZ)[i]}</b>
                  <span>
                    {day.getDate()} {(ru ? MON_SHORT_RU : MON_SHORT_UZ)[day.getMonth()]}
                  </span>
                </div>
                <div className={s.dayBody}>
                  {calLoading ? null : daySessions.map((sess) => <SessEntry key={sess.id} sess={sess} />)}
                </div>
                <button type="button" className={s.dayAdd} onClick={() => navigate(`/sessions?new=${key}`)}>
                  + {t("Mashg'ulot", "Тренировка")}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Month view ── */}
      {tab === "month" && (
        <div className={s.monthWrap}>
          <div className={s.monthDows}>
            {(ru ? DOWS_RU : DOWS_UZ).map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className={s.monthGrid}>
            {Array.from({ length: 42 }, (_, i) => {
              const day = addDays(gridStart, i);
              const key = iso(day);
              const inMonth = day.getMonth() === anchor.getMonth();
              const isToday = key === todayIso;
              const daySessions = byDay.get(key) ?? [];
              return (
                <div key={key} className={`${s.monthCell} ${inMonth ? "" : s.outMonth} ${isToday ? s.monthToday : ""}`}>
                  <button type="button" className={s.monthDayNum} onClick={() => navigate(`/sessions?new=${key}`)} title={t("Mashg'ulot qo'shish", "Добавить тренировку")}>
                    {day.getDate()}
                  </button>
                  {daySessions.slice(0, 3).map((sess) => (
                    <button
                      key={sess.id}
                      type="button"
                      className={s.monthSess}
                      style={{ borderLeftColor: STATUS_DOT[sess.status ?? "DRAFT"] }}
                      onClick={() => navigate(`/sessions?sel=${sess.id}`)}
                      title={`${sess.scheduledTime ?? ""} ${sess.title}`}
                    >
                      {sess.scheduledTime ? `${sess.scheduledTime} ` : ""}
                      {sess.title}
                    </button>
                  ))}
                  {daySessions.length > 3 && (
                    <span className={s.monthMore}>+{daySessions.length - 3}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Season planner (unchanged flows) ── */}
      {tab === "season" &&
        (mode === "list" ? (
          listLoading ? (
            <div className={s.center}>
              <Spin size="large" />
            </div>
          ) : listError && /401|unauth/i.test(listError) ? (
            <div className={s.notice}>
              {t("Rejalaringizni saqlash uchun tizimga kiring.", "Войдите, чтобы сохранять планы.")}
            </div>
          ) : list.length ? (
            <div className={s.planList}>
              {list.map((plan) => {
                const tw = plan.blocks.reduce((sum, b) => sum + b.weeks, 0);
                return (
                  <div key={plan.id} className={s.planRow}>
                    <button type="button" className={s.planMain} onClick={() => editPlan(plan.id)}>
                      <div className={s.planName}>{plan.title}</div>
                      <div className={s.timeline}>
                        {plan.blocks.map((b, i) => (
                          <span
                            key={i}
                            className={s.seg}
                            style={{ flexGrow: b.weeks, background: KINDS[b.kind].color }}
                            title={`${pick(b.titleUz, b.titleRu)} — ${b.weeks} ${t("hafta", "нед")}`}
                          />
                        ))}
                      </div>
                      <div className={s.planMeta}>
                        {tw} {t("hafta", "недель")} · {plan.blocks.length} {t("blok", "блоков")}
                      </div>
                    </button>
                    <div className={s.planActions}>
                      <button type="button" className={s.ghost} onClick={() => printSeasonPlan(plan, lang)} title={t("PDF / chop etish", "PDF / печать")}>
                        🖨 PDF
                      </button>
                      <button type="button" className={s.danger} onClick={() => dispatch(deleteSeasonPlan(plan.id))}>
                        {t("O'chirish", "Удалить")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={s.empty}>
              <p>{t("Hali mavsum rejasi yo'q.", "Пока нет планов сезона.")}</p>
              <button type="button" className={s.primary} onClick={startNew}>
                + {t("Birinchisini tuzish", "Создать первый")}
              </button>
            </div>
          )
        ) : (
          <div className={s.builder}>
            <div className={s.topInputs}>
              <Input
                className={s.titleInput}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("Reja nomi", "Название плана")}
              />
              <input
                type="date"
                className={s.dateInput}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className={s.builderActions}>
              <button type="button" className={s.templateBtn} onClick={applyTemplate}>
                {t("Tayyor shablon", "Готовый шаблон")}
              </button>
              <span className={s.subtle}>
                {t("Jami", "Итого")}: {totalWeeks} {t("hafta", "недель")}
              </span>
            </div>

            {totalWeeks > 0 && (
              <div className={s.timelineBig}>
                {blocks.map((b) => (
                  <span key={b.uid} className={s.segBig} style={{ flexGrow: b.weeks || 1, background: KINDS[b.kind].color }}>
                    {b.weeks}
                  </span>
                ))}
              </div>
            )}

            <div className={s.blocks}>
              {blocks.map((b) => (
                <div key={b.uid} className={s.blockCard}>
                  <div className={s.blockTop}>
                    <Select
                      size="small"
                      value={b.kind}
                      onChange={(v) => patchBlock(b.uid, { kind: v as SeasonBlockKind })}
                      options={(Object.keys(KINDS) as SeasonBlockKind[]).map((k) => ({
                        value: k,
                        label: t(KINDS[k].uz, KINDS[k].ru),
                      }))}
                      style={{ width: 130 }}
                    />
                    <InputNumber
                      size="small"
                      min={1}
                      max={52}
                      value={b.weeks}
                      onChange={(v) => patchBlock(b.uid, { weeks: (v as number) || 1 })}
                      addonAfter={t("hafta", "нед")}
                      style={{ width: 120 }}
                    />
                    <div className={s.blockBtns}>
                      <button type="button" onClick={() => moveBlock(b.uid, -1)}>↑</button>
                      <button type="button" onClick={() => moveBlock(b.uid, 1)}>↓</button>
                      <button type="button" className={s.rm} onClick={() => removeBlock(b.uid)}>✕</button>
                    </div>
                  </div>
                  <Input
                    size="small"
                    placeholder={t("Blok nomi", "Название блока")}
                    value={ru ? b.titleRu : b.titleUz}
                    onChange={(e) =>
                      patchBlock(
                        b.uid,
                        ru
                          ? { titleRu: e.target.value }
                          : { titleUz: e.target.value, titleRu: b.titleRu || e.target.value }
                      )
                    }
                    className={s.blockTitle}
                  />
                </div>
              ))}
            </div>

            <div className={s.addRow}>
              <button type="button" className={s.addBtn} onClick={addBlock}>
                + {t("Blok", "Блок")}
              </button>
            </div>

            <div className={s.saveBar}>
              <button
                type="button"
                className={s.primary}
                disabled={saving || blocks.length === 0}
                onClick={handleSave}
              >
                {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
              </button>
            </div>
          </div>
        ))}
    </div>
  );
}
