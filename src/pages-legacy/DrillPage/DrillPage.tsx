"use client";

import { useEffect } from "react";
import { Spin } from "antd";
import { Link, useParams } from "@/lib/router-compat";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  fetchDrillById,
  toggleDrillFavorite,
} from "@/store/drills/drillsSlice";
import DrillViews, { MetaChips } from "@/components/ui/DrillViews/DrillViews";
import AddToSession from "@/components/ui/AddToSession/AddToSession";
import s from "./DrillPage.module.scss";

const isYouTube = (url: string) =>
  /youtube\.com|youtu\.be|youtube-nocookie\.com/.test(url);

const ytEmbed = (url: string) => {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : url;
};

export default function DrillPage() {
  const dispatch = useAppDispatch();
  const { id } = useParams<{ id: string }>();
  const lang = useAppSelector((st) => st.lang.lang);
  const { current, currentLoading, currentError } = useAppSelector(
    (st) => st.drills
  );

  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);
  const pick = (uz?: string | null, ru?: string | null) =>
    (lang === "ru" ? ru : uz) || "";

  useEffect(() => {
    if (id) dispatch(fetchDrillById(id));
  }, [id, dispatch]);

  if (currentLoading && !current) {
    return (
      <div className={s.center}>
        <Spin size="large" />
      </div>
    );
  }

  if (currentError && !current) {
    return <div className={s.center}>{currentError}</div>;
  }

  if (!current) return null;

  const d = current;
  const title = pick(d.titleUz, d.titleRu);
  const showAnimation =
    (d.mediaType === "ANIMATION" || d.mediaType === "BOTH") && !!d.animation;
  const showVideo =
    (d.mediaType === "VIDEO" || d.mediaType === "BOTH") && !!d.videoUrl;

  const sections: { label: string; value: string }[] = [
    { label: t("Nima uchun foydali", "Чем полезно"), value: pick(d.descriptionUz, d.descriptionRu) },
    { label: t("Rivojlantiradi", "Развивает"), value: pick(d.developsUz, d.developsRu) },
    { label: t("Mashqlar va me'yori", "Упражнения и дозировка"), value: pick(d.doseUz, d.doseRu) },
    { label: t("Jihozlar", "Инвентарь"), value: pick(d.equipmentUz, d.equipmentRu) },
    { label: t("Murabbiyga maslahatlar", "Советы тренеру"), value: pick(d.tipsUz, d.tipsRu) },
  ].filter((sec) => sec.value);

  return (
    <div className={s.page}>
      <div className={s.topbar}>
        <Link to="/training" className={s.back}>
          ← {t("Mashg'ulotlar", "Тренировки")}
        </Link>
        <button
          type="button"
          className={`${s.fav} ${d.isFavorite ? s.favActive : ""}`}
          onClick={() =>
            dispatch(toggleDrillFavorite({ drillId: d.id, next: !d.isFavorite }))
          }
        >
          {d.isFavorite ? "★" : "☆"} {t("Sevimli", "Избранное")}
        </button>
      </div>

      <h1 className={s.title}>{title}</h1>

      {/* PF meta chiplari: kategoriya / yosh / daqiqa / o'yinchilar */}
      <MetaChips drill={d} className={s.ages} />
      {!d.category && !d.ageLabel && (
        <div className={s.ages}>
          {(d.ageCategories ?? []).map((a) => (
            <span key={a.id} className={s.ageBadge}>
              {a.minAge}–{a.maxAge}
            </span>
          ))}
        </div>
      )}

      {d.isLocked ? (
        <div className={s.locked}>
          <p>{t("Bu mashq obunachilar uchun.", "Это упражнение для подписчиков.")}</p>
          <Link to="/plans" className={s.subscribe}>
            {t("Obuna bo'lish", "Оформить подписку")}
          </Link>
        </div>
      ) : (
        <>
          {showAnimation && d.animation && (
            <section className={s.block}>
              <DrillViews animation={d.animation} />
            </section>
          )}

          {showVideo && d.videoUrl && (
            <section className={s.block}>
              <h2 className={s.blockTitle}>{t("Video", "Видео")}</h2>
              {isYouTube(d.videoUrl) ? (
                <div className={s.videoWrap}>
                  <iframe
                    src={ytEmbed(d.videoUrl)}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video className={s.video} src={d.videoUrl} controls controlsList="nodownload" />
              )}
            </section>
          )}

          {/* PF: add this drill straight into one of my sessions */}
          <AddToSession drillId={d.id} lang={lang} />

          {sections.map((sec) => (
            <section key={sec.label} className={s.block}>
              <h2 className={s.blockTitle}>{sec.label}</h2>
              <p className={s.text}>{sec.value}</p>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
