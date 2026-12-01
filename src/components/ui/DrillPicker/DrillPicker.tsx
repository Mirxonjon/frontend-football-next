"use client";

import { useEffect, useState } from "react";
import { Modal, Input, Spin, Empty } from "antd";
import FT_API from "@/api/api";
import type { SessionDrillPreview } from "@/store/sessions/sessionsSlice";
import s from "./DrillPicker.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  onPick: (drill: SessionDrillPreview) => void;
  t: (uz: string, ru: string) => string;
  lang: string;
};

export default function DrillPicker({ open, onClose, onPick, t, lang }: Props) {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [drills, setDrills] = useState<SessionDrillPreview[]>([]);

  const pick = (uz?: string | null, ru?: string | null) =>
    (lang === "ru" ? ru : uz) || "";

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    FT_API.get("/drills", { params: { limit: 50, search: search || undefined } })
      .then((res) => {
        if (cancelled) return;
        const raw = res.data;
        const items = Array.isArray(raw?.data)
          ? raw.data
          : raw?.data?.items ?? [];
        setDrills(items as SessionDrillPreview[]);
      })
      .catch(() => !cancelled && setDrills([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [open, search]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={t("Mashq tanlang", "Выберите упражнение")}
      width={560}
    >
      <Input.Search
        allowClear
        placeholder={t("Mashq izlash…", "Поиск упражнения…")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={s.search}
      />
      {loading ? (
        <div className={s.center}>
          <Spin />
        </div>
      ) : drills.length ? (
        <div className={s.list}>
          {drills.map((d) => (
            <button
              key={d.id}
              type="button"
              className={s.row}
              onClick={() => {
                onPick(d);
                onClose();
              }}
            >
              <span className={s.rowTitle}>{pick(d.titleUz, d.titleRu)}</span>
              <span
                className={`${s.badge} ${
                  d.mediaType === "VIDEO" ? s.badgeVideo : s.badgeAnim
                }`}
              >
                {d.mediaType === "VIDEO"
                  ? t("Video", "Видео")
                  : t("Animatsiya", "Анимация")}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <Empty
          description={t(
            "Mashq topilmadi (hali bazaga qo'shilmagan)",
            "Упражнения не найдены (ещё не добавлены)"
          )}
        />
      )}
    </Modal>
  );
}
