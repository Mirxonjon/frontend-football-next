// Zero-dependency print / "Save as PDF" export. Builds a clean standalone HTML
// document in a new window and triggers the browser print dialog, where the user
// can pick a physical printer or "Save as PDF". No backend call, no PDF library.

import type { TrainingSession, SessionPhase } from "@/store/sessions/sessionsSlice";
import type { SeasonPlan, SeasonBlockKind } from "@/store/seasonPlans/seasonPlansSlice";
import type { Player, PlayerGoal } from "@/store/teams/teamsSlice";
import {
  MARK_AREAS,
  POSITIONS,
  TEST,
  areaAvg,
  bandOf,
  fmtTest,
  lastMarked,
  playerAge,
  testsFor,
  type PlayerEval,
} from "@/content/devtests";

type Lang = "uz" | "ru" | string;
const isRu = (lang: Lang) => lang === "ru";
const pick = (lang: Lang, uz?: string | null, ru?: string | null) =>
  (isRu(lang) ? ru : uz) || uz || ru || "";

const esc = (s: unknown) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fmtDate = (iso: string | null | undefined, lang: Lang) => {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T00:00:00");
  return d.toLocaleDateString(isRu(lang) ? "ru-RU" : "uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const PHASES: { key: SessionPhase; uz: string; ru: string }[] = [
  { key: "WARMUP", uz: "Badan qizdirish", ru: "Разминка" },
  { key: "MAIN", uz: "Asosiy qism", ru: "Основная часть" },
  { key: "COOLDOWN", uz: "Yakuniy qism", ru: "Заключительная часть" },
];

const STATUS_LABEL: Record<string, { uz: string; ru: string }> = {
  DRAFT: { uz: "Qoralama", ru: "Черновик" },
  PLANNED: { uz: "Rejalashtirilgan", ru: "Запланировано" },
  DONE: { uz: "O'tkazilgan", ru: "Проведено" },
};

const KIND_LABEL: Record<SeasonBlockKind, { uz: string; ru: string; color: string }> = {
  PREP: { uz: "Tayyorgarlik", ru: "Подготовительный", color: "#2f6fd0" },
  COMP: { uz: "Musobaqa", ru: "Соревновательный", color: "#1f6b4a" },
  TRANS: { uz: "O'tish", ru: "Переходный", color: "#c47d1a" },
};

const PAGE_CSS = `
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; margin: 0; padding: 32px 36px; }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #1f6b4a; }
  h1 { font-size: 26px; margin: 4px 0 2px; }
  .meta { color: #64748b; font-size: 13px; margin-bottom: 4px; }
  .badges { margin: 10px 0 20px; }
  .badge { display: inline-block; font-size: 12px; font-weight: 600; padding: 3px 11px; border-radius: 999px; margin-right: 8px; }
  .phase { margin-bottom: 18px; break-inside: avoid; }
  .phaseTitle { font-size: 15px; font-weight: 700; color: #1f6b4a; border-bottom: 2px solid #eef0ef; padding-bottom: 5px; margin-bottom: 8px; }
  table { width: 100%; border-collapse: collapse; }
  td, th { text-align: left; padding: 6px 8px; font-size: 13px; vertical-align: top; }
  tbody tr { border-bottom: 1px solid #f1f5f4; }
  .num { width: 28px; color: #94a3b8; font-weight: 700; }
  .dur { width: 64px; text-align: right; color: #64748b; white-space: nowrap; }
  .foot { margin-top: 28px; padding-top: 12px; border-top: 1px dashed #e2e8f0; color: #94a3b8; font-size: 11px; display: flex; justify-content: space-between; }
  .timeline { display: flex; height: 26px; border-radius: 6px; overflow: hidden; margin: 6px 0 18px; border: 1px solid #eef0ef; }
  .tlBlock { color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  @media print { body { padding: 0; } @page { margin: 16mm; } }
`;

function openPrint(title: string, bodyHtml: string) {
  const w = window.open("", "_blank", "width=820,height=1000");
  if (!w) {
    // Popup blocked — fall back to printing the current document is not ideal,
    // so just inform via alert (caller handles nothing special).
    alert("Chop etish oynasi bloklandi. Brauzer popup'ga ruxsat bering.");
    return;
  }
  w.document.open();
  w.document.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(
      title
    )}</title><style>${PAGE_CSS}</style></head><body>${bodyHtml}` +
      `<script>window.onload=function(){setTimeout(function(){window.focus();window.print();},150);};<\/script>` +
      `</body></html>`
  );
  w.document.close();
}

export function printSession(session: TrainingSession, lang: Lang) {
  const total = (session.items || []).reduce(
    (sum, it) => sum + (it.durationMin || 0),
    0
  );
  const status = session.status ?? "DRAFT";
  const sl = STATUS_LABEL[status];

  const phaseHtml = PHASES.map((p) => {
    const items = (session.items || []).filter((it) => it.phase === p.key);
    if (!items.length) return "";
    const rows = items
      .map((it, i) => {
        const name = it.drill
          ? pick(lang, it.drill.titleUz, it.drill.titleRu)
          : pick(lang, it.titleUz, it.titleRu) || (isRu(lang) ? "Шаг" : "Qadam");
        const dur = it.durationMin
          ? `${it.durationMin} ${isRu(lang) ? "мин" : "daq"}`
          : "—";
        return `<tr><td class="num">${i + 1}</td><td>${esc(
          name
        )}</td><td class="dur">${esc(dur)}</td></tr>`;
      })
      .join("");
    return `<div class="phase"><div class="phaseTitle">${esc(
      pick(lang, p.uz, p.ru)
    )}</div><table><tbody>${rows}</tbody></table></div>`;
  }).join("");

  const dateLine = session.scheduledDate
    ? `${isRu(lang) ? "Дата" : "Sana"}: ${esc(fmtDate(session.scheduledDate, lang))}${
        session.scheduledTime ? ` · ${esc(session.scheduledTime)}` : ""
      }${session.team ? ` · ${esc(session.team.name)}` : ""}`
    : session.team
    ? esc(session.team.name)
    : "";

  // Konspekt block (optional PF lesson-plan fields)
  const kv = (label: string, v?: string | null) =>
    v ? `<tr><td style="width:160px;color:#64748b">${esc(label)}</td><td style="white-space:pre-line">${esc(v)}</td></tr>` : "";
  const konspekt =
    session.tasks || session.place || session.equipment || session.notes
      ? `<div class="phase"><div class="phaseTitle">${isRu(lang) ? "Конспект" : "Konspekt"}</div><table><tbody>${
          kv(isRu(lang) ? "Задачи" : "Vazifalar", session.tasks) +
          kv(isRu(lang) ? "Место" : "Joy", session.place) +
          kv(isRu(lang) ? "Инвентарь" : "Inventar", session.equipment) +
          kv(isRu(lang) ? "Заметка" : "Izoh", session.notes)
        }</tbody></table></div>`
      : "";

  const body = `
    <div class="brand">Coach Hub</div>
    <h1>${esc(session.title)}</h1>
    <div class="meta">${dateLine}</div>
    <div class="badges">
      <span class="badge" style="background:#eaf3ee;color:#1f6b4a">${esc(
        pick(lang, sl.uz, sl.ru)
      )}</span>
      <span class="badge" style="background:#f1f5f9;color:#475569">${total} ${
    isRu(lang) ? "мин всего" : "daqiqa jami"
  }</span>
      <span class="badge" style="background:#f1f5f9;color:#475569">${
        (session.items || []).length
      } ${isRu(lang) ? "упр." : "ta mashq"}</span>
    </div>
    ${phaseHtml || `<div class="meta">${isRu(lang) ? "Нет упражнений" : "Mashqlar yo'q"}</div>`}
    ${konspekt}
    <div class="foot"><span>Coach Hub — coachingzona.uz</span><span>${esc(
      fmtDate(new Date().toISOString(), lang)
    )}</span></div>
  `;
  openPrint(session.title, body);
}

/** Parent report: profile, latest 1–5 marks by area, test progress and goals. */
export function printPlayerReport(
  player: Player,
  teamName: string,
  evals: PlayerEval[],
  lang: Lang,
) {
  const ru = isRu(lang);
  const loc = (p: { uz: string; ru: string }) => (ru ? p.ru : p.uz);
  const age = playerAge(player.birthDate, teamName);
  const band = bandOf(age);
  const pos = POSITIONS.find((x) => x.key === player.position);
  const marked = lastMarked(evals);

  const marksHtml = marked
    ? MARK_AREAS.map((a) => {
        const v = areaAvg(marked, a.id);
        if (v == null) return "";
        const r = Math.round(v);
        return `<tr><td>${esc(loc(a.name))}</td><td style="color:#f1c40f;letter-spacing:2px">${"★".repeat(r)}${"☆".repeat(5 - r)}</td><td class="dur">${v.toFixed(1)} / 5</td></tr>`;
      }).join("")
    : "";

  const testRows = testsFor(age)
    .map((def) => {
      const series = evals
        .filter((e) => e.tests && typeof e.tests[def.id] === "number")
        .map((e) => ({ d: String(e.date).slice(0, 10), v: e.tests![def.id] }));
      if (!series.length) return "";
      const hist = series
        .map((p) => `${esc(p.d.slice(5))}: <b>${esc(fmtTest(p.v, def.step))}</b>`)
        .join(" → ");
      return `<tr><td>${esc(loc(def.name))} <span style="color:#94a3b8">(${esc(
        loc(def.unit)
      )})</span></td><td>${hist}</td></tr>`;
    })
    .join("");

  const goals = ((player.goals as PlayerGoal[]) ?? [])
    .map(
      (g) =>
        `<li style="${g.done ? "color:#94a3b8;text-decoration:line-through" : ""}">${esc(g.text)}${
          g.done ? " ✓" : ""
        }</li>`
    )
    .join("");

  const body = `
    <div class="brand">Coach Hub</div>
    <h1>${esc(player.name)}</h1>
    <div class="meta">${esc(teamName)}${player.number != null ? ` · №${player.number}` : ""}${
    pos ? ` · ${esc(ru ? pos.ru : pos.uz)}` : ""
  }${age != null ? ` · ${age} ${ru ? "лет" : "yosh"}` : ""}</div>
    <div class="badges">
      <span class="badge" style="background:#eaf3ee;color:#1f6b4a">${esc(loc(band.name))}</span>
      ${marked ? `<span class="badge" style="background:#f1f5f9;color:#475569">${ru ? "Оценка от" : "Baholangan"}: ${esc(String(marked.date).slice(0, 10))}</span>` : ""}
    </div>
    ${marksHtml ? `<div class="phase"><div class="phaseTitle">${ru ? "Оценки (1–5)" : "Baholar (1–5)"}</div><table><tbody>${marksHtml}</tbody></table></div>` : ""}
    ${testRows ? `<div class="phase"><div class="phaseTitle">${ru ? "Тесты и прогресс" : "Testlar va o'sish"}</div><table><tbody>${testRows}</tbody></table></div>` : ""}
    ${goals ? `<div class="phase"><div class="phaseTitle">${ru ? "Личные цели" : "Shaxsiy maqsadlar"}</div><ul>${goals}</ul></div>` : ""}
    ${marked?.note ? `<div class="phase"><div class="phaseTitle">${ru ? "Комментарий тренера" : "Murabbiy izohi"}</div><p style="font-size:13px">${esc(marked.note)}</p></div>` : ""}
    <div class="foot"><span>Coach Hub — coachingzona.uz</span><span>${esc(
      fmtDate(new Date().toISOString(), lang)
    )}</span></div>
  `;
  openPrint(player.name, body);
}

export function printSeasonPlan(plan: SeasonPlan, lang: Lang) {
  const blocks = [...(plan.blocks || [])].sort(
    (a, b) => a.sequenceOrder - b.sequenceOrder
  );
  const totalWeeks = blocks.reduce((s, b) => s + (b.weeks || 0), 0) || 1;

  const timeline = blocks
    .map((b) => {
      const k = KIND_LABEL[b.kind];
      const pct = ((b.weeks || 0) / totalWeeks) * 100;
      return `<div class="tlBlock" style="width:${pct}%;background:${k.color}">${b.weeks}</div>`;
    })
    .join("");

  const rows = blocks
    .map((b, i) => {
      const k = KIND_LABEL[b.kind];
      const title =
        pick(lang, b.titleUz, b.titleRu) || pick(lang, k.uz, k.ru);
      const focus = pick(lang, b.focusUz, b.focusRu);
      return `<tr>
        <td class="num">${i + 1}</td>
        <td><span class="badge" style="background:${k.color}1a;color:${k.color}">${esc(
        pick(lang, k.uz, k.ru)
      )}</span></td>
        <td>${esc(title)}${focus ? `<br><span style="color:#94a3b8;font-size:12px">${esc(focus)}</span>` : ""}</td>
        <td class="dur">${b.weeks} ${isRu(lang) ? "нед." : "hafta"}</td>
      </tr>`;
    })
    .join("");

  const dateLine = plan.startDate
    ? `${isRu(lang) ? "Начало" : "Boshlanishi"}: ${esc(fmtDate(plan.startDate, lang))}`
    : "";

  const body = `
    <div class="brand">Coach Hub</div>
    <h1>${esc(plan.title)}</h1>
    <div class="meta">${dateLine}</div>
    <div class="badges">
      <span class="badge" style="background:#eaf3ee;color:#1f6b4a">${totalWeeks} ${
    isRu(lang) ? "недель" : "hafta"
  }</span>
      <span class="badge" style="background:#f1f5f9;color:#475569">${
        blocks.length
      } ${isRu(lang) ? "блоков" : "blok"}</span>
    </div>
    <div class="timeline">${timeline}</div>
    <table><tbody>${rows}</tbody></table>
    <div class="foot"><span>Coach Hub — coachingzona.uz</span><span>${esc(
      fmtDate(new Date().toISOString(), lang)
    )}</span></div>
  `;
  openPrint(plan.title, body);
}
