"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { tokens } from "@/api/tokens";
import { useDispatch, useSelector } from "react-redux";
import {
  PlayCircleFilled,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  BookOutlined,
  CrownOutlined,
  CheckCircleFilled,
  ThunderboltFilled,
  GiftOutlined,
  RocketOutlined,
  TeamOutlined,
  ReadOutlined,
  ClockCircleOutlined,
  ScheduleOutlined,
  EditOutlined,
  UserOutlined,
  CalendarOutlined,
} from "@ant-design/icons";

import dynamic from "next/dynamic";
import { Link } from "@/lib/router-compat";
import { BOOKS_ENABLED, MASTERCLASS_ENABLED, TRAINING_ENABLED } from "@/lib/features";
import { useReveal } from "../../hook/useReveal";
import LazyHeroVideo from "../../components/ui/LazyHeroVideo/LazyHeroVideo";
import CoachCard from "../../components/ui/CoachCard/CoachCard";
import ContinueWatching from "../../components/ui/ContinueWatching/ContinueWatching";

// Footer is below the fold — split it into its own chunk so it doesn't
// inflate the initial JS bundle.
const Footer = dynamic(() => import("../../components/ui/Footer/Footer"), {
  ssr: false,
  loading: () => null,
});

import {
  fetchTrainingCategories,
  type TrainingCategory,
} from "../../store/trening/treningCategoriesSlice";
import {
  loadBooks,
  computeDisplayPrice,
  hasDiscount,
  formatPrice,
  type Book,
} from "../../store/books/booksSlice";
import {
  fetchPlans,
  calcFinalPrice,
  planHasDiscount,
  discountPercentValue,
  planTitle as planTitleFn,
  featureText,
  formatPrice as formatPlanPrice,
  durationLabel,
} from "../../store/plans/plansSlice";
import { useVisiblePlans } from "@/hook/useVisiblePlans";
import {
  fetchMasterclasses,
  type Masterclass,
} from "../../store/masterclass/masterclassSlice";

import s from "./HomePageV2.module.scss";

/* ───────── animated count-up ───────── */
const CountUp = ({
  value,
  suffix = "+",
  duration = 1400,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let raf: number | null = null;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
        setN(Math.round(eased * value));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      start();
      return () => {
        if (raf) cancelAnimationFrame(raf);
      };
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            start();
            obs.disconnect();
            break;
          }
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(node);
    return () => {
      obs.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
};

const FALLBACK_BG =
  "linear-gradient(135deg, #1f2937 0%, #111827 50%, #0f172a 100%)";

type Localized = [uz: string, ru: string, en: string];

/** What a coach gets in the Murabbiy module. */
const COACH_TOOLS: { to: string; icon: ReactNode; title: Localized; desc: Localized }[] = [
  {
    to: "/drills",
    icon: <PlayCircleFilled />,
    title: ["Mashqlar kutubxonasi", "Библиотека упражнений", "Drill library"],
    desc: [
      "460 dan ortiq mashq: chizma va animatsiya bilan, yosh toifalari boʻyicha.",
      "Более 460 упражнений со схемой и анимацией, по возрастным группам.",
      "460+ drills with diagrams and animation, sorted by age group.",
    ],
  },
  {
    to: "/sessions",
    icon: <ScheduleOutlined />,
    title: ["Mashgʻulot rejasi", "План тренировки", "Session plans"],
    desc: [
      "Badan qizdirish, asosiy va yakuniy qism. Tayyor rejalar va chop etish.",
      "Разминка, основная и заключительная части. Готовые планы и печать.",
      "Warm-up, main part and cool-down. Ready plans and printing.",
    ],
  },
  {
    to: "/murabbiy/profil",
    icon: <UserOutlined />,
    title: ["Murabbiy profili", "Профиль тренера", "Coach profile"],
    desc: [
      "Ismingiz, klubingiz va litsenziyangiz, saqlangan mashq va konspektlaringiz.",
      "Ваше имя, клуб и лицензия, сохранённые упражнения и конспекты.",
      "Your name, club and licence, saved drills and session plans.",
    ],
  },
  {
    to: "/teams",
    icon: <TeamOutlined />,
    title: ["Jamoa va davomat", "Команда и посещаемость", "Team and attendance"],
    desc: [
      "Oʻyinchilar roʻyxati, davomat va test natijalari bir joyda.",
      "Список игроков, посещаемость и результаты тестов в одном месте.",
      "Player list, attendance and test results in one place.",
    ],
  },
  {
    to: "/season-plan",
    icon: <CalendarOutlined />,
    title: ["Mavsum rejasi", "План сезона", "Season plan"],
    desc: [
      "Haftalik mikrotsikllar va bloklar, yosh toifalari boʻyicha.",
      "Недельные микроциклы и блоки по возрастным группам.",
      "Weekly microcycles and blocks by age group.",
    ],
  },
  {
    to: "/murabbiy/bilim",
    icon: <ReadOutlined />,
    title: ["Bilim", "База знаний", "Knowledge"],
    desc: [
      "Yosh bosqichlari, tamoyillar va kitoblardan qisqa gʻoyalar.",
      "Возрастные этапы, принципы и короткие идеи из книг.",
      "Age stages, principles and short ideas from books.",
    ],
  },
];

const HomePageV2 = () => {
  const dispatch = useDispatch<any>();
  const lang = useSelector(
    (state: any) => state.lang.lang
  ) as "uz" | "ru" | "en";
  // For data fields (titleUz/titleRu) — backend lacks _En, fall back to UZ.
  const pick = <T,>(uz: T, ru: T): T => (lang === "ru" ? ru : uz);
  // For UI labels with English support.
  const t = (uz: string, ru: string, en: string): string =>
    lang === "ru" ? ru : lang === "en" ? en : uz;

  // Select the raw arrays only — slicing here would return a new reference
  // every render and trigger react-redux's "selector returned a new value"
  // warning. We slice in a `useMemo` below.
  const trainingsAll = useSelector(
    (state: any) =>
      (state.treningCategory?.items ?? []) as TrainingCategory[]
  );
  const trainings = useMemo(
    () => trainingsAll.slice(0, 6),
    [trainingsAll]
  );
  const [books, setBooks] = useState<Book[]>([]);
  const plans = useVisiblePlans();
  const plansLoading = useSelector(
    (state: any) => (state.plans?.loading ?? false) as boolean
  );
  const masterclassesAll = useSelector(
    (state: any) => (state.masterclass?.list ?? []) as Masterclass[]
  );
  const masterclasses = useMemo(
    () => masterclassesAll.slice(0, 6),
    [masterclassesAll]
  );

  // inside Telegram a link from another page of the site lands here without a page load (see lib/telegramHome.ts)
  useEffect(() => {
    try {
      if (/tgWebAppData/.test(sessionStorage.getItem("__telegram__initParams") || "")) location.replace("/murabbiy");
    } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.add("home-v2-active");
      return () => {
        document.documentElement.classList.remove("home-v2-active");
      };
    }
  }, []);

  useEffect(() => {
    if (TRAINING_ENABLED)
      dispatch(
        fetchTrainingCategories({
          limit: 6,
          sortBy: "createdAt",
          sortOrder: "desc",
        } as any)
      );
    if (BOOKS_ENABLED)
      loadBooks({ limit: 4, sortBy: "createdAt", sortOrder: "desc" })
        .then(setBooks)
        .catch(() => undefined); // the section is simply not shown
    dispatch(fetchPlans());
    if (MASTERCLASS_ENABLED)
      dispatch(
        fetchMasterclasses({
          limit: 6,
          sortBy: "createdAt",
          sortOrder: "desc",
        } as any)
      );
  }, [dispatch]);

  const recommendedPlanId = plans.reduce<number | null>((best, p) => {
    if (best === null) return p.id;
    const bestPlan = plans.find((x) => x.id === best);
    if (!bestPlan) return p.id;
    return p.durationDays > bestPlan.durationDays ? p.id : best;
  }, null);

  const isUrl = (u?: string | null): u is string =>
    typeof u === "string" &&
    (u.startsWith("http://") || u.startsWith("https://"));

  const trustReveal = useReveal<HTMLElement>();
  const boardReveal = useReveal<HTMLElement>();
  const toolsReveal = useReveal<HTMLElement>();
  const trainReveal = useReveal<HTMLElement>();
  const booksReveal = useReveal<HTMLElement>();
  const mcReveal = useReveal<HTMLElement>();
  const plansReveal = useReveal<HTMLElement>();
  const stepsReveal = useReveal<HTMLElement>();
  const finalReveal = useReveal<HTMLElement>();

  // Plans carousel — show N at a time on desktop / tablet / phone.
  // Advance by ONE card per click, animated via CSS translateX track.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(!!tokens.access), []);
  const [plansPerPage, setPlansPerPage] = useState(3);
  useEffect(() => {
    const compute = () => {
      if (typeof window === "undefined") return 3;
      const w = window.innerWidth;
      if (w < 600) return 1;
      if (w < 1100) return 2;
      return 3;
    };
    setPlansPerPage(compute());
    const onResize = () => setPlansPerPage(compute());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const [planStart, setPlanStart] = useState(0);
  // How many "steps" the user can advance through (one step = one card shift).
  const planMaxStart = Math.max(0, plans.length - plansPerPage);
  // Clamp on resize / list shrink.
  useEffect(() => {
    if (planStart > planMaxStart) setPlanStart(planMaxStart);
  }, [planMaxStart, planStart]);

  return (
    <>
      <div className={s.pageWrap}>
        <CoachCard lang={lang} />

        {/* ─────────── 1. HERO ─────────── */}
        <section className={s.hero}>
          <span className={`${s.heroOrb} ${s.heroOrbA}`} aria-hidden="true" />
          <span className={`${s.heroOrb} ${s.heroOrbB}`} aria-hidden="true" />
          <div className={`${s.heroContent} ${s.fadeUp}`}>
            <div className={s.heroBadge}>
              <GiftOutlined />
              {TRAINING_ENABLED
                ? t(
                    "Bepul darslar barchaga ochiq",
                    "Бесплатные уроки доступны всем",
                    "Free lessons open to everyone"
                  )
                : t(
                    "Bepul mashqlar barchaga ochiq",
                    "Бесплатные упражнения доступны всем",
                    "Free drills open to everyone"
                  )}
            </div>

            <h1 className={s.heroTitle}>
              {t("Futbol murabbiyining", "Ежедневный помощник", "The everyday toolkit")}{" "}
              <br />
              <span className={s.heroTitleAccent}>
                {t("kundalik yordamchisi", "футбольного тренера", "for football coaches")}
              </span>
            </h1>

            <p className={s.heroSubtitle}>
              {t(
                "Mashq qidirib vaqt ketkazmang: 460 dan ortiq tayyor mashqdan tanlang, mashgʻulot rejasini tuzing va maydonga tayyor chiqing.",
                "Не тратьте время на поиск упражнений: выберите из более чем 460 готовых, составьте план тренировки и выходите на поле подготовленными.",
                "Stop losing time looking for drills: pick from 460+ ready ones, build your session plan and walk onto the pitch prepared."
              )}
            </p>

            <div className={s.heroActions}>
              <Link to={TRAINING_ENABLED ? "/training" : "/drills"} className={s.heroBtnPrimary}>
                <PlayCircleFilled />
                {TRAINING_ENABLED
                  ? t(
                      "Bepul koʻrishni boshlash",
                      "Смотреть бесплатно",
                      "Watch for free"
                    )
                  : t(
                      "Bepul mashqlarni koʻrish",
                      "Смотреть бесплатные упражнения",
                      "See free drills"
                    )}
              </Link>
              <Link to={signedIn ? "/murabbiy/profil" : "/register"} className={s.heroBtnGhost}>
                {signedIn ? t("Shaxsiy kabinet", "Личный кабинет", "My cabinet") : t("Akkaunt yaratish", "Создать аккаунт", "Create account")}
                <ArrowRightOutlined />
              </Link>
            </div>

            <ul className={s.heroBullets}>
              <li>
                <CheckCircleFilled />
                {t(
                  "Roʻyxatdan oʻtish bepul",
                  "Регистрация бесплатна",
                  "Sign up is free"
                )}
              </li>
              <li>
                <CheckCircleFilled />
                {t(
                  "Bir qator materiallar obunasiz ochiq",
                  "Часть материалов открыта без подписки",
                  "Many materials are free without a subscription"
                )}
              </li>
              <li>
                <CheckCircleFilled />
                {t(
                  "Obuna istalgan vaqt bekor qilinadi",
                  "Отмена подписки в один клик",
                  "Cancel anytime in one click"
                )}
              </li>
            </ul>
          </div>

          <div className={`${s.heroMedia} ${s.fadeUpDelay}`}>
            <LazyHeroVideo
              // a new element per language: <video> ignores a changed <source>
              key={lang === "ru" ? "ru" : "uz"}
              className={s.heroVideo}
              src={`/videos/hero-${lang === "ru" ? "ru" : "uz"}.mp4`}
              poster={`/videos/hero-${lang === "ru" ? "ru" : "uz"}.webp`}
              width={1280}
              height={800}
              ariaLabel={t(
                "Sayt imkoniyatlari: mashqlar, taktik doska, mashgʻulot rejasi va davomat",
                "Возможности сайта: упражнения, тактическая доска, план тренировки и посещаемость",
                "What the site offers: drills, tactic board, session plans and attendance"
              )}
              playLabel={t("Videoni koʻrish", "Смотреть видео", "Play the video")}
            />
          </div>
        </section>

        {/* ─────────── 2. TRUST STRIP ─────────── */}
        <section
          ref={trustReveal.ref}
          className={`${s.trustStrip} ${s.reveal} ${
            trustReveal.revealed ? s.revealed : ""
          }`}
        >
          <div className={s.trustItem} style={{ ["--i" as any]: 0 }}>
            <PlayCircleFilled />
            <div>
              <strong>
                <CountUp value={460} />
              </strong>
              <span>{t("mashqlar", "упражнений", "drills")}</span>
            </div>
          </div>
          <div className={s.trustItem} style={{ ["--i" as any]: 1 }}>
            <GiftOutlined />
            <div>
              <strong>
                <CountUp value={30} suffix="" />
              </strong>
              <span>{t("bepul mashq", "бесплатных упражнений", "free drills")}</span>
            </div>
          </div>
          <div className={s.trustItem} style={{ ["--i" as any]: 2 }}>
            <TeamOutlined />
            <div>
              <strong>
                <CountUp value={6} suffix="" />
              </strong>
              <span>{t("yosh toifasi", "возрастных групп", "age groups")}</span>
            </div>
          </div>
        </section>

        {/* ─────────── 2.1 TACTIC BOARD ─────────── */}
        <section
          ref={boardReveal.ref}
          className={`${s.boardBlock} ${s.reveal} ${
            boardReveal.revealed ? s.revealed : ""
          }`}
        >
          <div className={s.boardText}>
            <h2>
              {t(
                "Taktikani chizing va oʻyinchilarga koʻrsating",
                "Нарисуйте тактику и покажите игрокам",
                "Draw your tactics and show the players"
              )}
            </h2>
            <p>
              {t(
                "Oʻyinchilarni maydonga joylashtiring, harakatini chizing va animatsiya qilib koʻrsating.",
                "Расставьте игроков на поле, нарисуйте движения и покажите их в анимации.",
                "Place players on the pitch, draw their moves and play them as an animation."
              )}
            </p>
            <Link to="/tactic-board" className={s.boardBtn}>
              <EditOutlined />
              {t("Doskani ochish", "Открыть доску", "Open the board")}
            </Link>
            <span className={s.boardNote}>
              {t(
                "Sinab koʻrish uchun roʻyxatdan oʻtish shart emas",
                "Попробовать можно без регистрации",
                "Try it without signing up"
              )}
            </span>
          </div>
          <Link to="/tactic-board" className={s.boardShot} tabIndex={-1} aria-hidden="true">
            <img
              src={`/images/tactic-board-${lang === "ru" ? "ru" : "uz"}.webp`}
              alt=""
              width={1280}
              height={762}
              loading="lazy"
            />
          </Link>
        </section>

        {/* ─────────── 2.2 COACH TOOLS ─────────── */}
        <section
          ref={toolsReveal.ref}
          className={`${s.section} ${s.reveal} ${
            toolsReveal.revealed ? s.revealed : ""
          }`}
        >
          <header className={s.sectionHeader}>
            <div>
              <h2 className={s.sectionTitle}>
                {t("Murabbiyga kerakli hamma narsa", "Всё, что нужно тренеру", "Everything a coach needs")}
              </h2>
              <p className={s.sectionSub}>
                {t(
                  "Mashgʻulotga tayyorgarlikdan davomatgacha.",
                  "От подготовки тренировки до посещаемости.",
                  "From session prep to attendance."
                )}
              </p>
            </div>
            <Link to="/murabbiy" className={s.seeAll}>
              {t("Murabbiy boʻlimi", "Раздел тренера", "Coach section")}
              <ArrowRightOutlined />
            </Link>
          </header>

          <div className={s.stepsGrid}>
            {COACH_TOOLS.map((tool, idx) => (
              <Link
                key={tool.to}
                to={tool.to}
                className={s.stepCard}
                style={{ ["--gi" as any]: idx }}
              >
                <span className={s.stepIcon}>{tool.icon}</span>
                <h3 className={s.stepTitle}>{t(...tool.title)}</h3>
                <p className={s.stepDesc}>{t(...tool.desc)}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* ─────────── 2.5 CONTINUE WATCHING (auth + has progress) ─────── */}
        {TRAINING_ENABLED && <ContinueWatching lang={lang} />}

        {/* ─────────── 3. FEATURED TRAININGS ─────────── */}
        {TRAINING_ENABLED && (
          <section
            ref={trainReveal.ref}
            className={`${s.section} ${s.reveal} ${
              trainReveal.revealed ? s.revealed : ""
            }`}
          >
            <header className={s.sectionHeader}>
              <div>
                <h2 className={s.sectionTitle}>
                  {t("Mashgʻulotlar", "Тренировки", "Trainings")}
                </h2>
                <p className={s.sectionSub}>
                  {t(
                    "Yosh va mavzu boʻyicha kategoriyalar — bepullari ham bor.",
                    "Категории по возрастам и темам — есть бесплатные.",
                    "Categories by age and topic — free ones included."
                  )}
                </p>
              </div>
              <Link to="/training" className={s.seeAll}>
                {t("Barchasi", "Все", "View all")}
                <ArrowRightOutlined />
              </Link>
            </header>

            <div className={s.trainingGrid}>
              {trainings.length === 0
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={s.trainingSkeleton} />
                  ))
                : trainings.map((c, idx) => {
                    const cover = c.imageUrl;
                    return (
                      <Link
                        key={c.id}
                        to={`/training/${c.id}`}
                        className={s.trainingCard}
                        style={{ ["--gi" as any]: idx }}
                      >
                        <div
                          className={s.trainingImg}
                          style={
                            isUrl(cover)
                              ? { backgroundImage: `url("${cover}")` }
                              : { background: FALLBACK_BG }
                          }
                        >
                          {c.ageCategory && (
                            <span className={s.ageBadge}>
                              {c.ageCategory.titleUz}
                            </span>
                          )}
                        </div>
                        <div className={s.trainingBody}>
                          <h3 className={s.trainingTitle}>
                            {pick(c.titleUz, c.titleRu)}
                          </h3>
                          <div className={s.trainingMeta}>
                            <PlayCircleFilled />
                            {typeof c.lessonCount === "number"
                              ? `${c.lessonCount} ${t(
                                  "ta dars",
                                  "урок(ов)",
                                  "lessons"
                                )}`
                              : t("Darslar", "Уроки", "Lessons")}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
            </div>
          </section>
        )}

        {/* ─────────── 4. FEATURED BOOKS ─────────── */}
        {BOOKS_ENABLED && books.length > 0 && (
          <section
            ref={booksReveal.ref}
            className={`${s.section} ${s.reveal} ${
              booksReveal.revealed ? s.revealed : ""
            }`}
          >
            <header className={s.sectionHeader}>
              <div>
                <h2 className={s.sectionTitle}>
                  {t("Kutubxona", "Библиотека", "Library")}
                </h2>
                <p className={s.sectionSub}>
                  {t(
                    "Mutaxassislardan kitoblar va konspektlar.",
                    "Книги и конспекты от профессионалов.",
                    "Books and notes from professionals."
                  )}
                </p>
              </div>
              <Link to="/books" className={s.seeAll}>
                {t("Barchasi", "Все", "View all")}
                <ArrowRightOutlined />
              </Link>
            </header>

            <div className={s.bookGrid}>
              {books.map((b, idx) => {
                    const final = computeDisplayPrice(b);
                    const discounted = hasDiscount(b);
                    const isFree = b.basePrice === 0;
                    return (
                      <Link
                        key={b.id}
                        to={`/books/${b.id}`}
                        className={s.bookCard}
                        style={{ ["--gi" as any]: idx }}
                      >
                        <div
                          className={s.bookCover}
                          style={
                            isUrl(b.coverImageUrl)
                              ? {
                                  backgroundImage: `url("${b.coverImageUrl}")`,
                                }
                              : { background: FALLBACK_BG }
                          }
                        >
                          {!isUrl(b.coverImageUrl) && (
                            <BookOutlined className={s.bookCoverIcon} />
                          )}
                          {isFree ? (
                            <span className={s.bookBadgeFree}>
                              <GiftOutlined />
                              {t("Bepul", "Бесплатно", "Free")}
                            </span>
                          ) : discounted ? (
                            <span className={s.bookBadgeSale}>
                              {t("Chegirma", "Скидка", "Sale")}
                            </span>
                          ) : null}
                        </div>
                        <div className={s.bookBody}>
                          <h3 className={s.bookTitle}>
                            {pick(b.titleUz, b.titleRu)}
                          </h3>
                          <div className={s.bookPrice}>
                            {isFree ? (
                              <span className={s.bookPriceFree}>
                                {t("Bepul", "Бесплатно", "Free")}
                              </span>
                            ) : (
                              <>
                                {discounted && (
                                  <span className={s.bookPriceOld}>
                                    {formatPrice(b.basePrice)}
                                  </span>
                                )}
                                <span className={s.bookPriceNow}>
                                  {formatPrice(final)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
            </div>
          </section>
        )}

        {/* ─────────── 5. MASTERCLASS SLIDER ─────────── */}
        {MASTERCLASS_ENABLED && masterclasses.length > 0 && (
          <section
            ref={mcReveal.ref}
            className={`${s.section} ${s.reveal} ${
              mcReveal.revealed ? s.revealed : ""
            }`}
          >
            <header className={s.sectionHeader}>
              <div>
                <h2 className={s.sectionTitle}>
                  {t("Masterclasslar", "Мастер-классы", "Masterclasses")}
                </h2>
                <p className={s.sectionSub}>
                  {t(
                    "Yetakchi murabbiylardan chuqur mavzular.",
                    "Глубокое погружение в темы от ведущих тренеров.",
                    "Deep dives into key topics from leading coaches."
                  )}
                </p>
              </div>
              <Link to="/masterclass" className={s.seeAll}>
                {t("Barchasi", "Все", "View all")}
                <ArrowRightOutlined />
              </Link>
            </header>

            <div className={s.mcRow}>
              {masterclasses.map((m, idx) => {
                const cover = m.masterclassCategory?.imageUrl;
                return (
                  <Link
                    key={m.id}
                    to={`/masterclass/${m.id}`}
                    className={s.mcCard}
                    style={{ ["--gi" as any]: idx }}
                  >
                    <div
                      className={s.mcImg}
                      style={
                        isUrl(cover)
                          ? { backgroundImage: `url("${cover}")` }
                          : { background: FALLBACK_BG }
                      }
                    >
                      <div className={s.mcOverlay} />
                      <span className={s.mcKind}>
                        {t("Masterclass", "Мастер-класс", "Masterclass")}
                      </span>
                    </div>
                    <div className={s.mcBody}>
                      <h3 className={s.mcTitle}>
                        {pick(m.titleUz, m.titleRu)}
                      </h3>
                      {m.masterclassCategory && (
                        <div className={s.mcCat}>
                          {pick(
                            m.masterclassCategory.titleUz,
                            m.masterclassCategory.titleRu
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ─────────── 6. PRICING TEASER ─────────── */}
        {(plans.length > 0 || plansLoading) && (
          <section
            ref={plansReveal.ref}
            className={`${s.section} ${s.reveal} ${
              plansReveal.revealed ? s.revealed : ""
            }`}
          >
            <header className={s.sectionHeaderCenter}>
              <div className={s.heroBadge}>
                <CrownOutlined />
                {t("Obuna", "Подписка", "Subscription")}
              </div>
              <h2 className={s.sectionTitleCenter}>
                {t(
                  "Yana koʻproq kerakmi? Barcha materiallarni oching",
                  "Хотите больше? Откройте все материалы",
                  "Want more? Unlock all the content"
                )}
              </h2>
              <p className={s.sectionSubCenter}>
                {TRAINING_ENABLED
                  ? t(
                      "Bepul darslar bepul qoladi. Obuna premium kontentni ochib beradi.",
                      "Бесплатные уроки остаются бесплатными. Подписка открывает премиум-контент.",
                      "Free lessons stay free. A subscription unlocks premium content."
                    )
                  : t(
                      "Bepul mashqlar bepul qoladi. Obuna premium kontentni ochib beradi.",
                      "Бесплатные упражнения остаются бесплатными. Подписка открывает премиум-контент.",
                      "Free drills stay free. A subscription unlocks premium content."
                    )}
              </p>
            </header>

            <div className={s.planCarousel}>
              {planMaxStart > 0 && (
                <button
                  type="button"
                  className={`${s.planNav} ${s.planNavPrev}`}
                  disabled={planStart === 0}
                  onClick={() =>
                    setPlanStart((i) => Math.max(0, i - 1))
                  }
                  aria-label={t("Oldingi", "Предыдущий", "Previous")}
                >
                  <ArrowLeftOutlined />
                </button>
              )}

              <div
                className={s.planViewport}
                style={{ ["--per-page" as any]: plansPerPage }}
              >
                <div
                  className={s.planTrack}
                  style={{
                    ["--shift" as any]: planStart,
                  }}
                >
                  {plans.length === 0 && plansLoading
                    ? Array.from({ length: plansPerPage }).map((_, i) => (
                        <div
                          key={`skel-${i}`}
                          className={`${s.planCard} ${s.planCardSkeleton}`}
                        />
                      ))
                    : null}
                  {plans.map((p, idx) => {
                const isRecommended =
                  p.id === recommendedPlanId && plans.length > 1;
                const discounted = planHasDiscount(p);
                const finalP = calcFinalPrice(p);
                const percent = discountPercentValue(p);
                const dur = durationLabel(p.durationDays, lang);
                const visibleFeatures = (p.features ?? []).slice(0, 5);
                return (
                  <div
                    key={p.id}
                    className={`${s.planCard} ${
                      isRecommended ? s.planCardRecommended : ""
                    }`}
                    style={{ ["--gi" as any]: idx }}
                  >
                    {isRecommended && (
                      <div className={s.planRibbon}>
                        <ThunderboltFilled />
                        {t("Eng foydali", "Лучший выбор", "Best value")}
                      </div>
                    )}
                    {discounted && (
                      <span className={s.planDiscount}>−{percent}%</span>
                    )}

                    <div className={s.planHead}>
                      <h3 className={s.planTitle}>{planTitleFn(p, lang)}</h3>
                      <div className={s.planDurMeta}>
                        <ClockCircleOutlined />
                        {dur}
                      </div>
                    </div>

                    <div className={s.planPriceBlock}>
                      {discounted && (
                        <span className={s.planPriceOld}>
                          {formatPlanPrice(p.basePrice)}{" "}
                          {t("soʻm", "сум", "UZS")}
                        </span>
                      )}
                      <div className={s.planPriceRow}>
                        <span className={s.planPriceNow}>
                          {formatPlanPrice(finalP)}
                        </span>
                        <span className={s.planPriceCur}>
                          {t("soʻm", "сум", "UZS")}
                        </span>
                      </div>
                      <span className={s.planDur}>/ {dur}</span>
                    </div>

                    {visibleFeatures.length > 0 && (
                      <ul className={s.planFeatures}>
                        {visibleFeatures.map((f, i) => (
                          <li
                            key={i}
                            className={`${s.planFeatureItem} ${
                              f.highlight ? s.planFeatureHighlight : ""
                            }`}
                          >
                            <CheckCircleFilled />
                            <span>{featureText(f, lang)}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <Link to={`/plans/${p.id}`} className={s.planDetails}>
                      {t("Batafsil", "Подробнее", "Details")}
                    </Link>

                    <Link
                      to={`/plans/${p.id}`}
                      className={`${s.planSubscribeBtn} ${
                        isRecommended ? s.planSubscribeBtnPrimary : ""
                      }`}
                    >
                      <CrownOutlined />
                      {t("Obuna boʻlish", "Подписаться", "Subscribe")}
                    </Link>
                  </div>
                );
              })}
                </div>
              </div>

              {planMaxStart > 0 && (
                <button
                  type="button"
                  className={`${s.planNav} ${s.planNavNext}`}
                  disabled={planStart >= planMaxStart}
                  onClick={() =>
                    setPlanStart((i) => Math.min(planMaxStart, i + 1))
                  }
                  aria-label={t("Keyingi", "Следующий", "Next")}
                >
                  <ArrowRightOutlined />
                </button>
              )}
            </div>

            {planMaxStart > 0 && (
              <div className={s.planDots} role="tablist">
                {Array.from({ length: planMaxStart + 1 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === planStart}
                    className={`${s.planDot} ${
                      i === planStart ? s.planDotActive : ""
                    }`}
                    onClick={() => setPlanStart(i)}
                  />
                ))}
              </div>
            )}

            <div className={s.plansFooter}>
              <Link to="/plans" className={s.plansFooterLink}>
                {t("Barcha tariflar", "Все тарифы", "All plans")}
                <ArrowRightOutlined />
              </Link>
            </div>
          </section>
        )}

        {/* ─────────── 7. HOW IT WORKS ─────────── */}
        <section
          ref={stepsReveal.ref}
          className={`${s.section} ${s.reveal} ${
            stepsReveal.revealed ? s.revealed : ""
          }`}
        >
          <header className={s.sectionHeaderCenter}>
            <h2 className={s.sectionTitleCenter}>
              {t("Qanday ishlaydi", "Как это работает", "How it works")}
            </h2>
            <p className={s.sectionSubCenter}>
              {t(
                "Uch oddiy qadam — va mashgʻulotingiz tayyor.",
                "Три простых шага — и тренировка готова.",
                "Three simple steps and your session is ready."
              )}
            </p>
          </header>

          <div className={s.stepsGrid}>
            <div className={s.stepCard} style={{ ["--gi" as any]: 0 }}>
              <div className={s.stepNumber}>1</div>
              <RocketOutlined className={s.stepIcon} />
              <h3 className={s.stepTitle}>
                {t(
                  "Akkaunt yarating",
                  "Создайте аккаунт",
                  "Create an account"
                )}
              </h3>
              <p className={s.stepDesc}>
                {t(
                  "Roʻyxatdan oʻtish bepul va bir daqiqa oladi.",
                  "Регистрация бесплатна и занимает минуту.",
                  "Sign up is free and takes a minute."
                )}
              </p>
            </div>
            <div className={s.stepCard} style={{ ["--gi" as any]: 1 }}>
              <div className={s.stepNumber}>2</div>
              <PlayCircleFilled className={s.stepIcon} />
              <h3 className={s.stepTitle}>
                {TRAINING_ENABLED
                  ? t(
                      "Bepul darslarni koʻring",
                      "Смотрите бесплатные уроки",
                      "Watch the free lessons"
                    )
                  : t(
                      "Bepul mashqlarni koʻring",
                      "Смотрите бесплатные упражнения",
                      "See the free drills"
                    )}
              </h3>
              <p className={s.stepDesc}>
                {TRAINING_ENABLED
                  ? t(
                      "Bir qator mashgʻulot va materiallar obunasiz ochiq.",
                      "Часть тренировок и материалов открыта без подписки.",
                      "Many trainings and materials are open without a subscription."
                    )
                  : t(
                      "Bir qator mashq va materiallar obunasiz ochiq.",
                      "Часть упражнений и материалов открыта без подписки.",
                      "Many drills and materials are open without a subscription."
                    )}
              </p>
            </div>
            <div className={s.stepCard} style={{ ["--gi" as any]: 2 }}>
              <div className={s.stepNumber}>3</div>
              <CrownOutlined className={s.stepIcon} />
              <h3 className={s.stepTitle}>
                {t(
                  "Obuna bilan barchasini oching",
                  "Откройте всё с подпиской",
                  "Unlock everything with a plan"
                )}
              </h3>
              <p className={s.stepDesc}>
                {t(
                  "Tayyor boʻlganingizda — mos tarifni ulang.",
                  "Когда будете готовы — подключите подходящий тариф.",
                  "When you're ready, pick a plan that fits."
                )}
              </p>
            </div>
          </div>
        </section>

        {/* ─────────── 8. FINAL CTA ─────────── */}
        <section
          ref={finalReveal.ref}
          className={`${s.finalCta} ${s.reveal} ${
            finalReveal.revealed ? s.revealed : ""
          }`}
        >
          <h2 className={s.finalTitle}>
            {t(
              "Keyingi mashgʻulotingizni bugun tayyorlang",
              "Подготовьте следующую тренировку сегодня",
              "Plan your next session today"
            )}
          </h2>
          <p className={s.finalSub}>
            {t(
              "Roʻyxatdan oʻtish bepul. Hech qanday karta yoki majburiyat yoʻq.",
              "Регистрация бесплатна. Никаких карт и обязательств.",
              "Sign up is free. No cards, no commitments."
            )}
          </p>
          <div className={s.finalActions}>
            <Link to={signedIn ? "/murabbiy/profil" : "/register"} className={s.heroBtnPrimary}>
              {signedIn ? t("Shaxsiy kabinet", "Личный кабинет", "My cabinet") : t("Akkaunt yaratish", "Создать аккаунт", "Create account")}
              <ArrowRightOutlined />
            </Link>
            <Link to={TRAINING_ENABLED ? "/training" : "/drills"} className={s.heroBtnGhostInverse}>
              {TRAINING_ENABLED
                ? t(
                    "Darslarni koʻrish",
                    "Посмотреть уроки",
                    "Browse lessons"
                  )
                : t(
                    "Mashqlarni koʻrish",
                    "Посмотреть упражнения",
                    "Browse drills"
                  )}
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
};

export default HomePageV2;
