"use client";

import { useSelector } from "react-redux";
import { Link } from "@/lib/router-compat";
import s from "./WorkspacePage.module.scss";

export default function WorkspacePage() {
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);

  const tools: {
    to: string;
    icon: string;
    title: string;
    desc: string;
    color: string;
  }[] = [
    {
      to: "/sessions",
      icon: "📋",
      title: t("Mashg'ulot tuzuvchi", "Конструктор тренировки"),
      desc: t(
        "3 qismli mashg'ulot yig'ing va qadamma-qadam o'tkazing",
        "Соберите тренировку из 3 частей и проведите по шагам"
      ),
      color: "#1f6b4a",
    },
    {
      to: "/tactic-board",
      icon: "⚽",
      title: t("Taktik doska", "Тактическая доска"),
      desc: t(
        "O'yinchi va to'p harakatini chizing va animatsiya qiling",
        "Рисуйте и анимируйте движение игроков и мяча"
      ),
      color: "#2e8b57",
    },
    {
      to: "/teams",
      icon: "👥",
      title: t("Jamoa va davomat", "Команда и посещаемость"),
      desc: t(
        "Guruhlar, o'yinchilar va mashg'ulot davomati",
        "Группы, игроки и посещаемость тренировок"
      ),
      color: "#2f80ed",
    },
    {
      to: "/season-plan",
      icon: "🗓️",
      title: t("Mavsum rejasi", "План сезона"),
      desc: t(
        "Yilni bloklar va haftalarga bo'ling, tayyor shablon bilan",
        "Разбейте год на блоки и недели, с готовым шаблоном"
      ),
      color: "#e08f1e",
    },
    {
      to: "/training",
      icon: "🎯",
      title: t("Mashqlar kutubxonasi", "Библиотека упражнений"),
      desc: t(
        "Animatsiya va videoli mashqlar, yosh bo'yicha filtr",
        "Упражнения с анимацией и видео, фильтр по возрасту"
      ),
      color: "#c0392b",
    },
    {
      to: "/academy",
      icon: "🤝",
      title: t("Akademiya", "Академия"),
      desc: t(
        "Obunangizni yordamchi murabbiylarga email bilan ulashing",
        "Поделитесь подпиской с ассистентами по email"
      ),
      color: "#7c3aed",
    },
  ];

  return (
    <div className={s.page}>
      <header className={s.header}>
        <span className={s.eyebrow}>Coach Hub</span>
        <h1 className={s.title}>{t("Murabbiy asboblari", "Инструменты тренера")}</h1>
        <p className={s.subtitle}>
          {t(
            "Mashg'ulot tuzish, taktika, jamoa va mavsumni rejalashtirish uchun",
            "Для планирования тренировок, тактики, команды и сезона"
          )}
        </p>
      </header>

      <div className={s.grid}>
        {tools.map((tool) => (
          <Link
            key={tool.to}
            to={tool.to}
            className={s.card}
            style={{ "--accent": tool.color } as any}
          >
            <span className={s.bar} />
            <span className={s.iconWrap}>
              <span className={s.icon}>{tool.icon}</span>
            </span>
            <span className={s.cardTitle}>{tool.title}</span>
            <span className={s.cardDesc}>{tool.desc}</span>
            <span className={s.open}>
              {t("Ochish", "Открыть")}
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
