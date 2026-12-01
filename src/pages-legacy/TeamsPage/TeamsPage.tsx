"use client";

import { useEffect, useState } from "react";
import { Spin, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  fetchTeams,
  fetchTeamById,
  deleteTeam,
  removePlayer,
  fetchAttendance,
  fetchAttendanceLog,
  saveAttendance,
  teamsActions,
  type AttendanceRow,
} from "@/store/teams/teamsSlice";
import FT_API from "@/api/api";
import DevTab from "@/components/ui/PlayerDev/PlayerDev";
import { GroupFormModal, PlayerFormModal } from "@/components/ui/PlayerDev/TeamForms";
import s from "./TeamsPage.module.scss";

const today = () => new Date().toISOString().slice(0, 10);

export default function TeamsPage() {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);
  const {
    list,
    listLoading,
    listError,
    current,
    currentLoading,
    attendance,
    attendanceLoading,
    saving,
  } = useAppSelector((st) => st.teams);

  const [mode, setMode] = useState<"list" | "detail">("list");
  const [tab, setTab] = useState<"att" | "log" | "dev" | "players">("att");
  const [groupModal, setGroupModal] = useState(false);
  const [playerModal, setPlayerModal] = useState(false);
  const [date, setDate] = useState(today());
  const [daySession, setDaySession] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchTeams());
  }, [dispatch]);

  const openTeam = async (id: number) => {
    await dispatch(fetchTeamById(id));
    setMode("detail");
  };

  useEffect(() => {
    if (mode === "detail" && current) {
      dispatch(fetchAttendance({ teamId: current.id, date }));
    }
  }, [mode, current, date, dispatch]);

  // That day's scheduled session title (shown above attendance, PF-style)
  useEffect(() => {
    if (mode !== "detail" || tab !== "att") return;
    let alive = true;
    FT_API.get("/me/sessions", { params: { from: date, to: date } })
      .then((res) => {
        const list = res.data?.data ?? res.data ?? [];
        if (alive) setDaySession(list[0]?.title ?? null);
      })
      .catch(() => alive && setDaySession(null));
    return () => {
      alive = false;
    };
  }, [mode, tab, date]);

  // Attendance log when its tab opens
  useEffect(() => {
    if (mode === "detail" && tab === "log" && current) {
      dispatch(fetchAttendanceLog(current.id));
    }
  }, [mode, tab, current, dispatch]);

  const handleSaveAttendance = async () => {
    if (!current || !attendance) return;
    try {
      await dispatch(
        saveAttendance({
          teamId: current.id,
          date,
          // only rows the coach actually marked — untouched players stay unrecorded
          records: attendance.players
            .filter((p) => !p.unmarked)
            .map((p) => ({
              playerId: p.playerId,
              present: p.present,
              why: p.why ?? undefined,
            })),
        })
      ).unwrap();
      messageApi.success(t("Davomat saqlandi", "Посещаемость сохранена"));
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Tizimga kiring", "Войдите в систему")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  // PF status of a row: came | late | absent | ill/inj/exc | none (unmarked)
  const rowStatus = (p: AttendanceRow) =>
    p.unmarked ? "none" : p.present ? (p.why === "late" ? "late" : "came") : p.why ? p.why : "absent";

  const counters = (attendance?.players ?? []).reduce(
    (c, p) => {
      const st = rowStatus(p);
      if (st === "came") c.came++;
      else if (st === "late") c.late++;
      else if (st === "absent") c.absent++;
      else if (st !== "none") c.excused++;
      return c;
    },
    { came: 0, late: 0, absent: 0, excused: 0 }
  );

  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Jamoa va davomat", "Команда и посещаемость")}</h1>
          <p className={s.subtitle}>
            {t(
              "Guruhlar, o'yinchilar va har bir mashg'ulot davomati.",
              "Группы, игроки и посещаемость каждой тренировки."
            )}
          </p>
        </div>
        {mode === "detail" ? (
          <button type="button" className={s.ghost} onClick={() => setMode("list")}>
            ← {t("Ortga", "Назад")}
          </button>
        ) : (
          <button type="button" className={s.primary} onClick={() => setGroupModal(true)}>
            + {t("Yangi guruh", "Новая группа")}
          </button>
        )}
      </header>

      {mode === "list" ? (
        <>
          {listLoading ? (
            <div className={s.center}>
              <Spin size="large" />
            </div>
          ) : listError && /401|unauth/i.test(listError) ? (
            <div className={s.notice}>
              {t(
                "Jamoalaringizni ko'rish uchun tizimga kiring.",
                "Войдите, чтобы видеть свои команды."
              )}
            </div>
          ) : list.length ? (
            <div className={s.teamList}>
              {list.map((team) => (
                <div key={team.id} className={s.teamRow}>
                  <button
                    type="button"
                    className={s.teamMain}
                    onClick={() => openTeam(team.id)}
                  >
                    <span className={s.teamName}>{team.name}</span>
                    <span className={s.teamMeta}>
                      {team._count?.players ?? team.players?.length ?? 0}{" "}
                      {t("o'yinchi", "игроков")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={s.danger}
                    onClick={() => dispatch(deleteTeam(team.id))}
                  >
                    {t("O'chirish", "Удалить")}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className={s.empty}>{t("Hali jamoa yo'q.", "Пока нет команд.")}</div>
          )}
        </>
      ) : currentLoading && !current ? (
        <div className={s.center}>
          <Spin size="large" />
        </div>
      ) : current ? (
        <div className={s.detail}>
          <h2 className={s.teamTitle}>{current.name}</h2>

          <div className={s.detailTabs}>
            <button
              type="button"
              className={`${s.detailTab} ${tab === "att" ? s.detailTabOn : ""}`}
              onClick={() => setTab("att")}
            >
              {t("Davomat", "Посещаемость")}
            </button>
            <button
              type="button"
              className={`${s.detailTab} ${tab === "log" ? s.detailTabOn : ""}`}
              onClick={() => setTab("log")}
            >
              {t("Davomat jurnali", "Журнал")}
            </button>
            <button
              type="button"
              className={`${s.detailTab} ${tab === "dev" ? s.detailTabOn : ""}`}
              onClick={() => setTab("dev")}
            >
              {t("Rivojlanish", "Развитие")}
            </button>
            <button
              type="button"
              className={`${s.detailTab} ${tab === "players" ? s.detailTabOn : ""}`}
              onClick={() => setTab("players")}
            >
              {t("O'yinchilar", "Игроки")}
            </button>
          </div>

          {tab === "dev" ? (
            <DevTab team={current} />
          ) : tab === "log" ? (
            <AttendanceLogTab
              teamId={current.id}
              lang={lang}
              onEdit={(d) => {
                setDate(d);
                setTab("att");
              }}
            />
          ) : tab === "players" ? (
            <section className={s.block}>
              <div className={s.blockHead}>
                <h3 className={s.blockTitle}>
                  {t("O'yinchilar", "Игроки")}{" "}
                  <span className={s.subtle}>({(current.players ?? []).length})</span>
                </h3>
                <button type="button" className={s.primary} onClick={() => setPlayerModal(true)}>
                  + {t("O'yinchi qo'shish", "Добавить игрока")}
                </button>
              </div>
              <div className={s.players}>
                {(current.players ?? []).map((p) => (
                  <div key={p.id} className={s.playerRow}>
                    <span className={s.playerNum}>{p.number ?? "–"}</span>
                    <span className={s.playerName}>
                      {p.name}
                      {p.position && (
                        <span className={s.attPos}>
                          {{ GK: t("Darvozabon", "Вратарь"), DF: t("Himoyachi", "Защитник"), MF: t("Yarim himoyachi", "Полузащитник"), FW: t("Hujumchi", "Нападающий") }[p.position]}
                          {p.birthDate ? ` · ${String(p.birthDate).slice(0, 4)}` : p.born ? ` · ${p.born}` : ""}
                        </span>
                      )}
                    </span>
                    <button type="button" className={s.rm} onClick={() => dispatch(removePlayer(p.id))}>
                      ✕
                    </button>
                  </div>
                ))}
                {!(current.players ?? []).length && (
                  <div className={s.emptyPlayers}>
                    <div className={s.emptyIcon}>👤</div>
                    <div className={s.emptyTitle}>
                      {t("Bu guruhda hali o'yinchi yo'q", "В этой группе пока нет игроков")}
                    </div>
                    <button type="button" className={s.primary} onClick={() => setPlayerModal(true)}>
                      + {t("O'yinchi qo'shish", "Добавить игрока")}
                    </button>
                  </div>
                )}
              </div>
            </section>
          ) : (
          <section className={s.attPanel}>
            {/* Panel head: date + session + bulk action */}
            <div className={s.attHead}>
              <div className={s.attHeadLeft}>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value || today())}
                  className={s.dateInput}
                />
                {date !== today() && (
                  <button type="button" className={s.ghost} onClick={() => setDate(today())}>
                    {t("Bugun", "Сегодня")}
                  </button>
                )}
                {daySession && (
                  <span className={s.sessChip}>⚽ {daySession}</span>
                )}
              </div>
              {attendance && attendance.players.length > 0 && (
                <button
                  type="button"
                  className={s.allCameBtn}
                  onClick={() => dispatch(teamsActions.allCame())}
                >
                  ✓ {t("Hammasi keldi", "Все пришли")}
                </button>
              )}
            </div>

            {attendanceLoading ? (
              <div className={s.center}>
                <Spin />
              </div>
            ) : attendance && attendance.players.length ? (
              <>
                <div className={s.counters}>
                  <span className={`${s.counter} ${s.cCame}`}>✓ {counters.came}</span>
                  <span className={`${s.counter} ${s.cLate}`}>{t("Kechikdi", "Опозд.")} {counters.late}</span>
                  <span className={`${s.counter} ${s.cAbsent}`}>✕ {counters.absent}</span>
                  <span className={`${s.counter} ${s.cExc}`}>{t("Sababli", "Прич.")} {counters.excused}</span>
                  <span className={s.counterTotal}>
                    {counters.came + counters.late}/{attendance.players.length} {t("keldi", "пришли")}
                  </span>
                </div>

                <div className={s.attList}>
                  {attendance.players.map((p) => {
                    const st = rowStatus(p);
                    const pos = p.position
                      ? {
                          GK: t("Darvozabon", "Вратарь"),
                          DF: t("Himoyachi", "Защитник"),
                          MF: t("Yarim himoyachi", "Полузащитник"),
                          FW: t("Hujumchi", "Нападающий"),
                        }[p.position]
                      : null;
                    const setSt = (status: string) =>
                      dispatch(teamsActions.setLocalStatus({ playerId: p.playerId, status }));
                    const rowCls =
                      st === "came" ? s.rowCame
                      : st === "late" ? s.rowLate
                      : st === "absent" ? s.rowAbsent
                      : st === "none" ? ""
                      : s.rowExc;
                    return (
                      <div key={p.playerId} className={`${s.attRow2} ${rowCls}`}>
                        <div className={s.attWho}>
                          <span className={s.playerNum}>{p.number ?? "–"}</span>
                          <span className={s.attNameBox}>
                            <span className={s.playerName}>{p.name}</span>
                            {pos && <span className={s.attPos}>{pos}</span>}
                          </span>
                        </div>
                        <div className={s.stBtns}>
                          <button
                            type="button"
                            className={`${s.stBtn} ${st === "came" ? s.stCame : ""}`}
                            onClick={() => setSt("came")}
                            title={t("Keldi", "Пришёл")}
                          >
                            ✓ {t("Keldi", "Пришёл")}
                          </button>
                          <button
                            type="button"
                            className={`${s.stBtn} ${st === "late" ? s.stLate : ""}`}
                            onClick={() => setSt("late")}
                          >
                            {t("Kechikdi", "Опоздал")}
                          </button>
                          <button
                            type="button"
                            className={`${s.stBtn} ${st === "absent" ? s.stAbsent : ""}`}
                            onClick={() => setSt("absent")}
                          >
                            ✕ {t("Kelmadi", "Не пришёл")}
                          </button>
                          <select
                            className={`${s.stSelect} ${
                              st === "ill" || st === "inj" || st === "exc" ? s.stExcOn : ""
                            }`}
                            value={st === "ill" || st === "inj" || st === "exc" ? st : ""}
                            onChange={(e) => e.target.value && setSt(e.target.value)}
                          >
                            <option value="">{t("Sababli…", "Причина…")}</option>
                            <option value="ill">{t("Kasal", "Болен")}</option>
                            <option value="inj">{t("Jarohat", "Травма")}</option>
                            <option value="exc">{t("Ruxsat bilan", "С разрешения")}</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={s.attFoot}>
                  <button
                    type="button"
                    className={s.primary}
                    disabled={saving}
                    onClick={handleSaveAttendance}
                  >
                    {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Davomatni saqlash", "Сохранить посещаемость")}
                  </button>
                </div>
              </>
            ) : (
              <div className={s.emptyPlayers}>
                <div className={s.emptyIcon}>👤</div>
                <div className={s.emptyTitle}>
                  {t("Bu guruhda hali o'yinchi yo'q", "В этой группе пока нет игроков")}
                </div>
                <p className={s.subtle}>
                  {t(
                    "«O'yinchilar» tabida qo'shing — keyin davomat bir bosishda belgilanadi.",
                    "Добавьте во вкладке «Игроки» — потом посещаемость в одно касание."
                  )}
                </p>
                <button type="button" className={s.primary} onClick={() => setPlayerModal(true)}>
                  + {t("O'yinchi qo'shish", "Добавить игрока")}
                </button>
              </div>
            )}
          </section>
          )}
        </div>
      ) : null}

      <GroupFormModal
        open={groupModal}
        existing={list.map((x) => x.name)}
        lang={lang}
        onClose={() => setGroupModal(false)}
      />
      {current && (
        <PlayerFormModal
          open={playerModal}
          teamId={current.id}
          lang={lang}
          onClose={() => setPlayerModal(false)}
        />
      )}
    </div>
  );
}

const LOG_DOWS_UZ = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
const LOG_DOWS_RU = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const LOG_MON_UZ = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const LOG_MON_RU = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

/** PF "Davomat jurnali": per-date counts; a row expands into the full
 *  who-came list for that day (fetched on first open). */
function AttendanceLogTab({
  teamId,
  lang,
  onEdit,
}: {
  teamId: number;
  lang: string;
  onEdit: (date: string) => void;
}) {
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);
  const { attendanceLog, attendanceLogLoading } = useAppSelector((st) => st.teams);
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, AttendanceRow[]>>({});
  const [detailLoading, setDetailLoading] = useState(false);

  const fmt = (isoStr: string) => {
    const d = new Date(isoStr + "T00:00:00");
    const dows = lang === "ru" ? LOG_DOWS_RU : LOG_DOWS_UZ;
    const mons = lang === "ru" ? LOG_MON_RU : LOG_MON_UZ;
    return `${dows[d.getDay()]}, ${d.getDate()}-${mons[d.getMonth()]} ${d.getFullYear()}`;
  };

  const toggle = async (d: string) => {
    if (openDate === d) {
      setOpenDate(null);
      return;
    }
    setOpenDate(d);
    if (!detail[d]) {
      setDetailLoading(true);
      try {
        const res = await FT_API.get(`/me/teams/${teamId}/attendance`, { params: { date: d } });
        const data = res.data?.data ?? res.data;
        setDetail((c) => ({ ...c, [d]: (data?.players ?? []) as AttendanceRow[] }));
      } catch {
        /* ignore */
      } finally {
        setDetailLoading(false);
      }
    }
  };

  const stOf = (p: AttendanceRow) =>
    p.unmarked ? "none" : p.present ? (p.why === "late" ? "late" : "came") : p.why ? p.why : "absent";

  const ST_CHIP: Record<string, { uz: string; ru: string; cls: string }> = {
    came: { uz: "✓ Keldi", ru: "✓ Пришёл", cls: "cCame" },
    late: { uz: "Kechikdi", ru: "Опоздал", cls: "cLate" },
    absent: { uz: "✕ Kelmadi", ru: "✕ Не пришёл", cls: "cAbsent" },
    ill: { uz: "Kasal", ru: "Болен", cls: "cExc" },
    inj: { uz: "Jarohat", ru: "Травма", cls: "cExc" },
    exc: { uz: "Ruxsat bilan", ru: "С разрешения", cls: "cExc" },
    none: { uz: "Belgilanmagan", ru: "Не отмечен", cls: "cNone" },
  };

  if (attendanceLogLoading)
    return (
      <div className={s.center}>
        <Spin />
      </div>
    );
  if (!attendanceLog.length)
    return (
      <div className={s.subtle}>
        {t(
          "Hali davomat belgilanmagan. «Davomat» tabida belgilang.",
          "Посещаемость ещё не отмечалась. Отметьте во вкладке «Посещаемость»."
        )}
      </div>
    );
  return (
    <div className={s.logList}>
      {attendanceLog.map((row) => {
        const open = openDate === row.date;
        const players = detail[row.date];
        return (
          <div key={row.date} className={`${s.logCard} ${open ? s.logCardOpen : ""}`}>
            <button type="button" className={s.logRowBtn} onClick={() => toggle(row.date)}>
              <span className={s.logDate}>
                <i className={s.logChev}>{open ? "▾" : "▸"}</i> {fmt(row.date)}
              </span>
              <span className={s.logBadges}>
                <span className={`${s.counter} ${s.cCame}`}>✓ {row.came}</span>
                {row.late > 0 && <span className={`${s.counter} ${s.cLate}`}>{t("Kechikdi", "Опозд.")} {row.late}</span>}
                {row.absent > 0 && <span className={`${s.counter} ${s.cAbsent}`}>✕ {row.absent}</span>}
                {row.excused > 0 && <span className={`${s.counter} ${s.cExc}`}>{t("Sababli", "Прич.")} {row.excused}</span>}
              </span>
            </button>

            {open && (
              <div className={s.logDetail}>
                {detailLoading && !players ? (
                  <Spin size="small" />
                ) : (
                  <>
                    {(players ?? []).map((p) => {
                      const st = ST_CHIP[stOf(p)];
                      return (
                        <div key={p.playerId} className={s.logPlayer}>
                          <span className={s.playerNum}>{p.number ?? "–"}</span>
                          <span className={s.logPlayerName}>{p.name}</span>
                          <span className={`${s.counter} ${s[st.cls]}`}>{t(st.uz, st.ru)}</span>
                        </div>
                      );
                    })}
                    <div className={s.logDetailFoot}>
                      <button type="button" className={s.ghost} onClick={() => onEdit(row.date)}>
                        ✎ {t("Shu kunni tahrirlash", "Изменить этот день")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
