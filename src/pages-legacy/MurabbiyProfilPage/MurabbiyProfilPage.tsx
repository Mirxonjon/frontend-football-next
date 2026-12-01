"use client";

// PF "Mening profilim" for the coach module: profile card, the coach's
// numbers (boards / favorite drills / sessions / teams), subscription state
// and the saved tactic-board animations list.

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "@/lib/router-compat";
import {
  BorderOutlined,
  CalendarOutlined,
  FileTextOutlined,
  StarOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import FT_API from "@/api/api";
import s from "./MurabbiyProfilPage.module.scss";

const unwrap = (raw: any) => raw?.data ?? raw;

type Board = { id: number; title: string; updatedAt: string };

export default function MurabbiyProfilPage() {
  const lang = useSelector((st: any) => st.lang.lang);
  const ru = lang === "ru";
  const t = (uz: string, ruS: string) => (ru ? ruS : uz);

  const [user, setUser] = useState<{ firstName?: string; lastName?: string; email?: string; phone?: string; avatarUrl?: string } | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [counts, setCounts] = useState({ favs: 0, sessions: 0, teams: 0 });
  const [sub, setSub] = useState<{ plan?: { titleUz?: string; titleRu?: string } | null; endDate?: string | null } | null>(null);
  const [subLoaded, setSubLoaded] = useState(false);
  const [sharedWithMe, setSharedWithMe] = useState(false);

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    } catch {
      /* ignore */
    }
    const safe = (p: Promise<any>) => p.catch(() => null);
    Promise.all([
      safe(FT_API.get("/me/tactic-boards")),
      safe(FT_API.get("/me/drills/favorites")),
      safe(FT_API.get("/me/sessions")),
      safe(FT_API.get("/me/teams")),
      safe(FT_API.get("/subscriptions/me")),
      safe(FT_API.get("/me/academy/status")),
    ]).then(([b, f, sess, tm, sb, ac]) => {
      setBoards((unwrap(b?.data) ?? []) as Board[]);
      setCounts({
        favs: (unwrap(f?.data) ?? []).length,
        sessions: (unwrap(sess?.data) ?? []).length,
        teams: (unwrap(tm?.data) ?? []).length,
      });
      const subData = unwrap(sb?.data);
      setSub(subData?.active?.[0] ?? null);
      setSubLoaded(true);
      setSharedWithMe((unwrap(ac?.data)?.sharedWithMe ?? 0) > 0);
    });
  }, []);

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || t("Murabbiy", "Тренер");
  const fmtDate = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(ru ? "ru-RU" : "uz-UZ", { day: "2-digit", month: "2-digit", year: "numeric" })
      : "";

  const stats = [
    { icon: <BorderOutlined />, label: t("Animatsiyalarim", "Мои анимации"), value: boards.length, to: "/tactic-board" },
    { icon: <StarOutlined />, label: t("Sevimli mashqlar", "Избранные упр."), value: counts.favs, to: "/drills" },
    { icon: <FileTextOutlined />, label: t("Mashg'ulotlarim", "Мои тренировки"), value: counts.sessions, to: "/sessions" },
    { icon: <TeamOutlined />, label: t("Jamoalarim", "Мои команды"), value: counts.teams, to: "/teams" },
  ];

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Mening profilim", "Мой профиль")}</h1>
          <p className={s.subtitle}>
            {t(
              "Ma'lumotlaringiz, animatsiyalaringiz, mashg'ulotlaringiz va obunangiz bir joyda.",
              "Ваши данные, анимации, тренировки и подписка в одном месте."
            )}
          </p>
        </div>
      </header>

      {/* Profile card */}
      <section className={s.profCard}>
        <div className={s.profLeft}>
          <span className={s.avatar}>
            {user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatarUrl} alt="" />
            ) : (
              <UserOutlined />
            )}
          </span>
          <div>
            <h2 className={s.profName}>{name}</h2>
            <p className={s.profHint}>
              {t(
                "Profilingizni to'ldiring: ismingiz va rasmingiz hisobot va konspektlarda chiqadi.",
                "Заполните профиль: имя и фото появятся в отчётах и конспектах."
              )}
            </p>
            <Link to="/user" className={s.fillBtn}>
              ✎ {t("Profilni to'ldirish", "Заполнить профиль")}
            </Link>
          </div>
        </div>
        <div className={s.accBox}>
          <b>
            <i className={s.dotOn} /> {t("Hammasi hisobingizda saqlanadi", "Всё хранится в вашем аккаунте")}
          </b>
          <span className={s.accMail}>{user?.email || user?.phone || ""}</span>
          <Link to="/user" className={s.accBtn}>
            ⚙ {t("Hisob sozlamalari", "Настройки аккаунта")}
          </Link>
        </div>
      </section>

      {/* Stats */}
      <div className={s.stats}>
        {stats.map((st) => (
          <Link key={st.label} to={st.to} className={s.stat}>
            <span className={s.statIcon}>{st.icon}</span>
            <b>{st.value}</b>
            <span className={s.statLabel}>{st.label}</span>
          </Link>
        ))}
      </div>

      {/* Subscription */}
      <section className={s.subCard}>
        <div className={s.subLeft}>
          <h3>{t("Obuna", "Подписка")}</h3>
          {!subLoaded ? (
            <p className={s.subMuted}>…</p>
          ) : sub ? (
            <>
              <p className={s.subActive}>
                ✓ {ru ? sub.plan?.titleRu || sub.plan?.titleUz : sub.plan?.titleUz || sub.plan?.titleRu || "Pro"}
              </p>
              {sub.endDate && (
                <p className={s.subMuted}>
                  {t("Amal qilish muddati", "Действует до")}: <b>{fmtDate(sub.endDate)}</b>
                </p>
              )}
            </>
          ) : sharedWithMe ? (
            <p className={s.subActive}>✓ {t("Sizga akademiya obunasi ochilgan", "Вам открыта подписка академии")}</p>
          ) : (
            <p className={s.subMuted}>
              {t("Faol obuna yo'q — barcha mashqlar uchun obuna bo'ling.", "Нет активной подписки — оформите для всех упражнений.")}
            </p>
          )}
        </div>
        <Link to="/plans" className={sub || sharedWithMe ? s.accBtn : s.fillBtn}>
          {sub || sharedWithMe ? t("Tariflar", "Тарифы") : t("Obuna bo'lish", "Оформить подписку")}
        </Link>
      </section>

      {/* My animations (tactic boards) */}
      <section className={s.animSec}>
        <div className={s.animHead}>
          <h3>{t("Animatsiyalarim", "Мои анимации")}</h3>
          <Link to="/tactic-board" className={s.fillBtn}>
            ✎ {t("Yangi animatsiya", "Новая анимация")}
          </Link>
        </div>
        {boards.length ? (
          <div className={s.boardGrid}>
            {boards.map((b) => (
              <Link key={b.id} to="/tactic-board" className={s.boardCard}>
                <span className={s.boardIcon}>
                  <BorderOutlined />
                </span>
                <span className={s.boardName}>{b.title}</span>
                <span className={s.boardDate}>
                  <CalendarOutlined /> {fmtDate(b.updatedAt)}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className={s.animEmpty}>
            <span className={s.emptyIcon}>✥</span>
            <b>{t("Hali animatsiya yo'q", "Пока нет анимаций")}</b>
            <p>
              {t(
                "Taktik doskada o'yinchilar va to'pni joylang, qadamlarni chizing va saqlang — animatsiya shu yerda saqlanadi.",
                "Разместите игроков и мяч на доске, нарисуйте шаги и сохраните — анимация появится здесь."
              )}
            </p>
            <Link to="/tactic-board" className={s.fillBtn}>
              ✎ {t("Taktik doska", "Тактическая доска")}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
