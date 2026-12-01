"use client";

import { useSelector } from "react-redux";
import { Link, useLocation } from "@/lib/router-compat";
import {
  HomeOutlined,
  ProfileOutlined,
  BorderOutlined,
  TeamOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
  ReadOutlined,
  BulbOutlined,
  UserOutlined,
} from "@ant-design/icons";
import s from "./MurabbiyShell.module.scss";

type NavItem = {
  to: string;
  icon: React.ReactNode;
  uz: string;
  ru: string;
  /** short label for the mobile bottom bar; absent = not shown there */
  shortUz?: string;
  shortRu?: string;
};

export default function MurabbiyShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);

  const nav: NavItem[] = [
    { to: "/murabbiy", icon: <HomeOutlined />, uz: "Bosh sahifa", ru: "Главная", shortUz: "Bosh", shortRu: "Главная" },
    { to: "/sessions", icon: <ProfileOutlined />, uz: "Mashg'ulot tuzuvchi", ru: "Конструктор тренировки", shortUz: "Mashg'ulot", shortRu: "Тренировки" },
    { to: "/tactic-board", icon: <BorderOutlined />, uz: "Taktik doska", ru: "Тактическая доска", shortUz: "Doska", shortRu: "Доска" },
    { to: "/teams", icon: <TeamOutlined />, uz: "Jamoa va davomat", ru: "Команда и посещаемость", shortUz: "Jamoa", shortRu: "Команда" },
    { to: "/season-plan", icon: <CalendarOutlined />, uz: "Taqvim", ru: "Календарь", shortUz: "Taqvim", shortRu: "Календарь" },
    { to: "/drills", icon: <PlayCircleOutlined />, uz: "Mashqlar kutubxonasi", ru: "Библиотека упражнений", shortUz: "Mashqlar", shortRu: "Упражнения" },
    { to: "/academy", icon: <ReadOutlined />, uz: "Akademiya", ru: "Академия" },
    { to: "/murabbiy/bilim", icon: <BulbOutlined />, uz: "Bilim", ru: "Знания", shortUz: "Bilim", shortRu: "Знания" },
    { to: "/murabbiy/profil", icon: <UserOutlined />, uz: "Profil", ru: "Профиль" },
  ];

  const isActive = (to: string) =>
    to === "/murabbiy" ? pathname === to : pathname.startsWith(to);

  return (
    <div className={s.layout}>
      <aside className={s.sidebar}>
        <div className={s.secLabel}>{t("MURABBIY", "ТРЕНЕР")}</div>
        <nav className={s.nav}>
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`${s.navItem} ${isActive(item.to) ? s.navActive : ""}`}
            >
              <span className={s.navIcon}>{item.icon}</span>
              {t(item.uz, item.ru)}
            </Link>
          ))}
        </nav>

        <div className={s.proCard}>
          <div className={s.proTitle}>{t("Pro obuna", "Pro подписка")}</div>
          <div className={s.proText}>
            {t(
              "Cheksiz doskalar, video mashqlar va yordamchi murabbiylar.",
              "Безлимитные доски, видео-упражнения и ассистенты.",
            )}
          </div>
          <Link to="/plans" className={s.proBtn}>
            {t("Tariflarni ko'rish", "Смотреть тарифы")}
          </Link>
        </div>
      </aside>

      <main className={s.content}>{children}</main>

      {/* Mobile bottom navigation (PF style) — desktop sidebar hides on small screens */}
      <nav className={s.bottomNav}>
        {nav
          .filter((item) => item.shortUz)
          .map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`${s.bottomItem} ${isActive(item.to) ? s.bottomActive : ""}`}
            >
              <span className={s.bottomIcon}>{item.icon}</span>
              <span className={s.bottomLabel}>{t(item.shortUz!, item.shortRu!)}</span>
            </Link>
          ))}
      </nav>
    </div>
  );
}
