"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { useSelector } from "react-redux";
import { Spin } from "antd";
import {
  ArrowLeftOutlined,
  ColumnHeightOutlined,
  ColumnWidthOutlined,
  LeftOutlined,
  RightOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from "@ant-design/icons";
import { useSearchParams } from "next/navigation";
import { Link, useNavigate, useParams } from "@/lib/router-compat";
import FT_API from "@/api/api";
import { tokens } from "@/api/tokens";
import s from "./BookReaderPage.module.scss";

type OpenBook = { titleUz: string; titleRu: string; totalPages: number; lastPageRead: number };

const ZOOMS = [1, 1.5, 2, 3];

/** Shows a book page by page. Pages come as pictures (paid books with the reader's account on them); there is no file to save. */
const BookReaderPage = () => {
  const id = useParams<{ id: string }>()?.id;
  // which language edition to read; the book's main one without it
  const edition = useSearchParams()?.get("lang") ?? undefined;
  const navigate = useNavigate();
  const lang = useSelector((state: any) => state.lang.lang);
  const t = (uz: string, ru: string, en: string): string =>
    lang === "ru" ? ru : lang === "en" ? en : uz;

  const [book, setBook] = useState<OpenBook | null>(null);
  const [page, setPage] = useState(1);
  const [field, setField] = useState("1");
  const [zoom, setZoom] = useState(0);
  // the whole page on the screen, or the page as wide as the screen (phones always get the width, see the styles)
  const [wide, setWide] = useState(false);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const cache = useRef(new Map<number, Promise<Blob>>());

  const total = book?.totalPages ?? 0;

  useEffect(() => {
    if (!tokens.access) {
      navigate(`/login?next=${encodeURIComponent(`/me/books/${id}/read${edition ? `?lang=${edition}` : ""}`)}`, { replace: true });
      return;
    }
    let alive = true;
    setFailed(false);
    FT_API.get(`/me/books/${id}/read`, { params: { lang: edition } })
      .then((res) => {
        if (!alive) return;
        const data: OpenBook = res.data.data;
        setBook(data);
        setPage(Math.min(Math.max(data.lastPageRead, 1), data.totalPages));
      })
      .catch((err) => {
        if (!alive) return;
        // not theirs yet: the book's own page offers to get it
        if (err?.response?.status === 404) navigate(`/books/${id}`, { replace: true });
        else setFailed(true);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, edition, attempt]);

  const load = useCallback(
    (n: number) => {
      const map = cache.current;
      if (!map.has(n)) {
        const blob = FT_API.get(`/me/books/${id}/pages/${n}`, { params: { lang: edition }, responseType: "blob" }).then((r) => r.data as Blob);
        blob.catch(() => map.delete(n));
        map.set(n, blob);
        if (map.size > 8) map.delete(map.keys().next().value as number);
      }
      return map.get(n) as Promise<Blob>;
    },
    [id, edition]
  );

  useEffect(() => {
    if (!total) return;
    let alive = true;
    setField(String(page));
    setBusy(true);
    setFailed(false);
    (async () => {
      try {
        const bitmap = await createImageBitmap(await load(page));
        const c = canvas.current;
        if (!alive || !c) return;
        c.width = bitmap.width;
        c.height = bitmap.height;
        c.style.setProperty("--ratio", String(bitmap.width / bitmap.height));
        c.getContext("2d")?.drawImage(bitmap, 0, 0);
        bitmap.close();
        sheet.current?.scrollTo({ top: 0, left: 0 });
        setBusy(false);
        if (page < total) load(page + 1).catch(() => undefined);
      } catch {
        if (alive) {
          setBusy(false);
          setFailed(true);
        }
      }
    })();
    // remember the place once the coach stays on the page
    const save = window.setTimeout(() => {
      FT_API.patch(`/me/books/${id}/progress`, { lastPageRead: page, lang: edition }).catch(() => undefined);
    }, 1000);
    return () => {
      alive = false;
      window.clearTimeout(save);
    };
  }, [page, total, id, edition, load, attempt]);

  const go = useCallback(
    (n: number) => setPage((p) => (total && Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 1), total) : p)),
    [total]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") go(page + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(page - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, page]);

  // a sideways swipe turns the page, unless the page is enlarged and the finger is moving around it
  const onTouchStart = (e: TouchEvent) => {
    const el = sheet.current;
    const enlarged = !el || el.scrollWidth > el.clientWidth + 1 || (window.visualViewport?.scale ?? 1) > 1.01;
    touch.current = e.touches.length === 1 && !enlarged ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) go(page + (dx < 0 ? 1 : -1));
  };

  const jump = () => {
    const n = parseInt(field, 10);
    if (Number.isFinite(n)) go(n);
    setField(String(Number.isFinite(n) && total ? Math.min(Math.max(n, 1), total) : page));
  };

  // also keeps the labels below out of the server's HTML, which is always in Uzbek
  if (!book && !failed) {
    return (
      <div className={s.reader}>
        <div className={s.sheet}>
          <div className={s.state}>
            <Spin size="large" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.reader} onContextMenu={(e) => e.preventDefault()}>
      <div className={s.top}>
        <Link to={`/books/${id}`} className={s.back} aria-label={t("Kitobga qaytish", "К книге", "Back to the book")}>
          <ArrowLeftOutlined />
        </Link>
        <h1 className={s.title}>{book ? (lang === "ru" ? book.titleRu : book.titleUz) : ""}</h1>
        <div className={s.zoom}>
          <button
            type="button"
            className={s.fit}
            onClick={() => {
              setWide(!wide);
              setZoom(0);
            }}
            aria-label={
              wide
                ? t("Butun betni ko‘rsatish", "Показать страницу целиком", "Show the whole page")
                : t("Eniga moslash", "По ширине", "Fit to width")
            }
            title={
              wide
                ? t("Butun betni ko‘rsatish", "Показать страницу целиком", "Show the whole page")
                : t("Eniga moslash", "По ширине", "Fit to width")
            }
          >
            {wide ? <ColumnHeightOutlined /> : <ColumnWidthOutlined />}
          </button>
          <button
            type="button"
            disabled={zoom === 0}
            onClick={() => setZoom(zoom - 1)}
            aria-label={t("Kichraytirish", "Уменьшить", "Zoom out")}
          >
            <ZoomOutOutlined />
          </button>
          <button
            type="button"
            disabled={zoom === ZOOMS.length - 1}
            onClick={() => setZoom(zoom + 1)}
            aria-label={t("Kattalashtirish", "Увеличить", "Zoom in")}
          >
            <ZoomInOutlined />
          </button>
        </div>
      </div>

      <div
        className={`${s.sheet} ${wide ? s.wide : ""}`}
        ref={sheet}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (touch.current = null)}
      >
        {failed ? (
          <div className={s.state} role="alert">
            <p>{t("Sahifa ochilmadi", "Страница не открылась", "The page did not open")}</p>
            <button type="button" className={s.retry} onClick={() => setAttempt((a) => a + 1)}>
              {t("Qayta urinish", "Повторить", "Try again")}
            </button>
          </div>
        ) : (
          busy && (
            <div className={s.state}>
              <Spin size="large" />
            </div>
          )
        )}
        <canvas
          ref={canvas}
          className={s.page}
          hidden={failed || !book}
          style={{ width: `calc(var(--fit) * ${ZOOMS[zoom]})`, opacity: busy ? 0.35 : 1 }}
          role="img"
          aria-label={t(`${page}-sahifa`, `Страница ${page}`, `Page ${page}`)}
        />
      </div>

      <div className={s.bar}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => go(page - 1)}
          aria-label={t("Oldingi sahifa", "Предыдущая страница", "Previous page")}
        >
          <LeftOutlined />
        </button>
        <label className={s.count}>
          <input
            value={field}
            inputMode="numeric"
            disabled={!total}
            onChange={(e) => setField(e.target.value.replace(/\D/g, ""))}
            onFocus={(e) => e.target.select()}
            onBlur={jump}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            aria-label={t("Sahifa raqami", "Номер страницы", "Page number")}
          />
          <span>/ {total || "…"}</span>
        </label>
        <button
          type="button"
          disabled={!total || page >= total}
          onClick={() => go(page + 1)}
          aria-label={t("Keyingi sahifa", "Следующая страница", "Next page")}
        >
          <RightOutlined />
        </button>
      </div>
    </div>
  );
};

export default BookReaderPage;
