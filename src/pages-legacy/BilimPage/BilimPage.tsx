"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { BulbOutlined, ReadOutlined, RiseOutlined, SearchOutlined } from "@ant-design/icons";
import {
  AGE_STAGES,
  BILIM_SOURCES,
  COACHING_TIPS,
  PRINCIPLES,
  TIP_CATEGORIES,
  type AgeStage,
  type CoachingTip,
  type Loc,
  type Principle,
  type SourceBook,
  type TipCategory,
} from "@/content/bilim-data";
import FT_API from "@/api/api";
import s from "./BilimPage.module.scss";

// ── API rows (admin-managed) → the static shapes this page renders ────────
const mapApi = (d: any): { tips: CoachingTip[]; stages: AgeStage[]; principles: Principle[]; sources: Record<string, SourceBook> } => ({
  tips: (d.tips ?? []).map((x: any) => ({
    id: x.key ?? String(x.id),
    category: x.category,
    source: x.sourceKey ?? "",
    title: { uz: x.titleUz, ru: x.titleRu },
    body: { uz: x.bodyUz, ru: x.bodyRu },
    cues: x.cues ?? [],
  })),
  stages: (d.stages ?? []).map((x: any) => ({
    id: x.key ?? String(x.id),
    ages: x.ages,
    title: { uz: x.titleUz, ru: x.titleRu },
    goal: { uz: x.goalUz, ru: x.goalRu },
    profile: x.data?.profile ?? [],
    focus: {
      technical: x.data?.focus?.technical ?? [],
      tactical: x.data?.focus?.tactical ?? [],
      physical: x.data?.focus?.physical ?? [],
      mental: x.data?.focus?.mental ?? [],
    },
    formats: x.data?.formats ?? [],
    session: x.data?.session ?? { uz: "", ru: "" },
    coachDo: x.data?.coachDo ?? [],
    coachAvoid: x.data?.coachAvoid ?? [],
    heading: x.data?.heading ?? { uz: "", ru: "" },
    sources: x.data?.sources ?? [],
  })),
  principles: (d.principles ?? []).map((x: any) => ({
    id: x.key ?? String(x.id),
    title: { uz: x.titleUz, ru: x.titleRu },
    idea: { uz: x.ideaUz, ru: x.ideaRu },
    tips: x.tips ?? [],
    sources: x.sources ?? [],
  })),
  sources: Object.fromEntries(
    (d.sources ?? []).map((x: any) => [x.key, { id: x.key, title: x.title, author: x.author }])
  ),
});

type TabKey = "tips" | "stages" | "principles";
type CatKey = TipCategory | "all";

export default function BilimPage() {
  const lang = useSelector((state: any) => state.lang.lang);
  const isRu = lang === "ru";
  const L = (p: Loc) => (isRu ? p.ru : p.uz);
  const t = (uz: string, ru: string) => (isRu ? ru : uz);

  const [tab, setTab] = useState<TabKey>("tips");
  const [cat, setCat] = useState<CatKey>("all");
  const [q, setQ] = useState("");
  const [stageId, setStageId] = useState<string>(AGE_STAGES[0]?.id ?? "");

  // Live content from the admin-managed API; the bundled data is the fallback
  // (first paint + offline + pre-deploy safety).
  const [content, setContent] = useState({
    tips: COACHING_TIPS,
    stages: AGE_STAGES,
    principles: PRINCIPLES,
    sources: BILIM_SOURCES,
  });

  useEffect(() => {
    let alive = true;
    FT_API.get("/bilim")
      .then((res) => {
        if (!alive) return;
        const d = res.data?.data ?? res.data;
        if (d?.tips?.length) {
          const mapped = mapApi(d);
          setContent(mapped);
          setStageId((cur) =>
            mapped.stages.some((x) => x.id === cur) ? cur : mapped.stages[0]?.id ?? cur
          );
        }
      })
      .catch(() => undefined); // static fallback stays
    return () => {
      alive = false;
    };
  }, []);

  const { tips: ALL_TIPS, stages: STAGES, principles: PRINCIPLES_L, sources: SOURCES } = content;

  const query = q.trim().toLowerCase();
  const tips = useMemo(() => {
    return ALL_TIPS.filter((tip) => {
      if (cat !== "all" && tip.category !== cat) return false;
      if (!query) return true;
      const hay = [tip.title.uz, tip.title.ru, tip.body.uz, tip.body.ru]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });
  }, [ALL_TIPS, cat, query]);

  const catCount = (key: CatKey) =>
    key === "all" ? ALL_TIPS.length : ALL_TIPS.filter((x) => x.category === key).length;

  const activeStage: AgeStage | undefined =
    STAGES.find((x) => x.id === stageId) ?? STAGES[0];

  const srcLine = (keys: string[]) =>
    keys
      .map((k) => SOURCES[k])
      .filter(Boolean)
      .map((b) => `${b.title} — ${b.author}`);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "tips", label: t("Maslahatlar", "Советы"), icon: <BulbOutlined /> },
    { key: "stages", label: t("Yosh bosqichlari", "Возрастные этапы"), icon: <RiseOutlined /> },
    { key: "principles", label: t("Tamoyillar", "Принципы"), icon: <ReadOutlined /> },
  ];

  return (
    <div className={s.page}>
      <header className={s.head}>
        <div>
          <h1 className={s.title}>{t("Bilim", "Знание")}</h1>
          <p className={s.subtitle}>
            {t(
              "Murabbiylik uslubiyati, yosh bosqichlari va o'quv tamoyillari — kitob manbalari bilan.",
              "Методика тренера, возрастные этапы и принципы обучения — со ссылками на книги.",
            )}
          </p>
        </div>
      </header>

      <div className={s.tabs}>
        {tabs.map((tb) => (
          <button
            key={tb.key}
            className={`${s.tab} ${tab === tb.key ? s.tabActive : ""}`}
            onClick={() => setTab(tb.key)}
            type="button"
          >
            <span className={s.tabIcon}>{tb.icon}</span>
            {tb.label}
          </button>
        ))}
      </div>

      {/* ===== Maslahatlar ===== */}
      {tab === "tips" && (
        <>
          <div className={s.toolbar}>
            <div className={s.chips}>
              {TIP_CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`${s.chip} ${cat === c.key ? s.chipActive : ""}`}
                  onClick={() => setCat(c.key as CatKey)}
                >
                  {L(c.label)}
                  <span className={s.chipNum}>{catCount(c.key as CatKey)}</span>
                </button>
              ))}
            </div>
            <div className={s.search}>
              <SearchOutlined className={s.searchIcon} />
              <input
                className={s.searchInput}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("Maslahat qidirish…", "Поиск совета…")}
              />
            </div>
          </div>

          <p className={s.count}>
            {tips.length} {t("ta maslahat", "советов")}
          </p>

          <div className={s.tipGrid}>
            {tips.map((tip) => {
              const cm = TIP_CATEGORIES.find((c) => c.key === tip.category);
              const book = SOURCES[tip.source];
              return (
                <article key={tip.id} className={s.tipCard}>
                  <div className={s.tipTop}>
                    <span className={`${s.catBadge} ${s["cat_" + tip.category]}`}>
                      {cm ? L(cm.label) : tip.category}
                    </span>
                  </div>
                  <h3 className={s.tipTitle}>{L(tip.title)}</h3>
                  <p className={s.tipBody}>{L(tip.body)}</p>
                  {tip.cues.length > 0 && (
                    <ul className={s.cues}>
                      {tip.cues.map((cue, i) => (
                        <li key={i}>{L(cue)}</li>
                      ))}
                    </ul>
                  )}
                  {book && (
                    <div className={s.tipSrc}>
                      <ReadOutlined /> {book.title} — <span>{book.author}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {tips.length === 0 && (
            <p className={s.empty}>{t("Hech narsa topilmadi.", "Ничего не найдено.")}</p>
          )}
        </>
      )}

      {/* ===== Yosh bosqichlari ===== */}
      {tab === "stages" && activeStage && (
        <div className={s.stageWrap}>
          <div className={s.stageTabs}>
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`${s.stageTab} ${stageId === st.id ? s.stageTabActive : ""}`}
                onClick={() => setStageId(st.id)}
              >
                <span className={s.stageAges}>{st.ages}</span>
                <span className={s.stageName}>{L(st.title)}</span>
              </button>
            ))}
          </div>

          <div className={s.stagePanel}>
            <div className={s.stageHead}>
              <div>
                <span className={s.stagePill}>{activeStage.ages} {t("yosh", "лет")}</span>
                <h2 className={s.stageH2}>{L(activeStage.title)}</h2>
              </div>
            </div>
            <p className={s.stageGoal}>{L(activeStage.goal)}</p>

            <StageBlock title={t("Bu yoshdagi bola", "Ребёнок в этом возрасте")} items={activeStage.profile} L={L} />

            <h3 className={s.stageSub}>{t("E'tibor markazi", "В центре внимания")}</h3>
            <div className={s.focusGrid}>
              <FocusCol tone="tech" label={t("Texnika", "Техника")} items={activeStage.focus.technical} L={L} />
              <FocusCol tone="tact" label={t("Taktika", "Тактика")} items={activeStage.focus.tactical} L={L} />
              <FocusCol tone="phys" label={t("Jismoniy", "Физическое")} items={activeStage.focus.physical} L={L} />
              <FocusCol tone="ment" label={t("Ruhiy", "Ментальное")} items={activeStage.focus.mental} L={L} />
            </div>

            <div className={s.twoCol}>
              <StageBlock title={t("O'yin formatlari", "Форматы игры")} items={activeStage.formats} L={L} />
              <div className={s.sessionBox}>
                <h4 className={s.blockTitle}>{t("Mashg'ulot tuzilishi", "Структура тренировки")}</h4>
                <p className={s.sessionText}>{L(activeStage.session)}</p>
              </div>
            </div>

            <div className={s.twoCol}>
              <StageBlock title={t("Murabbiy nima qilsin", "Что делать тренеру")} items={activeStage.coachDo} tone="do" L={L} />
              <StageBlock title={t("Nimadan qochish kerak", "Чего избегать")} items={activeStage.coachAvoid} tone="avoid" L={L} />
            </div>

            {activeStage.heading && (
              <div className={s.headingNote}>
                <strong>{t("Bosh bilan zarba", "Игра головой")}:</strong> {L(activeStage.heading)}
              </div>
            )}

            {srcLine(activeStage.sources).length > 0 && (
              <div className={s.srcBox}>
                <ReadOutlined /> {t("Manbalar", "Источники")}:
                <ul>
                  {srcLine(activeStage.sources).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== Tamoyillar ===== */}
      {tab === "principles" && (
        <div className={s.prinGrid}>
          {PRINCIPLES_L.map((p, i) => (
            <article key={p.id} className={s.prinCard}>
              <div className={s.prinNum}>{i + 1}</div>
              <h3 className={s.prinTitle}>{L(p.title)}</h3>
              <p className={s.prinIdea}>{L(p.idea)}</p>
              {p.tips.length > 0 && (
                <ul className={s.cues}>
                  {p.tips.map((tp, j) => (
                    <li key={j}>{L(tp)}</li>
                  ))}
                </ul>
              )}
              {srcLine(p.sources).length > 0 && (
                <div className={s.tipSrc}>
                  <ReadOutlined /> {srcLine(p.sources).join(" · ")}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function StageBlock({
  title,
  items,
  tone,
  L,
}: {
  title: string;
  items: Loc[];
  tone?: "do" | "avoid";
  L: (p: Loc) => string;
}) {
  return (
    <div className={s.block}>
      <h4 className={`${s.blockTitle} ${tone === "do" ? s.doTitle : ""} ${tone === "avoid" ? s.avoidTitle : ""}`}>
        {title}
      </h4>
      <ul className={`${s.blockList} ${tone === "avoid" ? s.avoidList : ""}`}>
        {items.map((it, i) => (
          <li key={i}>{L(it)}</li>
        ))}
      </ul>
    </div>
  );
}

function FocusCol({
  tone,
  label,
  items,
  L,
}: {
  tone: "tech" | "tact" | "phys" | "ment";
  label: string;
  items: Loc[];
  L: (p: Loc) => string;
}) {
  return (
    <div className={`${s.focusCol} ${s["focus_" + tone]}`}>
      <div className={s.focusLabel}>{label}</div>
      <ul>
        {items.map((it, i) => (
          <li key={i}>{L(it)}</li>
        ))}
      </ul>
    </div>
  );
}
