"use client";

// Drill library grid. Clicking a card opens the animation RIGHT HERE in a
// modal (PF-style) — the full page stays one click away via the title/link.

import { useState } from "react";
import { useSelector } from "react-redux";
import { Modal, Spin } from "antd";
import { Link } from "@/lib/router-compat";
import { PlayCircleOutlined, LockOutlined } from "@ant-design/icons";
import { useAppDispatch } from "@/store/config-store";
import { toggleDrillFavorite, type Drill } from "@/store/drills/drillsSlice";
import DrillAnimation from "../DrillAnimation/DrillAnimation";
import FT_API from "@/api/api";
import s from "./DrillsList.module.scss";

type Props = {
  drills: Drill[];
};

const DrillsList = ({ drills }: Props) => {
  const dispatch = useAppDispatch();
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);
  const pick = (uz?: string | null, ru?: string | null) =>
    (lang === "ru" ? ru : uz) || "";

  // Inline preview modal
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<number, Drill>>({});
  const [loading, setLoading] = useState(false);

  const openPreview = async (id: number) => {
    setPreviewId(id);
    if (cache[id]) return;
    setLoading(true);
    try {
      const res = await FT_API.get(`/drills/${id}`);
      const full = (res.data?.data ?? res.data) as Drill;
      setCache((c) => ({ ...c, [id]: full }));
    } catch {
      /* card data stays as fallback */
    } finally {
      setLoading(false);
    }
  };

  const mediaLabel = (m: Drill["mediaType"]) => {
    if (m === "VIDEO") return lang === "ru" ? "Видео" : "Video";
    if (m === "BOTH") return lang === "ru" ? "Видео + анимация" : "Video + animatsiya";
    return lang === "ru" ? "Анимация" : "Animatsiya";
  };

  const listItem = drills.find((d) => d.id === previewId) ?? null;
  const preview = (previewId != null ? cache[previewId] : null) ?? listItem;

  return (
    <div className={s.row}>
      {drills.map((d) => {
        const age = d.ageCategories?.[0];
        return (
          <div key={d.id} className={s.card}>
            <button type="button" className={s.img} onClick={() => openPreview(d.id)}>
              {d.thumbnailUrl ? (
                <img src={d.thumbnailUrl} alt={pick(d.titleUz, d.titleRu)} loading="lazy" />
              ) : (
                <div className={s.placeholder}>
                  <PlayCircleOutlined />
                </div>
              )}
              {age && (
                <span className={s.ageBadge}>
                  {age.minAge}–{age.maxAge}
                </span>
              )}
              <span className={`${s.mediaBadge} ${d.mediaType === "VIDEO" ? s.mediaVideo : s.mediaAnim}`}>
                {mediaLabel(d.mediaType)}
              </span>
              {d.isLocked && (
                <span className={s.lock}>
                  <LockOutlined />
                </span>
              )}
              <span
                role="button"
                tabIndex={0}
                className={`${s.fav} ${d.isFavorite ? s.favActive : ""}`}
                aria-label="favorite"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  dispatch(toggleDrillFavorite({ drillId: d.id, next: !d.isFavorite }));
                }}
              >
                {d.isFavorite ? "★" : "☆"}
              </span>
            </button>
            <Link to={`/drills/${d.id}`} className={s.name}>
              {pick(d.titleUz, d.titleRu)}
            </Link>
            {(d.descriptionUz || d.descriptionRu) && (
              <div className={s.desc}>{pick(d.descriptionUz, d.descriptionRu)}</div>
            )}
          </div>
        );
      })}

      {/* In-place animation preview (PF-style) */}
      <Modal
        open={previewId != null}
        footer={null}
        onCancel={() => setPreviewId(null)}
        width={760}
        destroyOnHidden
        title={preview ? pick(preview.titleUz, preview.titleRu) : ""}
      >
        {!preview || (loading && !cache[previewId!]) ? (
          <div className={s.pvCenter}>
            <Spin size="large" />
          </div>
        ) : cache[previewId!]?.isLocked ? (
          <div className={s.pvLocked}>
            <LockOutlined />
            <p>{t("Bu mashq obunachilar uchun.", "Это упражнение для подписчиков.")}</p>
            <Link to="/plans" className={s.pvBtn}>
              {t("Tariflarni ko'rish", "Смотреть тарифы")}
            </Link>
          </div>
        ) : (
          <>
            {cache[previewId!]?.animation && preview.mediaType !== "VIDEO" ? (
              <DrillAnimation animation={cache[previewId!]!.animation} />
            ) : cache[previewId!]?.videoUrl && preview.mediaType !== "ANIMATION" ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video className={s.pvVideo} src={cache[previewId!]!.videoUrl!} controls autoPlay />
            ) : (
              <div className={s.pvCenter}>
                <Spin />
              </div>
            )}
            {(preview.descriptionUz || preview.descriptionRu) && (
              <p className={s.pvDesc}>{pick(preview.descriptionUz, preview.descriptionRu)}</p>
            )}
            <div className={s.pvFoot}>
              {preview.ageCategories?.[0] && (
                <span className={s.pvAge}>
                  {preview.ageCategories[0].minAge}–{preview.ageCategories[0].maxAge} {t("yosh", "лет")}
                </span>
              )}
              <Link to={`/drills/${previewId}`} className={s.pvBtn}>
                {t("To'liq sahifa", "Полная страница")} →
              </Link>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default DrillsList;
