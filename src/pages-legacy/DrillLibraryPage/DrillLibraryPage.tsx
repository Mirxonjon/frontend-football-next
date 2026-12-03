"use client";

// PF-style drill library ("Mashqlar" page in Pro Football): search, base /
// favorites tabs, age-band chips with counts, sections per band and rich
// cards — a REAL diagram thumbnail (lazy-loaded), meta rows (players / age /
// equipment) and chips. The ▶ opens the full animation right here in a modal.

import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Modal, Spin, message } from "antd";
import { Link } from "@/lib/router-compat";
import { LockOutlined, PlayCircleFilled, SearchOutlined } from "@ant-design/icons";
import type { Drill, DrillAnimationData } from "@/store/drills/drillsSlice";
import DrillDiagram from "@/components/ui/DrillDiagram/DrillDiagram";
import DrillViews, { MetaChips } from "@/components/ui/DrillViews/DrillViews";
import AddToSession from "@/components/ui/AddToSession/AddToSession";
import FT_API from "@/api/api";
import s from "./DrillLibraryPage.module.scss";

type AgeCat = { id: number; titleUz: string; titleRu: string; minAge: number; maxAge: number };

const unwrap = (raw: any) => raw?.data ?? raw;

/** Short equipment summary from the animation field items (PF "Jihozlar"). */
function equipSummary(anim: DrillAnimationData | null | undefined, t: (uz: string, ru: string) => string): string | null {
  if (!anim?.field?.length) return null;
  const counts = new Map<string, number>();
  for (const it of anim.field as { type?: string }[]) {
    const ty = it.type ?? "";
    if (ty === "line" || ty === "text") continue;
    counts.set(ty, (counts.get(ty) ?? 0) + 1);
  }
  const NAMES: Record<string, [string, string]> = {
    cone: ["konus", "конус"],
    disc: ["disk", "диск"],
    minigoal: ["darvoza", "ворота"],
    mannequin: ["manken", "манекен"],
    pole: ["tayoq", "стойка"],
    hurdle: ["to'siq", "барьер"],
    ladder: ["narvon", "лестница"],
    ring: ["halqa", "обруч"],
    mark: ["belgi", "метка"],
  };
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([ty, n]) => `${n} ${NAMES[ty] ? t(NAMES[ty][0], NAMES[ty][1]) : ty}`);
  return parts.length ? parts.join(", ") : null;
}

export default function DrillLibraryPage() {
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useSelector((st: any) => st.lang.lang);
  const ru = lang === "ru";
  const t = (uz: string, ruS: string) => (ru ? ruS : uz);
  const pick = (uz?: string | null, ruS?: string | null) => (ru ? ruS : uz) || "";

  const [drills, setDrills] = useState<Drill[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"base" | "fav">("base");
  const [ageSel, setAgeSel] = useState<number>(0); // 0 = all, -1 = no-age bucket
  const [media, setMedia] = useState<"ALL" | "ANIMATION" | "VIDEO">("ALL");
  const [q, setQ] = useState("");

  // detail cache (animation + full fields), lazily filled per visible card
  const [details, setDetails] = useState<Record<number, Drill>>({});
  const pendingRef = useRef<Set<number>>(new Set());
  const [previewId, setPreviewId] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    FT_API.get("/drills", { params: { all: true } })
      .then((res) => alive && setDrills((unwrap(res.data) ?? []) as Drill[]))
      .catch(() => alive && setDrills([]))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  /** Optimistic favorite toggle on the page's own list (reverts on failure). */
  const toggleFav = async (d: Drill) => {
    const next = !d.isFavorite;
    const apply = (v: boolean) =>
      setDrills((prev) => prev.map((x) => (x.id === d.id ? { ...x, isFavorite: v } : x)));
    apply(next);
    try {
      if (next) await FT_API.post(`/me/drills/${d.id}/favorite`);
      else await FT_API.delete(`/me/drills/${d.id}/favorite`);
    } catch (e: any) {
      apply(!next);
      messageApi.error(
        e?.response?.status === 401
          ? t("Sevimlilar uchun tizimga kiring", "Войдите, чтобы сохранять избранное")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  const ensureDetail = (id: number) => {
    if (details[id] || pendingRef.current.has(id)) return;
    pendingRef.current.add(id);
    FT_API.get(`/drills/${id}`)
      .then((res) => setDetails((c) => ({ ...c, [id]: unwrap(res.data) as Drill })))
      .catch(() => pendingRef.current.delete(id));
  };

  // ── Filters ─────────────────────────────────────────────────────────────
  const query = q.trim().toLowerCase();
  const filtered = drills.filter((d) => {
    if (tab === "fav" && !d.isFavorite) return false;
    if (media !== "ALL" && d.mediaType !== media && d.mediaType !== "BOTH") return false;
    if (query) {
      const hay = `${d.titleUz ?? ""} ${d.titleRu ?? ""} ${d.descriptionUz ?? ""} ${d.descriptionRu ?? ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const cats = useMemo(() => {
    const m = new Map<number, AgeCat>();
    drills.forEach((d) => d.ageCategories?.forEach((c) => m.set(c.id, c as AgeCat)));
    return [...m.values()].sort((a, b) => a.minAge - b.minAge);
  }, [drills]);

  const catOf = (d: Drill) => d.ageCategories?.[0]?.id ?? -1;
  const countFor = (id: number) =>
    id === 0 ? filtered.length : filtered.filter((d) => catOf(d) === id).length;

  const sections: { id: number; title: string; sub: string; items: Drill[] }[] = useMemo(() => {
    const make = (id: number) => {
      const items = filtered.filter((d) => catOf(d) === id);
      if (!items.length) return null;
      if (id === -1)
        return { id, title: t("Umumiy", "Общие"), sub: `${items.length} ${t("ta mashq", "упражнений")}`, items };
      const c = cats.find((x) => x.id === id)!;
      return {
        id,
        title: pick(c.titleUz, c.titleRu) || `U${c.maxAge}`,
        sub: `${c.minAge}–${c.maxAge} ${t("yosh", "лет")} · ${items.length} ${t("ta mashq", "упражнений")}`,
        items,
      };
    };
    const ids = ageSel !== 0 ? [ageSel] : [...cats.map((c) => c.id), -1];
    return ids.map(make).filter(Boolean) as { id: number; title: string; sub: string; items: Drill[] }[];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, cats, ageSel, lang]);

  const preview = previewId != null ? details[previewId] : null;
  const previewRow = drills.find((d) => d.id === previewId);

  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Mashqlar kutubxonasi", "Библиотека упражнений")}</h1>
          <p className={s.subtitle}>{t("Tayyor mashqlar va o'zingiz qo'shganlari", "Готовые упражнения и ваши собственные")}</p>
        </div>
        <div className={s.headBtns}>
          <Link to="/tactic-board" className={s.greenBtn}>
            ✎ {t("Taktik doska", "Тактическая доска")}
          </Link>
          <Link to="/tactic-board" className={s.ghostBtn}>
            + {t("O'z mashqim", "Своё упражнение")}
          </Link>
        </div>
      </header>

      {/* Search */}
      <div className={s.search}>
        <SearchOutlined />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Qidirish", "Поиск")} />
      </div>

      {/* Base / favorites tabs */}
      <div className={s.srcTabs}>
        <button type="button" className={tab === "base" ? s.srcOn : undefined} onClick={() => setTab("base")}>
          {t("Mashqlar bazasi", "База упражнений")}
        </button>
        <button type="button" className={tab === "fav" ? s.srcOn : undefined} onClick={() => setTab("fav")}>
          ☆ {t("Sevimlilar", "Избранное")}
        </button>
      </div>

      {/* Age chips with counts */}
      <div className={s.ageChips}>
        <button type="button" className={`${s.ageChip} ${ageSel === 0 ? s.ageOn : ""}`} onClick={() => setAgeSel(0)}>
          <b>{t("Barcha yosh toifalari", "Все возрасты")}</b>
          <i>{countFor(0)}</i>
        </button>
        {cats.map((c) => (
          <button key={c.id} type="button" className={`${s.ageChip} ${ageSel === c.id ? s.ageOn : ""}`} onClick={() => setAgeSel(c.id)}>
            <b>{pick(c.titleUz, c.titleRu)}</b>
            <span>{c.minAge}–{c.maxAge} {t("yosh", "лет")}</span>
            <i>{countFor(c.id)}</i>
          </button>
        ))}
        {filtered.some((d) => catOf(d) === -1) && (
          <button type="button" className={`${s.ageChip} ${ageSel === -1 ? s.ageOn : ""}`} onClick={() => setAgeSel(-1)}>
            <b>{t("Umumiy", "Общие")}</b>
            <i>{countFor(-1)}</i>
          </button>
        )}
      </div>

      {/* Media filter */}
      <div className={s.mediaChips}>
        {(
          [
            ["ALL", t("Hammasi", "Все")],
            ["ANIMATION", t("Animatsiya", "Анимация")],
            ["VIDEO", t("Video", "Видео")],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" className={media === k ? s.mediaOn : undefined} onClick={() => setMedia(k)}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={s.center}>
          <Spin size="large" />
        </div>
      ) : (
        sections.map((sec) => (
          <section key={sec.id} className={s.section}>
            <h2 className={s.secTitle}>
              {sec.title} <span>· {sec.sub}</span>
            </h2>
            <div className={s.grid}>
              {sec.items.map((d) => (
                <DrillCard
                  key={d.id}
                  drill={d}
                  detail={details[d.id]}
                  onVisible={() => ensureDetail(d.id)}
                  onPlay={() => {
                    ensureDetail(d.id);
                    setPreviewId(d.id);
                  }}
                  onFav={() => toggleFav(d)}
                  t={t}
                  pick={pick}
                />
              ))}
            </div>
          </section>
        ))
      )}
      {!loading && !sections.length && (
        <p className={s.empty}>{t("Hech narsa topilmadi.", "Ничего не найдено.")}</p>
      )}

      {/* Full animation right here (PF) */}
      <Modal
        open={previewId != null}
        footer={null}
        onCancel={() => setPreviewId(null)}
        width={780}
        destroyOnHidden
        title={previewRow ? pick(previewRow.titleUz, previewRow.titleRu) : ""}
      >
        {!preview ? (
          <div className={s.center}>
            <Spin size="large" />
          </div>
        ) : preview.isLocked ? (
          <div className={s.pvLocked}>
            <LockOutlined />
            <p>{t("Bu mashq obunachilar uchun.", "Это упражнение для подписчиков.")}</p>
            <Link to="/plans" className={s.greenBtn}>
              {t("Tariflarni ko'rish", "Смотреть тарифы")}
            </Link>
          </div>
        ) : (
          <>
            <MetaChips drill={preview} className={s.pvChips} />
            {preview.animation ? (
              <DrillViews animation={preview.animation} />
            ) : preview.videoUrl ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video className={s.pvVideo} src={preview.videoUrl} controls autoPlay />
            ) : null}
            {(preview.descriptionUz || preview.descriptionRu) && (
              <p className={s.pvDesc}>{pick(preview.descriptionUz, preview.descriptionRu)}</p>
            )}

            {(preview.developsUz || preview.developsRu) && (
              <div className={s.pvDev}>
                <span>{t("Rivojlantiradi", "Развивает")}:</span>
                {(pick(preview.developsUz, preview.developsRu) || "")
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean)
                  .slice(0, 4)
                  .map((x) => (
                    <i key={x}>{x}</i>
                  ))}
              </div>
            )}

            {(preview.tipsUz || preview.tipsRu) && (
              <div className={s.pvTipsBox}>
                <b>{t("Murabbiy maslahatlari", "Советы тренеру")}</b>
                <ul>
                  {(pick(preview.tipsUz, preview.tipsRu) || "")
                    .split("\n")
                    .map((x) => x.trim().replace(/^[•\-–—]\s*/, ""))
                    .filter(Boolean)
                    .map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                </ul>
              </div>
            )}

            {/* one compact row: equipment left, actions right */}
            <div className={s.pvMetaRow}>
              <span className={s.pvEquip}>
                {(pick(preview.equipmentUz, preview.equipmentRu) || equipSummary(preview.animation, t)) && (
                  <>
                    <b>{t("Jihozlar", "Инвентарь")}:</b>{" "}
                    {pick(preview.equipmentUz, preview.equipmentRu) || equipSummary(preview.animation, t)}
                  </>
                )}
              </span>
              <span className={s.pvActions}>
                <span
                  role="button"
                  tabIndex={0}
                  className={`${s.addFav} ${previewRow?.isFavorite ? s.favOn : ""}`}
                  onClick={() => previewRow && toggleFav(previewRow)}
                >
                  {previewRow?.isFavorite ? "★" : "☆"}
                </span>
                <Link to={`/drills/${preview.id}`} className={s.ghostBtn}>
                  {t("To'liq sahifa", "Полная страница")} →
                </Link>
              </span>
            </div>

            {/* PF: add this drill into one of my sessions (shared component) */}
            <AddToSession key={preview.id} drillId={preview.id} lang={lang} />
          </>
        )}
      </Modal>
    </div>
  );
}

// ─── Card ──────────────────────────────────────────────────────────────────
function DrillCard({
  drill,
  detail,
  onVisible,
  onPlay,
  onFav,
  t,
  pick,
}: {
  drill: Drill;
  detail?: Drill;
  onVisible: () => void;
  onPlay: () => void;
  onFav: () => void;
  t: (uz: string, ru: string) => string;
  pick: (uz?: string | null, ru?: string | null) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seenRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !seenRef.current) {
          seenRef.current = true;
          onVisible();
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const anim = detail?.animation;
  // PF meta ustunlari birinchi o'rinda; eski ma'lumot uchun animatsiyadan hisoblash qoladi.
  const pfScene = anim?.format === "pf" ? (anim.scene as { players?: unknown[] } | undefined) : undefined;
  const players =
    drill.players ??
    (pfScene?.players?.length ||
      (anim ? (anim.actors ?? []).filter((a: any) => a.kind !== "ball" && !(anim.ball ?? []).includes(a.id)).length : null));
  const equip = pick(drill.equipmentUz, drill.equipmentRu) || equipSummary(anim, t);
  const age = drill.ageCategories?.[0];
  const develops = (pick(drill.developsUz, drill.developsRu) || "").split(",")[0]?.trim();

  return (
    <div ref={ref} className={s.card}>
      <button type="button" className={s.thumb} onClick={onPlay}>
        {drill.isLocked ? (
          <span className={s.thumbLock}>
            <LockOutlined />
          </span>
        ) : anim ? (
          <DrillDiagram animation={anim} className={s.thumbSvg} />
        ) : drill.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={drill.thumbnailUrl} alt="" loading="lazy" />
        ) : (
          <span className={s.thumbSkel} />
        )}
        <span className={s.playBtn}>
          <PlayCircleFilled />
        </span>
        <span
          role="button"
          tabIndex={0}
          className={`${s.fav} ${drill.isFavorite ? s.favOn : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onFav();
          }}
        >
          {drill.isFavorite ? "★" : "☆"}
        </span>
      </button>

      {/* PF: the title opens the same modal — everything stays in the library */}
      <button type="button" className={s.cardTitle} onClick={onPlay}>
        {pick(drill.titleUz, drill.titleRu)}
      </button>
      {(drill.descriptionUz || drill.descriptionRu) && (
        <p className={s.cardDesc}>{pick(drill.descriptionUz, drill.descriptionRu)}</p>
      )}

      <div className={s.metaRows}>
        <div>
          <span>{t("O'yinchilar", "Игроки")}</span>
          <b>{players ?? "—"}</b>
        </div>
        <div>
          <span>{t("Yosh toifasi", "Возраст")}</span>
          <b>{drill.ageLabel || (age ? pick(age.titleUz, age.titleRu) : t("Umumiy", "Общие"))}</b>
        </div>
        <div>
          <span>{t("Jihozlar", "Инвентарь")}</span>
          <b>{equip ?? "—"}</b>
        </div>
      </div>

      <div className={s.chips}>
        {develops && <span className={s.devChip}>{develops}</span>}
        {drill.durationMin ? <span className={s.devChip}>{t(`${drill.durationMin} daq`, `${drill.durationMin} мин`)}</span> : null}
        <span className={`${s.mediaChip} ${drill.mediaType === "VIDEO" ? s.mediaVideo : ""}`}>
          {drill.mediaType === "VIDEO" ? "Video" : drill.mediaType === "BOTH" ? "Video+Anim" : t("Animatsiya", "Анимация")}
        </span>
      </div>
    </div>
  );
}
