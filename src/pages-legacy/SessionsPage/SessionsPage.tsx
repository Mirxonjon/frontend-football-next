"use client";

// PF-style session builder: a master–detail layout. Sessions list on the left
// (date block + meta), the selected session opens on the right where drills
// are added straight into the three phases. Changes autosave (PF local-first
// feel): structural edits save immediately, text/duration edits save on blur.

import { useEffect, useRef, useState } from "react";
import { Spin, Input, InputNumber, Modal, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import { fetchTeams, createTeam } from "@/store/teams/teamsSlice";
import {
  fetchSessions,
  fetchSessionById,
  createSession,
  updateSession,
  deleteSession,
  setSessionStatus,
  type TrainingSession,
  type SessionPhase,
  type SessionStatus,
  type SessionDrillPreview,
} from "@/store/sessions/sessionsSlice";
import type { Drill } from "@/store/drills/drillsSlice";
import FT_API from "@/api/api";
import DrillPicker from "@/components/ui/DrillPicker/DrillPicker";
import DrillAnimation from "@/components/ui/DrillAnimation/DrillAnimation";
import { printSession } from "@/lib/printDoc";
import s from "./SessionsPage.module.scss";

type BuilderItem = {
  uid: string;
  phase: SessionPhase;
  drillId?: number | null;
  drill?: SessionDrillPreview | null;
  titleUz?: string | null;
  titleRu?: string | null;
  durationMin?: number | null;
};

const PHASES: { key: SessionPhase; uz: string; ru: string; dot: string }[] = [
  { key: "WARMUP", uz: "Badan qizdirish", ru: "Разминка", dot: "#e08f1e" },
  { key: "MAIN", uz: "Asosiy qism", ru: "Основная часть", dot: "#1f6b4a" },
  { key: "COOLDOWN", uz: "Yakuniy qism", ru: "Заключительная часть", dot: "#2f80ed" },
];

type StatusFilter = "ALL" | SessionStatus;

const STATUS_TABS: { key: StatusFilter; uz: string; ru: string }[] = [
  { key: "ALL", uz: "Barchasi", ru: "Все" },
  { key: "PLANNED", uz: "Rejalashtirilgan", ru: "Запланированные" },
  { key: "DONE", uz: "O'tkazilgan", ru: "Проведённые" },
  { key: "DRAFT", uz: "Qoralama", ru: "Черновики" },
];

const STATUS_META: Record<SessionStatus, { uz: string; ru: string; cls: string }> = {
  DRAFT: { uz: "Qoralama", ru: "Черновик", cls: "stDraft" },
  PLANNED: { uz: "Rejalashtirilgan", ru: "Запланировано", cls: "stPlanned" },
  DONE: { uz: "O'tkazilgan", ru: "Проведено", cls: "stDone" },
};

const today = () => new Date().toISOString().slice(0, 10);

const MONTHS_UZ = ["YAN", "FEV", "MAR", "APR", "MAY", "IYN", "IYL", "AVG", "SEN", "OKT", "NOY", "DEK"];
const MONTHS_RU = ["ЯНВ", "ФЕВ", "МАР", "АПР", "МАЙ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК"];
const DOWS_UZ = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
const DOWS_RU = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

const dateParts = (iso: string, ru: boolean) => {
  const d = new Date(iso.slice(0, 10) + "T00:00:00");
  return {
    day: d.getDate(),
    mon: (ru ? MONTHS_RU : MONTHS_UZ)[d.getMonth()],
    dow: (ru ? DOWS_RU : DOWS_UZ)[d.getDay()],
  };
};

const sumMin = (items?: { durationMin?: number | null }[] | null) =>
  (items ?? []).reduce((sm, it) => sm + (it.durationMin ?? 0), 0);

export default function SessionsPage() {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const ru = lang === "ru";
  const { list, listLoading, listError, saving } = useAppSelector((st) => st.sessions);
  const teams = useAppSelector((st) => st.teams.list);
  const t = (uz: string, ruS: string) => (ru ? ruS : uz);
  const pick = (uz?: string | null, ruS?: string | null) => (ru ? ruS : uz) || "";

  // ── Selection + local editable copy of the selected session ───────────
  const [selId, setSelId] = useState<number | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [title, setTitle] = useState("Mashg'ulot");
  const [items, setItems] = useState<BuilderItem[]>([]);
  const [schedDate, setSchedDate] = useState("");
  const [schedTime, setSchedTime] = useState("");
  const [status, setStatus] = useState<SessionStatus>("DRAFT");
  const [teamId, setTeamId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [tasks, setTasks] = useState("");
  const [place, setPlace] = useState("");
  const [equip, setEquip] = useState("");
  const [pickerPhase, setPickerPhase] = useState<SessionPhase | null>(null);

  const uidRef = useRef(1);
  const nextUid = () => `i${uidRef.current++}`;

  // List filters
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  // "Yangi mashg'ulot" / "Tahrirlash" modal (PF-style)
  const [metaModal, setMetaModal] = useState<"new" | "edit" | null>(null);
  const [mTitle, setMTitle] = useState("");
  const [mDate, setMDate] = useState(today());
  const [mTime, setMTime] = useState("16:00");
  const [mTeam, setMTeam] = useState<number | 0>(0);
  const [mNewTeam, setMNewTeam] = useState("");
  const [mNotes, setMNotes] = useState("");
  const [mTasks, setMTasks] = useState("");
  const [mPlace, setMPlace] = useState("");
  const [mEquip, setMEquip] = useState("");
  const [mStatus, setMStatus] = useState<SessionStatus>("PLANNED");
  const [mBusy, setMBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchSessions());
    dispatch(fetchTeams());
  }, [dispatch]);

  // Deep-links from the calendar: ?sel=ID opens that session,
  // ?new=YYYY-MM-DD opens the create modal preset to that date.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sel = params.get("sel");
    const nw = params.get("new");
    if (sel && !Number.isNaN(Number(sel))) {
      select(Number(sel));
    } else if (nw) {
      openNew();
      setMDate(nw);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load one session into the right panel ─────────────────────────────
  const loadLocal = (res: TrainingSession) => {
    setTitle(res.title);
    setSchedDate(res.scheduledDate ? res.scheduledDate.slice(0, 10) : "");
    setSchedTime(res.scheduledTime ?? "");
    setStatus(res.status ?? "DRAFT");
    setTeamId(res.teamId ?? null);
    setNotes(res.notes ?? "");
    setTasks(res.tasks ?? "");
    setPlace(res.place ?? "");
    setEquip(res.equipment ?? "");
    setItems(
      res.items.map((it) => ({
        uid: nextUid(),
        phase: it.phase,
        drillId: it.drillId,
        drill: it.drill,
        titleUz: it.titleUz,
        titleRu: it.titleRu,
        durationMin: it.durationMin,
      }))
    );
  };

  const select = async (id: number) => {
    setSelId(id);
    setDetailLoading(true);
    const res = await dispatch(fetchSessionById(id)).unwrap().catch(() => null);
    setDetailLoading(false);
    if (res) loadLocal(res);
  };

  // ── Autosave ───────────────────────────────────────────────────────────
  const buildPayload = (nextItems: BuilderItem[], over: Partial<Record<string, any>> = {}) => {
    const ordered = PHASES.flatMap((p) => nextItems.filter((it) => it.phase === p.key));
    return {
      title,
      scheduledDate: schedDate || null,
      scheduledTime: schedTime || null,
      status,
      teamId,
      notes: notes.trim() || null,
      tasks: tasks.trim() || null,
      place: place.trim() || null,
      equipment: equip.trim() || null,
      items: ordered.map((it, idx) => ({
        phase: it.phase,
        drillId: it.drillId ?? null,
        titleUz: it.drill ? null : it.titleUz || null,
        titleRu: it.drill ? null : it.titleRu || it.titleUz || null,
        durationMin: it.durationMin ?? null,
        notesUz: null,
        notesRu: null,
        sequenceOrder: idx,
      })),
      ...over,
    };
  };

  const persist = async (nextItems: BuilderItem[], over: Partial<Record<string, any>> = {}) => {
    if (!selId) return;
    try {
      await dispatch(updateSession({ id: selId, ...buildPayload(nextItems, over) })).unwrap();
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Saqlash uchun tizimga kiring", "Войдите, чтобы сохранить")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  // ── Item mutations (structural → save now; text → save on blur) ───────
  const addDrill = (phase: SessionPhase, d: SessionDrillPreview) =>
    setItems((prev) => {
      const next = [...prev, { uid: nextUid(), phase, drillId: d.id, drill: d }];
      persist(next);
      return next;
    });

  const addCustom = (phase: SessionPhase) =>
    setItems((prev) => [...prev, { uid: nextUid(), phase, titleUz: "", titleRu: "" }]);

  const patchItem = (uid: string, patch: Partial<BuilderItem>) =>
    setItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, ...patch } : it)));

  const removeItem = (uid: string) =>
    setItems((prev) => {
      const next = prev.filter((it) => it.uid !== uid);
      persist(next);
      return next;
    });

  const moveItem = (uid: string, dir: -1 | 1) =>
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.uid === uid);
      if (idx < 0) return prev;
      const phase = prev[idx].phase;
      let j = idx + dir;
      while (j >= 0 && j < prev.length && prev[j].phase !== phase) j += dir;
      if (j < 0 || j >= prev.length) return prev;
      const copy = prev.slice();
      [copy[idx], copy[j]] = [copy[j], copy[idx]];
      persist(copy);
      return copy;
    });

  const itemTitle = (it: BuilderItem) =>
    it.drill ? pick(it.drill.titleUz, it.drill.titleRu) : pick(it.titleUz, it.titleRu);

  const totalMinutes = sumMin(items);

  // ── Meta modal (new / edit) ────────────────────────────────────────────
  const openNew = () => {
    setMTitle("");
    setMDate(today());
    setMTime("16:00");
    setMTeam(0);
    setMNewTeam("");
    setMNotes("");
    setMTasks("");
    setMPlace("");
    setMEquip("");
    setMStatus("PLANNED");
    setMetaModal("new");
  };

  const openEdit = () => {
    setMTitle(title);
    setMDate(schedDate);
    setMTime(schedTime || "16:00");
    setMTeam(teamId ?? 0);
    setMNewTeam("");
    setMNotes(notes);
    setMTasks(tasks);
    setMPlace(place);
    setMEquip(equip);
    setMStatus(status);
    setMetaModal("edit");
  };

  const saveModal = async () => {
    setMBusy(true);
    try {
      let tid: number | null = mTeam || null;
      const newName = mNewTeam.trim().slice(0, 30);
      if (newName) {
        const created = await dispatch(createTeam({ name: newName })).unwrap();
        tid = created.id;
      }
      const meta = {
        title: mTitle.trim() || "Mashg'ulot",
        scheduledDate: mDate || null,
        scheduledTime: mTime || null,
        teamId: tid,
        notes: mNotes.trim() || null,
        tasks: mTasks.trim() || null,
        place: mPlace.trim() || null,
        equipment: mEquip.trim() || null,
      };
      if (metaModal === "new") {
        const res = await dispatch(
          createSession({ ...meta, status: mStatus, items: [] })
        ).unwrap();
        setSelId(res.id);
        loadLocal(res);
      } else if (selId) {
        // meta-only update: omit items so the backend leaves them untouched
        const res = await dispatch(
          updateSession({ id: selId, ...meta, status: mStatus } as any)
        ).unwrap();
        loadLocal(res);
      }
      setMetaModal(null);
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Tizimga kiring", "Войдите в систему")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    } finally {
      setMBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteSession(id)).unwrap();
      if (selId === id) setSelId(null);
      messageApi.success(t("O'chirildi", "Удалено"));
    } catch {
      messageApi.error(t("O'chirib bo'lmadi", "Не удалось удалить"));
    }
  };

  const markStatus = async (id: number, next: SessionStatus) => {
    try {
      await dispatch(setSessionStatus({ id, status: next })).unwrap();
      if (selId === id) setStatus(next);
    } catch {
      messageApi.error(t("Yangilab bo'lmadi", "Не удалось обновить"));
    }
  };

  // ── Run mode ───────────────────────────────────────────────────────────
  const [running, setRunning] = useState(false);
  const [runIdx, setRunIdx] = useState(0);
  const [drillCache, setDrillCache] = useState<Record<number, Drill>>({});
  const runItems = items;
  const runCurrent = running ? runItems[runIdx] : undefined;

  useEffect(() => {
    if (!running || !runCurrent?.drillId) return;
    if (drillCache[runCurrent.drillId]) return;
    FT_API.get(`/drills/${runCurrent.drillId}`)
      .then((res) => {
        const d = (res.data?.data ?? res.data) as Drill;
        setDrillCache((c) => ({ ...c, [d.id]: d }));
      })
      .catch(() => undefined);
  }, [running, runCurrent, drillCache]);

  // ── Derived list ───────────────────────────────────────────────────────
  const q = search.trim().toLowerCase();
  const filteredList = list.filter((sess) => {
    if (statusFilter !== "ALL" && (sess.status ?? "DRAFT") !== statusFilter) return false;
    if (q && !sess.title.toLowerCase().includes(q)) return false;
    return true;
  });
  const statusCount = (key: StatusFilter) =>
    key === "ALL" ? list.length : list.filter((x) => (x.status ?? "DRAFT") === key).length;

  const selTeamName = teams.find((x) => x.id === teamId)?.name ?? null;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Mashg'ulotlar", "Тренировки")}</h1>
          <p className={s.subtitle}>
            {t(
              "Mashg'ulotni tanlang va bosqichlarga mashq qo'shing.",
              "Выберите тренировку и добавляйте упражнения в этапы."
            )}
          </p>
        </div>
        <button type="button" className={s.primary} onClick={openNew}>
          + {t("Yangi mashg'ulot", "Новая тренировка")}
        </button>
      </header>

      {/* Filters */}
      <div className={s.listToolbar}>
        <div className={s.statusTabs}>
          {STATUS_TABS.map((tb) => (
            <button
              key={tb.key}
              type="button"
              className={`${s.statusTab} ${statusFilter === tb.key ? s.statusTabActive : ""}`}
              onClick={() => setStatusFilter(tb.key)}
            >
              {t(tb.uz, tb.ru)}
              <span className={s.statusTabNum}>{statusCount(tb.key)}</span>
            </button>
          ))}
        </div>
        <Input
          allowClear
          className={s.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Nom bo'yicha qidirish…", "Поиск по названию…")}
        />
      </div>

      {listLoading ? (
        <div className={s.center}>
          <Spin size="large" />
        </div>
      ) : listError && /401|unauth/i.test(listError) ? (
        <div className={s.notice}>
          {t("Mashg'ulotlaringizni saqlash uchun tizimga kiring.", "Войдите, чтобы сохранять свои тренировки.")}
        </div>
      ) : (
        <div className={s.split}>
          {/* ── Left: sessions list ── */}
          <div className={s.listCol}>
            {filteredList.map((sess) => {
              const st = STATUS_META[sess.status ?? "DRAFT"];
              const parts = sess.scheduledDate ? dateParts(sess.scheduledDate, ru) : null;
              const mins = sumMin(sess.items);
              return (
                <button
                  key={sess.id}
                  type="button"
                  className={`${s.sessCard} ${selId === sess.id ? s.sessCardOn : ""}`}
                  onClick={() => select(sess.id)}
                >
                  <span className={s.dateBlock}>
                    {parts ? (
                      <>
                        <b>{parts.day}</b>
                        <i>{parts.mon}</i>
                      </>
                    ) : (
                      <b className={s.noDate}>—</b>
                    )}
                  </span>
                  <span className={s.sessInfo}>
                    <span className={s.sessName}>{sess.title}</span>
                    <span className={s.sessMetaLine}>
                      {parts ? `${parts.dow}, ` : ""}
                      {sess.scheduledTime ?? ""}
                      {sess.team ? ` · ${sess.team.name}` : ""}
                      {` · ${mins} ${t("daq", "мин")}`}
                    </span>
                    <span className={`${s.statusBadge} ${s[st.cls]}`}>{t(st.uz, st.ru)}</span>
                  </span>
                </button>
              );
            })}
            {!filteredList.length && (
              <div className={s.emptyCol}>
                <p>{t("Mashg'ulot yo'q.", "Тренировок нет.")}</p>
                <button type="button" className={s.primary} onClick={openNew}>
                  + {t("Birinchisini yaratish", "Создать первую")}
                </button>
              </div>
            )}
          </div>

          {/* ── Right: selected session detail ── */}
          <div className={s.detailCol}>
            {!selId ? (
              <div className={s.detailEmpty}>
                {t(
                  "Chapdan mashg'ulotni tanlang yoki yangisini yarating.",
                  "Выберите тренировку слева или создайте новую."
                )}
              </div>
            ) : detailLoading ? (
              <div className={s.center}>
                <Spin />
              </div>
            ) : (
              <>
                <div className={s.detailHead}>
                  <Input
                    className={s.titleInput}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={() => persist(items)}
                    placeholder={t("Mashg'ulot nomi", "Название тренировки")}
                  />
                  <div className={s.detailActions}>
                    <button type="button" className={s.runBtn} onClick={() => { setRunIdx(0); setRunning(true); }}>
                      ► {t("Boshlash", "Начать")}
                    </button>
                    {status !== "DONE" ? (
                      <button type="button" className={s.ghost} onClick={() => markStatus(selId, "DONE")}>
                        ✓ {t("O'tkazildi", "Проведено")}
                      </button>
                    ) : (
                      <button type="button" className={s.ghost} onClick={() => markStatus(selId, "PLANNED")}>
                        ↺ {t("Rejaga", "В план")}
                      </button>
                    )}
                    <button type="button" className={s.ghost} onClick={openEdit}>
                      {t("Tahrirlash", "Изменить")}
                    </button>
                    <button
                      type="button"
                      className={s.ghost}
                      onClick={async () => {
                        const res = await dispatch(fetchSessionById(selId)).unwrap().catch(() => null);
                        if (res) printSession(res, lang);
                      }}
                    >
                      🖨 PDF
                    </button>
                    <button type="button" className={s.danger} onClick={() => handleDelete(selId)}>
                      {t("O'chirish", "Удалить")}
                    </button>
                  </div>
                </div>

                <div className={s.chipRow}>
                  {schedDate && (
                    <span className={s.chip}>
                      {(() => {
                        const p = dateParts(schedDate, ru);
                        return `${p.dow}, ${p.day} ${p.mon.toLowerCase()}`;
                      })()}
                      {schedTime ? ` · ${schedTime}` : ""}
                    </span>
                  )}
                  {selTeamName && <span className={s.chip}>{t("Guruh", "Группа")}: {selTeamName}</span>}
                  <span className={s.chipDark}>{t("Jami", "Итого")}: {totalMinutes} {t("daq", "мин")}</span>
                  <span className={`${s.statusBadge} ${s[STATUS_META[status].cls]}`}>
                    {t(STATUS_META[status].uz, STATUS_META[status].ru)}
                  </span>
                  {saving && <span className={s.savingDot}>{t("Saqlanmoqda…", "Сохранение…")}</span>}
                </div>

                {(notes || place || equip) && (
                  <div className={s.metaLine}>
                    {place && <span>📍 {place}</span>}
                    {equip && <span>🧰 {equip}</span>}
                    {notes && <span>📝 {notes}</span>}
                  </div>
                )}

                {PHASES.map((p) => {
                  const phaseItems = items.filter((it) => it.phase === p.key);
                  const phaseMin = sumMin(phaseItems);
                  return (
                    <section key={p.key} className={s.phase}>
                      <div className={s.phaseHead}>
                        <h3 className={s.phaseTitle}>
                          <span className={s.phaseDot} style={{ background: p.dot }} />
                          {t(p.uz, p.ru)}
                          <span className={s.phaseMin}>{phaseMin} {t("daq", "мин")}</span>
                        </h3>
                        <div className={s.addRow}>
                          <button type="button" className={s.addBtn} onClick={() => setPickerPhase(p.key)}>
                            + {t("Mashq qo'shish", "Добавить упр.")}
                          </button>
                          <button type="button" className={s.addBtnGhost} onClick={() => addCustom(p.key)}>
                            + {t("Matnli qadam", "Текстовый шаг")}
                          </button>
                        </div>
                      </div>

                      {phaseItems.length ? (
                        phaseItems.map((it) => (
                          <div key={it.uid} className={s.item}>
                            <div className={s.itemMain}>
                              {it.drill ? (
                                <span className={s.itemName}>{itemTitle(it)}</span>
                              ) : (
                                <Input
                                  size="small"
                                  placeholder={t("Qadam nomi", "Название шага")}
                                  value={it.titleUz ?? ""}
                                  onChange={(e) =>
                                    patchItem(it.uid, { titleUz: e.target.value, titleRu: e.target.value })
                                  }
                                  onBlur={() => persist(items)}
                                />
                              )}
                            </div>
                            <InputNumber
                              size="small"
                              min={1}
                              max={180}
                              placeholder={t("daq", "мин")}
                              value={it.durationMin ?? undefined}
                              onChange={(v) => patchItem(it.uid, { durationMin: (v as number) ?? null })}
                              onBlur={() => persist(items)}
                              className={s.dur}
                            />
                            <div className={s.itemBtns}>
                              <button type="button" onClick={() => moveItem(it.uid, -1)}>↑</button>
                              <button type="button" onClick={() => moveItem(it.uid, 1)}>↓</button>
                              <button type="button" className={s.rm} onClick={() => removeItem(it.uid)}>✕</button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className={s.phaseEmpty}>{t("Hali mashq yo'q", "Пока нет упражнений")}</div>
                      )}
                    </section>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}

      {/* Run mode overlay */}
      {running && (
        <div className={s.run}>
          {runCurrent ? (
            <>
              <div className={s.runPhase}>
                {(() => {
                  const ph = PHASES.find((x) => x.key === runCurrent.phase);
                  return ph ? t(ph.uz, ph.ru) : runCurrent.phase;
                })()}
              </div>
              <h2 className={s.runTitle}>{itemTitle(runCurrent) || t("Qadam", "Шаг")}</h2>
              {runCurrent.durationMin && (
                <div className={s.runDur}>{runCurrent.durationMin} {t("daqiqa", "мин")}</div>
              )}
              {runCurrent.drillId &&
                (drillCache[runCurrent.drillId] ? (
                  drillCache[runCurrent.drillId].isLocked ? (
                    <div className={s.runLocked}>
                      {t("Bu mashq obunachilar uchun.", "Это упражнение для подписчиков.")}
                    </div>
                  ) : drillCache[runCurrent.drillId].animation ? (
                    <DrillAnimation animation={drillCache[runCurrent.drillId].animation} />
                  ) : null
                ) : (
                  <div className={s.center}>
                    <Spin />
                  </div>
                ))}
              <div className={s.runNav}>
                <button
                  type="button"
                  className={s.ghost}
                  disabled={runIdx === 0}
                  onClick={() => setRunIdx((i) => Math.max(0, i - 1))}
                >
                  ‹ {t("Oldingi", "Назад")}
                </button>
                <span className={s.runCount}>{runIdx + 1} / {runItems.length}</span>
                <button type="button" className={s.primary} onClick={() => setRunIdx((i) => i + 1)}>
                  {runIdx + 1 >= runItems.length ? t("Tugatish", "Завершить") : t("Keyingi", "Далее")} ›
                </button>
              </div>
              <button type="button" className={s.runClose} onClick={() => setRunning(false)}>✕</button>
            </>
          ) : (
            <div className={s.done}>
              <div className={s.doneIcon}>🎉</div>
              <h2>{t("Mashg'ulot tugadi. Barakalla!", "Тренировка окончена!")}</h2>
              <button type="button" className={s.primary} onClick={() => setRunning(false)}>
                {t("Yopish", "Закрыть")}
              </button>
            </div>
          )}
        </div>
      )}

      <DrillPicker
        open={pickerPhase !== null}
        onClose={() => setPickerPhase(null)}
        onPick={(d) => pickerPhase && addDrill(pickerPhase, d)}
        t={t}
        lang={lang}
      />

      {/* PF-style meta modal: new session / edit meta */}
      <Modal
        open={metaModal !== null}
        footer={null}
        onCancel={() => setMetaModal(null)}
        width={460}
        title={metaModal === "edit" ? t("Mashg'ulotni tahrirlash", "Изменить тренировку") : t("Yangi mashg'ulot", "Новая тренировка")}
        destroyOnHidden
      >
        <div className={s.nmField}>
          <span className={s.metaLabel}>{t("Maqsad", "Цель")}</span>
          <Input
            value={mTitle}
            onChange={(e) => setMTitle(e.target.value)}
            placeholder={t("Masalan: Dribling asoslari", "Например: Основы дриблинга")}
            onPressEnter={saveModal}
          />
        </div>
        <div className={s.nmRow}>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("Sana", "Дата")}</span>
            <input type="date" className={s.dateInput} value={mDate} onChange={(e) => setMDate(e.target.value)} />
          </div>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("Vaqt", "Время")}</span>
            <input type="time" className={s.dateInput} value={mTime} onChange={(e) => setMTime(e.target.value)} />
          </div>
        </div>
        <div className={s.nmField}>
          <span className={s.metaLabel}>{t("Holat", "Статус")}</span>
          <div className={s.statusSeg}>
            {(["DRAFT", "PLANNED", "DONE"] as SessionStatus[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`${s.segBtn} ${mStatus === k ? s.segBtnActive : ""}`}
                onClick={() => setMStatus(k)}
              >
                {t(STATUS_META[k].uz, STATUS_META[k].ru)}
              </button>
            ))}
          </div>
          <span className={s.nmHint}>
            {t(
              "Qoralama — hali reja emas, ro'yxatda kulrang ko'rinadi.",
              "Черновик — ещё не план, в списке отображается серым."
            )}
          </span>
        </div>
        <div className={s.nmRow}>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("Guruh", "Группа")}</span>
            <select
              className={s.dateInput}
              value={mTeam}
              disabled={!!mNewTeam.trim()}
              onChange={(e) => setMTeam(Number(e.target.value))}
            >
              <option value={0}>{t("— Guruhsiz —", "— Без группы —")}</option>
              {teams.map((tm) => (
                <option key={tm.id} value={tm.id}>{tm.name}</option>
              ))}
            </select>
          </div>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("Yangi guruh", "Новая группа")}</span>
            <Input value={mNewTeam} maxLength={30} onChange={(e) => setMNewTeam(e.target.value)} placeholder="U14" />
          </div>
        </div>
        <span className={s.nmHint}>
          {t(
            "«Yangi guruh» yozsangiz, u yaratilib shu mashg'ulotga bog'lanadi.",
            "Если заполнить «Новая группа», она создастся и привяжется к тренировке."
          )}
        </span>

        <div className={s.nmField} style={{ marginTop: 14 }}>
          <span className={s.metaLabel}>{t("Izoh", "Заметка")}</span>
          <textarea className={s.nmTextarea} rows={2} value={mNotes} onChange={(e) => setMNotes(e.target.value)} />
        </div>

        <div className={s.nmSec}>{t("Konspekt uchun (ixtiyoriy)", "Для конспекта (необязательно)")}</div>
        <div className={s.nmField}>
          <span className={s.metaLabel}>{t("Mashg'ulot vazifalari", "Задачи тренировки")}</span>
          <textarea
            className={s.nmTextarea}
            rows={3}
            value={mTasks}
            onChange={(e) => setMTasks(e.target.value)}
            placeholder={t("1. Ta'limiy: …\n2. Rivojlantiruvchi: …\n3. Tarbiyaviy: …", "1. Образовательная: …\n2. Развивающая: …\n3. Воспитательная: …")}
          />
        </div>
        <div className={s.nmRow}>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("O'tkaziladigan joy", "Место проведения")}</span>
            <Input value={mPlace} onChange={(e) => setMPlace(e.target.value)} placeholder={t("Masalan: 2-maydon, sun'iy qoplama", "Например: 2-е поле, искусственное")} />
          </div>
          <div className={s.nmField}>
            <span className={s.metaLabel}>{t("Inventar", "Инвентарь")}</span>
            <Input value={mEquip} onChange={(e) => setMEquip(e.target.value)} placeholder={t("20 ta to'p, 30 ta fishka…", "20 мячей, 30 фишек…")} />
          </div>
        </div>
        <div className={s.nmActions}>
          <button type="button" className={s.ghost} onClick={() => setMetaModal(null)}>
            {t("Bekor qilish", "Отмена")}
          </button>
          <button type="button" className={s.primary} disabled={mBusy} onClick={saveModal}>
            {mBusy ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
          </button>
        </div>
      </Modal>
    </div>
  );
}
