"use client";

import { useEffect, useState } from "react";
import { UserOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { Link } from "@/lib/router-compat";
import FT_API from "@/api/api";
import { tokens } from "@/api/tokens";
import s from "./CoachCard.module.scss";

type Summary = {
  name: string | null;
  club: string | null;
  photo: string | null;
  sessions: number;
  players: number;
  drills: number;
};

/** Signed-in coach's profile on the home page. Guests, and a failed request, get nothing. */
const CoachCard = ({ lang }: { lang: "uz" | "ru" | "en" }) => {
  const [state, setState] = useState<"hidden" | "loading" | Summary>("hidden");
  const t = (uz: string, ru: string, en: string): string =>
    lang === "ru" ? ru : lang === "en" ? en : uz;

  useEffect(() => {
    if (!tokens.access) return;
    let alive = true;
    setState("loading");
    FT_API.get("/me/murabbiy/summary")
      .then((r) => alive && setState(r.data.data))
      .catch(() => alive && setState("hidden"));
    return () => {
      alive = false;
    };
  }, []);

  if (state === "hidden") return null;
  if (state === "loading") return <div className={s.card} aria-busy="true" />;

  const stats: [number, string][] = [
    [state.sessions, t("mashgʻulot", "тренировки", "sessions")],
    [state.players, t("oʻyinchi", "игроки", "players")],
    [state.drills, t("oʻz mashqim", "свои упражнения", "own drills")],
  ];

  return (
    <section className={s.card} aria-label={t("Murabbiy profili", "Профиль тренера", "Coach profile")}>
      <span className={s.avatar}>
        {state.photo ? <img src={state.photo} alt="" /> : <UserOutlined />}
      </span>
      <div className={s.who}>
        <strong>{state.name || t("Murabbiy", "Тренер", "Coach")}</strong>
        <span>
          {state.club ||
            (state.name
              ? t("Murabbiy profili", "Профиль тренера", "Coach profile")
              : t("Profilingizni toʻldiring", "Заполните профиль", "Fill in your profile"))}
        </span>
      </div>
      <dl className={s.stats}>
        {stats.map(([n, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <Link to="/murabbiy/profil" className={s.link}>
        {t("Profilim", "Мой профиль", "My profile")}
        <ArrowRightOutlined />
      </Link>
    </section>
  );
};

export default CoachCard;
