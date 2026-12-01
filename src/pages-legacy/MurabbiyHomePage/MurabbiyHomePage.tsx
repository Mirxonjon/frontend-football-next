"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "@/lib/router-compat";
import {
  ProfileOutlined,
  BorderOutlined,
  TeamOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
  ReadOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import FT_API from "@/api/api";
import s from "./MurabbiyHomePage.module.scss";

const unwrap = (raw: any) => raw?.data ?? raw;
const iso = (d: Date) => d.toISOString().slice(0, 10);

type Sess = { id: number; title: string; scheduledDate?: string | null };

export default function MurabbiyHomePage() {
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);

  const [name, setName] = useState("");
  const [c, setC] = useState({ teams: 0, sessions: 0, plans: 0, boards: 0, drills: 0 });
  const [profileDone, setProfileDone] = useState(false);
  const [week, setWeek] = useState<Sess[]>([]);

  // current week (Mon–Sun)
  const { days, weekStart, weekEnd } = useMemo(() => {
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Mon=0
    const start = new Date(now);
    start.setDate(now.getDate() - dow);
    const arr = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
    return { days: arr, weekStart: iso(arr[0]), weekEnd: iso(arr[6]) };
  }, []);

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      setName(u.firstName || "");
      setProfileDone(!!(u.firstName && u.lastName));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const safe = (p: Promise<any>) => p.then((r) => r).catch(() => null);
    Promise.all([
      safe(FT_API.get("/me/teams")),
      safe(FT_API.get("/me/sessions")),
      safe(FT_API.get("/me/season-plans")),
      safe(FT_API.get("/me/tactic-boards")),
      safe(FT_API.get("/drills", { params: { limit: 1 } })),
      safe(FT_API.get("/me/sessions", { params: { from: weekStart, to: weekEnd } })),
    ]).then(([teams, sess, plans, boards, drills, wk]) => {
      setC({
        teams: (unwrap(teams?.data) ?? []).length,
        sessions: (unwrap(sess?.data) ?? []).length,
        plans: (unwrap(plans?.data) ?? []).length,
        boards: (unwrap(boards?.data) ?? []).length,
        drills: drills?.data?.meta?.total ?? (unwrap(drills?.data) ?? []).length ?? 0,
      });
      setWeek((unwrap(wk?.data) ?? []) as Sess[]);
    });
  }, [weekStart, weekEnd]);

  const steps = [
    { label: t("Profilni to'ldirish", "Заполнить профиль"), done: profileDone, cta: t("Profil →", "Профиль →"), to: "/user" },
    { label: t("Jamoa yarating", "Создайте команду"), done: c.teams > 0, cta: t("Guruh qo'shish →", "Добавить группу →"), to: "/teams" },
    { label: t("Birinchi mashg'ulot", "Первая тренировка"), done: c.sessions > 0, cta: t("Shablondan tuzish →", "Из шаблона →"), to: "/sessions" },
    { label: t("Mavsum rejasi", "План сезона"), done: c.plans > 0, cta: t("Reja belgilash →", "Задать план →"), to: "/season-plan" },
  ];
  const doneCount = steps.filter((x) => x.done).length;

  const tools = [
    { to: "/sessions", icon: <ProfileOutlined />, color: "#1f6b4a", title: t("Mashg'ulot tuzuvchi", "Конструктор тренировки"), desc: t("3 qismli mashg'ulot yig'ing va maydonda qadamma-qadam o'tkazing.", "Соберите тренировку из 3 частей и проведите по шагам."), badge: `${c.sessions} ${t("ta", "шт")}` },
    { to: "/tactic-board", icon: <BorderOutlined />, color: "#2e8b57", title: t("Taktik doska", "Тактическая доска"), desc: t("O'yinchi va to'p harakatini chizing, animatsiya qiling.", "Рисуйте и анимируйте движение игроков и мяча."), badge: `${c.boards} ${t("ta", "шт")}` },
    { to: "/teams", icon: <TeamOutlined />, color: "#2f80ed", title: t("Jamoa va davomat", "Команда и посещаемость"), desc: t("Guruhlar, o'yinchilar va har bir mashg'ulot davomati.", "Группы, игроки и посещаемость тренировок."), badge: `${c.teams} ${t("guruh", "гр.")}` },
    { to: "/season-plan", icon: <CalendarOutlined />, color: "#e08f1e", title: t("Taqvim", "Календарь"), desc: t("Haftalik va oylik mashg'ulotlar, mavsum rejasi bilan birga.", "Тренировки по неделям и месяцам, вместе с планом сезона."), badge: c.plans > 0 ? `${c.plans} ${t("reja", "план")}` : t("Taqvim", "Календарь") },
    { to: "/drills", icon: <PlayCircleOutlined />, color: "#c0392b", title: t("Mashqlar kutubxonasi", "Библиотека упражнений"), desc: t("Haqiqiy chizmali kartalar, animatsiya shu yerda ochiladi.", "Карточки с реальными схемами, анимация открывается на месте."), badge: `${c.drills} ${t("mashq", "упр.")}` },
    { to: "/academy", icon: <ReadOutlined />, color: "#7c3aed", title: t("Akademiya", "Академия"), desc: t("Obunangizni yordamchi murabbiylarga email orqali ulashing.", "Поделитесь подпиской с ассистентами по email."), badge: "Pro" },
  ];

  const dayNamesUz = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
  const dayNamesRu = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const todayIso = iso(new Date());

  return (
    <div className={s.page}>
      <header className={s.head}>
        <div>
          <h1 className={s.title}>
            {t("Salom", "Привет")}{name ? `, ${name}` : ""}
          </h1>
          <p className={s.subtitle}>
            {t("Mashg'ulot, taktika, jamoa va mavsumni bir joyda rejalashtiring.", "Планируйте тренировки, тактику, команду и сезон в одном месте.")}
          </p>
        </div>
        <div className={s.headActions}>
          <Link to="/tactic-board" className={s.btnGhost}>{t("Yangi doska", "Новая доска")}</Link>
          <Link to="/sessions" className={s.btnPrimary}>+ {t("Yangi mashg'ulot", "Новая тренировка")}</Link>
        </div>
      </header>

      {/* Onboarding */}
      <section className={s.card}>
        <div className={s.onbHead}>
          <div>
            <h2 className={s.cardTitle}>{t("Ishni boshlang", "Начните работу")}</h2>
            <p className={s.cardSub}>{t("4 qadamda murabbiy kabinetingizni sozlang", "Настройте кабинет тренера за 4 шага")}</p>
          </div>
          <div className={s.progWrap}>
            <div className={s.progBar}><span style={{ width: `${(doneCount / 4) * 100}%` }} /></div>
            <span className={s.progNum}>{doneCount} / 4</span>
          </div>
        </div>
        <div className={s.steps}>
          {steps.map((st, i) => (
            <Link key={i} to={st.to} className={`${s.step} ${st.done ? s.stepDone : ""}`}>
              <span className={s.stepNum}>{st.done ? <CheckOutlined /> : i + 1}</span>
              <span className={s.stepLabel}>{st.label}</span>
              <span className={s.stepCta}>{st.done ? t("Bajarildi", "Готово") : st.cta}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* This week — right under onboarding, the coach's first glance */}
      <section className={s.card}>
        <div className={s.weekHead}>
          <h2 className={s.cardTitle}>{t("Bu hafta", "На этой неделе")}</h2>
          <Link to="/season-plan" className={s.weekLink}>{t("Kalendar →", "Календарь →")}</Link>
        </div>
        <div className={s.weekGrid}>
          {days.map((d, i) => {
            const di = iso(d);
            const isToday = di === todayIso;
            const daySess = week.filter((w) => (w.scheduledDate ?? "").slice(0, 10) === di);
            return (
              <div key={i} className={`${s.day} ${isToday ? s.dayToday : ""}`}>
                <div className={s.dayLabel}>
                  {(lang === "ru" ? dayNamesRu : dayNamesUz)[i]}
                  {isToday ? ` · ${t("bugun", "сегодня")}` : ""}
                </div>
                <div className={s.dayNum}>{d.getDate()}</div>
                {daySess.map((sess) => (
                  <Link key={sess.id} to={`/sessions`} className={s.daySess}>{sess.title}</Link>
                ))}
              </div>
            );
          })}
        </div>
        {week.length === 0 && (
          <p className={s.weekEmpty}>
            {t("Bu haftaga mashg'ulot rejalashtirilmagan.", "На эту неделю тренировки не запланированы.")}{" "}
            <Link to="/sessions" className={s.weekAdd}>{t("Mashg'ulot qo'shing", "Добавить тренировку")}</Link>
            {" "}— {t("u shu yerda va jamoa davomatida ko'rinadi.", "она появится здесь и в посещаемости.")}
          </p>
        )}
      </section>

      {/* Tools */}
      <h2 className={s.sectionTitle}>{t("Imkoniyatlar", "Возможности")}</h2>
      <div className={s.grid}>
        {tools.map((tool) => (
          <Link key={tool.to} to={tool.to} className={s.tool}>
            <div className={s.toolTop}>
              <span className={s.toolIcon} style={{ background: `color-mix(in srgb, ${tool.color} 14%, #fff)`, color: tool.color }}>
                {tool.icon}
              </span>
              <span className={s.toolBadge}>{tool.badge}</span>
            </div>
            <div className={s.toolTitle}>{tool.title}</div>
            <div className={s.toolDesc}>{tool.desc}</div>
            <div className={s.toolOpen} style={{ color: tool.color }}>{t("Ochish →", "Открыть →")}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
