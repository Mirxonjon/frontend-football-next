"use client";

// Shared tactic-board equipment catalog, formations and SVG glyphs.
// Glyph artwork is ported 1:1 from the Pro Football source (pf-source
// src/components/BookPitch.tsx) so the board matches the PF look exactly.
// Geometry is in pitch units (200x110 viewBox); each glyph is drawn around
// its anchor and scaled by `s`.

export type EquipType =
  | "cone"
  | "disc"
  | "mannequin"
  | "pole"
  | "bar"
  | "arc"
  | "ladder"
  | "ring"
  | "card"
  | "hurdle"
  | "flag"
  | "minigoal"
  | "sball"
  | "mark";

export type EquipDef = { key: string; type: EquipType; color: string; label: string };

// PF TEAM palette (BookPitch TEAM map)
export const PLAYER_COLORS: { key: string; color: string; ring?: string; label: string; labelRu: string }[] = [
  { key: "r", color: "#D9342B", label: "Qizil", labelRu: "Красный" },
  { key: "b", color: "#2F63C4", label: "Ko'k", labelRu: "Синий" },
  { key: "y", color: "#F4C51C", ring: "#1C2A22", label: "Sariq", labelRu: "Жёлтый" },
  { key: "w", color: "#FFFFFF", ring: "#1C2A22", label: "Oq", labelRu: "Белый" },
  { key: "o", color: "#F08A24", label: "To'q sariq", labelRu: "Оранжевый" },
  { key: "g", color: "#9AA4A0", label: "Kulrang", labelRu: "Серый" },
  { key: "gk", color: "#7E4FB3", label: "Darvozabon", labelRu: "Вратарь" },
  { key: "coach", color: "#1C2A22", ring: "#111827", label: "Murabbiy", labelRu: "Тренер" },
];

export const LINE_COLORS = ["#ffffff", "#0E1C15", "#FF4A3D", "#3D7FE6", "#F6D83A"];

// PF CONE palette: o/y/r/b/w
export const EQUIP_CATALOG: EquipDef[] = [
  { key: "sball", type: "sball", color: "#ffffff", label: "To'p" },
  { key: "cone-o", type: "cone", color: "#F28A30", label: "Konus (to'q sariq)" },
  { key: "cone-y", type: "cone", color: "#F6D83A", label: "Konus (sariq)" },
  { key: "cone-r", type: "cone", color: "#E3463B", label: "Konus (qizil)" },
  { key: "cone-b", type: "cone", color: "#3D7FE6", label: "Konus (ko'k)" },
  { key: "disc-y", type: "disc", color: "#F6D83A", label: "Disk (sariq)" },
  { key: "disc-r", type: "disc", color: "#E3463B", label: "Disk (qizil)" },
  { key: "disc-b", type: "disc", color: "#3D7FE6", label: "Disk (ko'k)" },
  { key: "mannequin", type: "mannequin", color: "#F2C53D", label: "Mankén" },
  { key: "pole", type: "pole", color: "#E3463B", label: "Tayoq" },
  { key: "bar", type: "bar", color: "#F6D83A", label: "Chiziq" },
  { key: "arc", type: "arc", color: "#F6D83A", label: "Yoy" },
  { key: "ladder", type: "ladder", color: "#F6D83A", label: "Narvon" },
  { key: "ring-y", type: "ring", color: "#F6D83A", label: "Halqa (sariq)" },
  { key: "ring-b", type: "ring", color: "#3D7FE6", label: "Halqa (ko'k)" },
  { key: "card-y", type: "card", color: "#F6D83A", label: "Nishona (sariq)" },
  { key: "card-r", type: "card", color: "#E3463B", label: "Nishona (qizil)" },
  { key: "card-b", type: "card", color: "#3D7FE6", label: "Nishona (ko'k)" },
  { key: "hurdle-r", type: "hurdle", color: "#E3463B", label: "To'siq (qizil)" },
  { key: "hurdle-g", type: "hurdle", color: "#F6D83A", label: "To'siq (sariq)" },
  { key: "flag", type: "flag", color: "#E3463B", label: "Bayroq" },
  { key: "minigoal", type: "minigoal", color: "#ffffff", label: "Mini darvoza" },
];

export const QUICK_EQUIP = ["cone-o", "disc-y", "minigoal", "mannequin", "pole", "ladder"];

export const FORMATIONS: { key: string; players: [number, number][] }[] = [
  { key: "4-3-3", players: [[0.05, 0.5], [0.2, 0.17], [0.2, 0.39], [0.2, 0.61], [0.2, 0.83], [0.34, 0.28], [0.34, 0.5], [0.34, 0.72], [0.46, 0.2], [0.46, 0.5], [0.46, 0.8]] },
  { key: "4-4-2", players: [[0.05, 0.5], [0.2, 0.17], [0.2, 0.39], [0.2, 0.61], [0.2, 0.83], [0.33, 0.17], [0.33, 0.39], [0.33, 0.61], [0.33, 0.83], [0.46, 0.38], [0.46, 0.62]] },
  { key: "4-2-3-1", players: [[0.05, 0.5], [0.18, 0.17], [0.18, 0.39], [0.18, 0.61], [0.18, 0.83], [0.29, 0.38], [0.29, 0.62], [0.4, 0.22], [0.4, 0.5], [0.4, 0.78], [0.48, 0.5]] },
  { key: "3-5-2", players: [[0.05, 0.5], [0.19, 0.28], [0.19, 0.5], [0.19, 0.72], [0.32, 0.12], [0.32, 0.35], [0.32, 0.5], [0.32, 0.65], [0.32, 0.88], [0.46, 0.38], [0.46, 0.62]] },
  { key: "3-4-3", players: [[0.05, 0.5], [0.19, 0.28], [0.19, 0.5], [0.19, 0.72], [0.32, 0.17], [0.32, 0.39], [0.32, 0.61], [0.32, 0.83], [0.46, 0.22], [0.46, 0.5], [0.46, 0.78]] },
  { key: "5-3-2", players: [[0.05, 0.5], [0.18, 0.12], [0.18, 0.31], [0.18, 0.5], [0.18, 0.69], [0.18, 0.88], [0.33, 0.3], [0.33, 0.5], [0.33, 0.7], [0.46, 0.38], [0.46, 0.62]] },
];

function shade(hex: string, pct: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const mix = pct > 0 ? 255 : 0;
  const p = Math.abs(pct);
  r = Math.round(r + (mix - r) * p);
  g = Math.round(g + (mix - g) * p);
  b = Math.round(b + (mix - b) * p);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const isLight = (hex: string) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 215;
};

/** PF football: white ball with a black centre panel, five edge panels, seams,
 *  a shade ring and a highlight (BookPitch soccerBall, verbatim geometry). */
export function SoccerBall({ x, y, r = 2.6, shadow = true }: { x: number; y: number; r?: number; shadow?: boolean }) {
  const P = (a: number, d: number): string => {
    const t = (a * Math.PI) / 180;
    return (x + Math.cos(t) * d).toFixed(2) + " " + (y + Math.sin(t) * d).toFixed(2);
  };
  const centre = Array.from({ length: 5 }, (_, i) => P(-90 + i * 72, r * 0.33));
  const patches = Array.from({ length: 5 }, (_, i) => {
    const a = -54 + i * 72;
    return `M${P(a - 11, r * 0.74)}L${P(a - 19, r)}A${r} ${r} 0 0 1 ${P(a + 19, r)}L${P(a + 11, r * 0.74)}Z`;
  });
  const seams = Array.from({ length: 5 }, (_, i) => `M${P(-90 + i * 72, r * 0.33)}L${P(-90 + i * 72, r * 0.7)}`);
  return (
    <g>
      {shadow && <ellipse cx={x + r * 0.25} cy={y + r * 0.95} rx={r * 0.95} ry={r * 0.32} fill="rgba(0,0,0,.28)" />}
      <circle cx={x} cy={y} r={r} fill="#FCFCFC" />
      <path d={seams.join("")} stroke="#9AA3A0" strokeWidth={r * 0.07} />
      <path d={"M" + centre.join("L") + "Z"} fill="#1B1F1D" />
      <path d={patches.join("")} fill="#1B1F1D" />
      <path d={`M${P(200, r * 0.97)}A${r * 0.97} ${r * 0.97} 0 0 0 ${P(20, r * 0.97)}`} fill="none" stroke="rgba(0,0,0,.10)" strokeWidth={r * 0.26} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#3A423E" strokeWidth={r * 0.07} />
      <ellipse cx={x - r * 0.38} cy={y - r * 0.42} rx={r * 0.26} ry={r * 0.16} fill="rgba(255,255,255,.85)" transform={`rotate(-35 ${(x - r * 0.38).toFixed(2)} ${(y - r * 0.42).toFixed(2)})`} />
    </g>
  );
}

/** Equipment glyph in the PF book style, drawn around (x, y) and scaled by s. */
export function EquipGlyph({ type, color = "#F28A30", x, y, s = 1 }: { type: EquipType; color?: string; x: number; y: number; s?: number }) {
  const body = (() => {
    switch (type) {
      case "cone": {
        // PF cone: shadow, base plate, body, white band, dark side
        const stripe = isLight(color) ? "#E3463B" : "#fff";
        return (
          <g>
            <ellipse cx={0.4} cy={2.3} rx={3.3} ry={1} fill="rgba(0,0,0,.25)" />
            <path d="M-3.1 2.4H3.1L2.6 1.5H-2.6Z" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth={0.3} />
            <path d="M-2.3 1.6L-0.45 -3.4H0.45L2.3 1.6Z" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth={0.3} />
            <path d="M-1.45 -0.7L-0.95 -2H0.95L1.45 -0.7Z" fill={stripe} opacity={0.92} />
            <path d="M0.2 -3.3L2.1 1.5H1Z" fill="rgba(0,0,0,.14)" />
          </g>
        );
      }
      case "disc":
        return (
          <g>
            <ellipse cx={0} cy={0.6} rx={2.6} ry={1.3} fill={color} stroke="rgba(0,0,0,.35)" strokeWidth={0.35} />
            <ellipse cx={0} cy={0.1} rx={1} ry={0.45} fill="rgba(0,0,0,.25)" />
          </g>
        );
      case "mannequin":
        // PF dummy: head, body plate, legs with a foot bar
        return (
          <g stroke="rgba(0,0,0,.4)" strokeWidth={0.35}>
            <circle cy={-6.2} r={1.5} fill={color} />
            <path d="M-2.4 -4.4H2.4L2 1.2H-2Z" fill={color} />
            <path d="M-1.6 1.2V4.6M1.6 1.2V4.6M-2.6 4.8H2.6" stroke="#5A4A12" strokeWidth={0.6} />
          </g>
        );
      case "pole":
        return (
          <g>
            <ellipse cx={0.3} cy={2.3} rx={2.1} ry={0.7} fill="rgba(0,0,0,.25)" />
            <ellipse cx={0} cy={2} rx={1.8} ry={0.75} fill={shade(color, -0.22)} />
            <line x1={0} y1={2} x2={0} y2={-6.5} stroke={color} strokeWidth={1.1} strokeLinecap="round" />
            <line x1={-0.25} y1={1.5} x2={-0.25} y2={-6} stroke="rgba(255,255,255,.55)" strokeWidth={0.3} />
          </g>
        );
      case "bar":
        // low line marker — PF hurdle shape, slightly longer and thinner
        return <path d="M-5 0H5" stroke={color} strokeWidth={1.2} strokeLinecap="round" />;
      case "hurdle":
        // PF hurdle: one thick rounded bar
        return <path d="M-4 0H4" stroke={color} strokeWidth={1.8} strokeLinecap="round" />;
      case "arc":
        return <path d="M-3.4 1.6A3.4 3.6 0 0 1 3.4 1.6" fill="none" stroke={color} strokeWidth={1} strokeLinecap="round" />;
      case "ladder": {
        // PF ladder: two rails with rungs every 4 units (16 units wide)
        const x1 = -8, x2 = 8, n = 4;
        const rungs = Array.from({ length: n + 1 }, (_, j) => {
          const rx = x1 + ((x2 - x1) * j) / n;
          return <line key={j} x1={rx} y1={-3} x2={rx} y2={3} />;
        });
        return (
          <g stroke={color} strokeWidth={0.8}>
            {rungs}
            <line x1={x1} y1={-3} x2={x2} y2={-3} />
            <line x1={x1} y1={3} x2={x2} y2={3} />
          </g>
        );
      }
      case "ring":
        // PF hoop
        return <ellipse cx={0} cy={0} rx={3.8} ry={2.6} fill="none" stroke={color} strokeWidth={0.9} />;
      case "card":
        // PF bib: tilted vest rectangle
        return <rect x={-2} y={-2.6} width={4} height={5.2} rx={0.8} fill={color} stroke="rgba(0,0,0,.35)" strokeWidth={0.35} transform="rotate(-12)" />;
      case "flag":
        return (
          <g>
            <ellipse cx={0.3} cy={3.2} rx={1.8} ry={0.6} fill="rgba(0,0,0,.25)" />
            <line x1={0} y1={3} x2={0} y2={-6.5} stroke="#F2F2F2" strokeWidth={0.7} strokeLinecap="round" />
            <path d="M0 -6.5q2.5 -0.8 5 0.6q-2.4 1 -5 2.4z" fill={color} stroke="rgba(0,0,0,.25)" strokeWidth={0.2} />
          </g>
        );
      case "sball":
        return <SoccerBall x={0} y={0} r={2.6} />;
      case "minigoal": {
        // PF mini goal facing up: net + shadow + red crossbar
        return (
          <g>
            <rect x={-3.9} y={-0.9} width={9} height={3} fill="rgba(0,0,0,.22)" />
            <rect x={-4.5} y={-1.5} width={9} height={3} fill="url(#pfnet)" stroke="#fff" strokeOpacity={0.85} strokeWidth={0.45} />
            <path d="M-4.5 -1.5H4.5" stroke="#E3463B" strokeWidth={1.1} strokeLinecap="round" />
          </g>
        );
      }
      default:
        return <circle cx={0} cy={0} r={1.2} fill="none" stroke={color} strokeWidth={0.6} />;
    }
  })();

  return (
    <g transform={`translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ""}`}>
      {type === "minigoal" && (
        <defs>
          <pattern id="pfnet" width="1.6" height="1.6" patternUnits="userSpaceOnUse">
            <rect width="1.6" height="1.6" fill="rgba(255,255,255,.25)" />
            <path d="M0 0L1.6 1.6M1.6 0L0 1.6" stroke="rgba(255,255,255,.55)" strokeWidth={0.25} />
          </pattern>
        </defs>
      )}
      {body}
    </g>
  );
}

// Per-type icon viewBox size, like PF's palette (Board.tsx kit `box` values).
const ICON_BOX: Record<EquipType, number> = {
  cone: 9,
  disc: 7,
  mannequin: 16,
  pole: 14,
  bar: 12,
  arc: 9,
  ladder: 23,
  ring: 10,
  card: 9,
  hurdle: 10,
  flag: 14,
  minigoal: 11,
  sball: 7.5,
  mark: 6,
};

export function EquipIcon({ type, color }: { type: EquipType; color: string }) {
  const box = ICON_BOX[type] ?? 10;
  const r = box / 2;
  // glyphs whose artwork sits above the anchor get nudged down inside the icon
  const dy = type === "mannequin" ? 1 : type === "pole" || type === "flag" ? 1.8 : type === "cone" ? 0.5 : 0;
  return (
    <svg viewBox={`${-r} ${-r} ${box} ${box}`} width="34" height="34">
      <EquipGlyph type={type} color={color} x={0} y={dy} s={1} />
    </svg>
  );
}
