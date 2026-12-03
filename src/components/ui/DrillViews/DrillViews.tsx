"use client";

// PF DrillViews porti: murabbiy mashqni Animatsiya / Chizma / Ikkalasi
// ko'rinishida tanlaydi (tanlov localStorage da saqlanadi). Chizma — kitobdagi
// statik sxema (barcha harakatlar strelka), animatsiya — qadam-baqadam ijro.
// MetaChips — PF modalidagi [kategoriya][yosh][daqiqa][o'yinchilar] chiplari.

import { useEffect, useState } from "react";
import DrillAnimation from "../DrillAnimation/DrillAnimation";
import DrillDiagram from "../DrillDiagram/DrillDiagram";
import type { Drill, DrillAnimationData } from "@/store/drills/drillsSlice";
import { useT } from "@/hook/useT";
import s from "../PFScene/PFScene.module.scss";

type View = "anim" | "dia" | "both";
const VIEW_KEY = "drill-view";
const readView = (): View => {
  try {
    const v = localStorage.getItem(VIEW_KEY);
    return v === "anim" || v === "dia" || v === "both" ? v : "anim";
  } catch {
    return "anim";
  }
};

export default function DrillViews({
  animation,
  maxHeight,
}: {
  animation: DrillAnimationData;
  maxHeight?: number;
}) {
  const t = useT();
  // SSR-xavfsiz: birinchi renderda default, keyin saqlangan tanlov.
  const [view, setView] = useState<View>("anim");
  useEffect(() => {
    setView(readView());
  }, []);
  const pick = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode */
    }
  };
  const labels: Record<View, string> = {
    anim: t("Animatsiya", "Анимация"),
    dia: t("Chizma", "Схема"),
    both: t("Ikkalasi", "Оба"),
  };
  return (
    <div className={s.views}>
      <div className={s.seg} role="tablist">
        {(["anim", "dia", "both"] as const).map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => pick(v)}>
            {labels[v]}
          </button>
        ))}
      </div>
      <div className={`${s.grid} ${view === "both" ? s.gridBoth : ""}`}>
        {view !== "dia" && (
          <figure>
            {view === "both" && <figcaption>{labels.anim}</figcaption>}
            <DrillAnimation animation={animation} maxHeight={maxHeight} />
          </figure>
        )}
        {view !== "anim" && (
          <figure>
            {view === "both" && <figcaption>{labels.dia}</figcaption>}
            <DrillDiagram animation={animation} />
          </figure>
        )}
      </div>
    </div>
  );
}

const CAT_LABEL: Record<string, [string, string]> = {
  phys: ["Jismoniy", "Физика"],
  tech: ["Texnika", "Техника"],
  tact: ["Taktika", "Тактика"],
  gk: ["Darvozabon", "Вратарь"],
};

/** PF modal chiplari: [Jismoniy][U6][10 daq][O'yinchilar: 8–12] */
export function MetaChips({
  drill,
  className,
}: {
  drill: Pick<Drill, "category" | "ageLabel" | "durationMin" | "players">;
  className?: string;
}) {
  const t = useT();
  const cat = drill.category ? CAT_LABEL[drill.category] : null;
  const chips: { key: string; text: string; accent?: boolean }[] = [];
  if (cat) chips.push({ key: "cat", text: t(cat[0], cat[1]), accent: true });
  if (drill.ageLabel) chips.push({ key: "age", text: drill.ageLabel });
  if (drill.durationMin) chips.push({ key: "min", text: t(`${drill.durationMin} daq`, `${drill.durationMin} мин`) });
  if (drill.players) chips.push({ key: "pl", text: t(`O'yinchilar: ${drill.players}`, `Игроки: ${drill.players}`) });
  if (!chips.length) return null;
  return (
    <div className={`${s.chips} ${className ?? ""}`}>
      {chips.map((c) => (
        <span key={c.key} className={`${s.chip} ${c.accent ? s.chipCat : ""}`}>
          {c.text}
        </span>
      ))}
    </div>
  );
}
