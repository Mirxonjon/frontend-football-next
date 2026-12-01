"use client";

// PF "+ Mashg'ulotga qo'shish": pick one of my sessions and a phase, append
// this drill there. Self-contained — used by the drill library modal and the
// drill detail page.

import { useEffect, useState } from "react";
import { message } from "antd";
import { Link } from "@/lib/router-compat";
import FT_API from "@/api/api";
import s from "./AddToSession.module.scss";

type SessRow = {
  id: number;
  title: string;
  scheduledDate?: string | null;
  team?: { id: number; name: string } | null;
};

type Phase = "WARMUP" | "MAIN" | "COOLDOWN";
const PHASE_ORDER: Phase[] = ["WARMUP", "MAIN", "COOLDOWN"];

const unwrap = (raw: any) => raw?.data ?? raw;

const MONS_UZ = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const MONS_RU = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

export default function AddToSession({ drillId, lang }: { drillId: number; lang: string }) {
  const ru = lang === "ru";
  const t = (uz: string, ruS: string) => (ru ? ruS : uz);
  const [messageApi, contextHolder] = message.useMessage();

  const [sessions, setSessions] = useState<SessRow[] | null>(null);
  const [sessSel, setSessSel] = useState<number | 0>(0);
  const [phaseSel, setPhaseSel] = useState<Phase>("MAIN");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let alive = true;
    FT_API.get("/me/sessions")
      .then((res) => {
        if (!alive) return;
        const list = (unwrap(res.data) ?? []) as SessRow[];
        setSessions(list);
        if (list.length) setSessSel(list[list.length - 1].id);
      })
      .catch(() => alive && setSessions([]));
    return () => {
      alive = false;
    };
  }, []);

  const label = (sess: SessRow) => {
    const parts: string[] = [];
    if (sess.scheduledDate) {
      const d = new Date(String(sess.scheduledDate).slice(0, 10) + "T00:00:00");
      parts.push(`${d.getDate()} ${(ru ? MONS_RU : MONS_UZ)[d.getMonth()]}`);
    }
    if (sess.team) parts.push(sess.team.name);
    parts.push(sess.title);
    return parts.join(" · ");
  };

  const add = async () => {
    if (!sessSel) return;
    setAdding(true);
    try {
      const res = await FT_API.get(`/me/sessions/${sessSel}`);
      const sess = unwrap(res.data) as {
        items: {
          phase: Phase;
          drillId?: number | null;
          titleUz?: string | null;
          titleRu?: string | null;
          durationMin?: number | null;
          notesUz?: string | null;
          notesRu?: string | null;
        }[];
      };
      const items = (sess.items ?? []).map((it) => ({
        phase: it.phase,
        drillId: it.drillId ?? null,
        titleUz: it.drillId ? null : it.titleUz ?? null,
        titleRu: it.drillId ? null : it.titleRu ?? null,
        durationMin: it.durationMin ?? null,
        notesUz: it.notesUz ?? null,
        notesRu: it.notesRu ?? null,
      }));
      items.push({
        phase: phaseSel,
        drillId,
        titleUz: null,
        titleRu: null,
        durationMin: null,
        notesUz: null,
        notesRu: null,
      });
      const ordered = PHASE_ORDER.flatMap((p) => items.filter((it) => it.phase === p)).map(
        (it, idx) => ({ ...it, sequenceOrder: idx })
      );
      await FT_API.patch(`/me/sessions/${sessSel}`, { items: ordered });
      const target = (sessions ?? []).find((x) => x.id === sessSel);
      messageApi.success(`${t("Qo'shildi", "Добавлено")}: ${target ? target.title : ""}`);
    } catch (e: any) {
      messageApi.error(
        e?.response?.status === 401
          ? t("Tizimga kiring", "Войдите в систему")
          : t("Qo'shib bo'lmadi", "Не удалось добавить")
      );
    } finally {
      setAdding(false);
    }
  };

  if (sessions === null) return null; // still loading — keep quiet

  return (
    <div className={s.box}>
      {contextHolder}
      {sessions.length ? (
        <>
          <div className={s.row}>
            <select value={sessSel} onChange={(e) => setSessSel(Number(e.target.value))}>
              {sessions.map((sess) => (
                <option key={sess.id} value={sess.id}>
                  {label(sess)}
                </option>
              ))}
            </select>
            <select
              className={s.phase}
              value={phaseSel}
              onChange={(e) => setPhaseSel(e.target.value as Phase)}
            >
              <option value="WARMUP">{t("Badan qizdirish", "Разминка")}</option>
              <option value="MAIN">{t("Asosiy qism", "Основная часть")}</option>
              <option value="COOLDOWN">{t("Yakuniy qism", "Заключительная")}</option>
            </select>
          </div>
          <button type="button" className={s.btn} disabled={adding || !sessSel} onClick={add}>
            {adding
              ? t("Qo'shilmoqda…", "Добавление…")
              : `+ ${t("Mashg'ulotga qo'shish", "Добавить в тренировку")}`}
          </button>
        </>
      ) : (
        <Link to="/sessions" className={s.createLink}>
          {t("Avval mashg'ulot yarating", "Сначала создайте тренировку")} →
        </Link>
      )}
    </div>
  );
}
