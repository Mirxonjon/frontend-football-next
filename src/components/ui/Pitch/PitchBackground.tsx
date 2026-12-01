"use client";

// Shared realistic football pitch, drawn into a parent <svg> with viewBox
// `0 0 W H`. Each variant draws a proper layout filling the whole board
// (half / penalty / central / grid / blank) — no dimming overlays.

export type PitchVariant =
  | "full"
  | "half-l"
  | "half-r"
  | "penalty"
  | "central"
  | "grid"
  | "blank";

type Props = { w?: number; h?: number; stripes?: number; variant?: PitchVariant };

const LINE = "rgba(255,255,255,0.82)";
const LW = 0.5;

export default function PitchBackground({ w = 200, h = 110, stripes = 11, variant = "full" }: Props) {
  const cx = w / 2;
  const cy = h / 2;
  const stripeW = w / stripes;

  // Draw a penalty area whose goal-line is at xGoal, extending `depth` into the
  // pitch (sign = direction). Returns the markings group.
  const penaltyArea = (xGoal: number, dir: 1 | -1, scale = 1) => {
    const depth = w * 0.3 * scale;
    const boxH = Math.min(h - 6, h * 0.62 * scale);
    const sixDepth = w * 0.11 * scale;
    const sixH = Math.min(boxH - 4, h * 0.28 * scale);
    const spotDist = w * 0.2 * scale;
    const arcR = Math.min(w, h) * 0.13 * scale;
    const boxY = cy - boxH / 2;
    const sixY = cy - sixH / 2;
    const boxX = dir === 1 ? xGoal : xGoal - depth;
    const sixX = dir === 1 ? xGoal : xGoal - sixDepth;
    const spotX = xGoal + dir * spotDist;
    // arc endpoints where circle around spot crosses the box edge (at xGoal+dir*depth)
    const edgeX = xGoal + dir * depth;
    const dc = Math.abs(edgeX - spotX) / arcR;
    let arcPath: string | null = null;
    if (dc < 1) {
      const dy = arcR * Math.sqrt(1 - dc * dc);
      const sweep = dir === 1 ? 1 : 0;
      arcPath = `M ${edgeX},${cy - dy} A ${arcR} ${arcR} 0 0 ${sweep} ${edgeX},${cy + dy}`;
    }
    const goalX = dir === 1 ? xGoal - 2 : xGoal;
    return (
      <g key={`pa${xGoal}${dir}`}>
        <rect x={Math.min(boxX, boxX + depth)} y={boxY} width={depth} height={boxH} fill="none" stroke={LINE} strokeWidth={LW} />
        <rect x={Math.min(sixX, sixX + sixDepth)} y={sixY} width={sixDepth} height={sixH} fill="none" stroke={LINE} strokeWidth={LW} />
        <circle cx={spotX} cy={cy} r={0.8} fill={LINE} />
        {arcPath && <path d={arcPath} fill="none" stroke={LINE} strokeWidth={LW} />}
        <rect x={goalX} y={cy - boxH * 0.18} width={2} height={boxH * 0.36} fill="rgba(255,255,255,0.16)" stroke={LINE} strokeWidth={LW} />
      </g>
    );
  };

  const centreHalf = (atX: number, dir: 1 | -1, r: number) => {
    const sweep = dir === 1 ? 1 : 0;
    return <path d={`M ${atX},${cy - r} A ${r} ${r} 0 0 ${sweep} ${atX},${cy + r}`} fill="none" stroke={LINE} strokeWidth={LW} />;
  };

  const cornerArcs = () => (
    <g>
      <path d={`M 1.5,4 A 2.5 2.5 0 0 1 4,1.5`} fill="none" stroke={LINE} strokeWidth={LW} />
      <path d={`M ${w - 4},1.5 A 2.5 2.5 0 0 1 ${w - 1.5},4`} fill="none" stroke={LINE} strokeWidth={LW} />
      <path d={`M 4,${h - 1.5} A 2.5 2.5 0 0 1 1.5,${h - 4}`} fill="none" stroke={LINE} strokeWidth={LW} />
      <path d={`M ${w - 1.5},${h - 4} A 2.5 2.5 0 0 1 ${w - 4},${h - 1.5}`} fill="none" stroke={LINE} strokeWidth={LW} />
    </g>
  );

  return (
    <g>
      <defs>
        {/* PF Frame grass: grain blades + soft stadium lighting */}
        <pattern id="pitch-gr" width={4} height={4} patternUnits="userSpaceOnUse">
          <rect width={4} height={4} fill="none" />
          <path d="M0.5 1h0.4M2.6 3.1h0.4M3.2 0.6h0.3M1.4 2.7h0.3" stroke="rgba(255,255,255,.07)" strokeWidth={0.35} />
          <path d="M1.8 0.4h0.3M0.3 3.4h0.4M3 2h0.3" stroke="rgba(0,0,0,.07)" strokeWidth={0.35} />
        </pattern>
        <radialGradient id="pitch-lt" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.10" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={w} height={h} fill="#5F9B3C" />
      {Array.from({ length: stripes }).map((_, i) =>
        i % 2 === 1 ? <rect key={i} x={i * stripeW} y={0} width={stripeW} height={h} fill="#6CA847" /> : null
      )}
      <rect x={0} y={0} width={w} height={h} fill="url(#pitch-gr)" />
      <rect x={0} y={0} width={w} height={h} fill="url(#pitch-lt)" />
      <rect x={1.5} y={1.5} width={w - 3} height={h - 3} fill="none" stroke={LINE} strokeWidth={LW} />

      {variant === "full" && (
        <>
          <line x1={cx} y1={1.5} x2={cx} y2={h - 1.5} stroke={LINE} strokeWidth={LW} />
          <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.13} fill="none" stroke={LINE} strokeWidth={LW} />
          <circle cx={cx} cy={cy} r={0.8} fill={LINE} />
          {penaltyArea(1.5, 1)}
          {penaltyArea(w - 1.5, -1)}
          {cornerArcs()}
        </>
      )}

      {variant === "half-r" && (
        <>
          {/* halfway on the left edge + half centre circle */}
          <line x1={1.5} y1={1.5} x2={1.5} y2={h - 1.5} stroke={LINE} strokeWidth={LW} />
          {centreHalf(1.5, 1, Math.min(w, h) * 0.18)}
          <circle cx={1.5} cy={cy} r={0.8} fill={LINE} />
          {penaltyArea(w - 1.5, -1, 1.35)}
          <path d={`M ${w - 4},1.5 A 2.5 2.5 0 0 1 ${w - 1.5},4`} fill="none" stroke={LINE} strokeWidth={LW} />
          <path d={`M ${w - 1.5},${h - 4} A 2.5 2.5 0 0 1 ${w - 4},${h - 1.5}`} fill="none" stroke={LINE} strokeWidth={LW} />
        </>
      )}

      {variant === "half-l" && (
        <>
          <line x1={w - 1.5} y1={1.5} x2={w - 1.5} y2={h - 1.5} stroke={LINE} strokeWidth={LW} />
          {centreHalf(w - 1.5, -1, Math.min(w, h) * 0.18)}
          <circle cx={w - 1.5} cy={cy} r={0.8} fill={LINE} />
          {penaltyArea(1.5, 1, 1.35)}
          <path d={`M 1.5,4 A 2.5 2.5 0 0 1 4,1.5`} fill="none" stroke={LINE} strokeWidth={LW} />
          <path d={`M 4,${h - 1.5} A 2.5 2.5 0 0 1 1.5,${h - 4}`} fill="none" stroke={LINE} strokeWidth={LW} />
        </>
      )}

      {variant === "penalty" && (
        <>
          {penaltyArea(w - 1.5, -1, 1.75)}
          <path d={`M ${w - 4},1.5 A 2.5 2.5 0 0 1 ${w - 1.5},4`} fill="none" stroke={LINE} strokeWidth={LW} />
          <path d={`M ${w - 1.5},${h - 4} A 2.5 2.5 0 0 1 ${w - 4},${h - 1.5}`} fill="none" stroke={LINE} strokeWidth={LW} />
        </>
      )}

      {variant === "central" && (
        <>
          <line x1={cx} y1={1.5} x2={cx} y2={h - 1.5} stroke={LINE} strokeWidth={LW} />
          <circle cx={cx} cy={cy} r={Math.min(w, h) * 0.26} fill="none" stroke={LINE} strokeWidth={LW} />
          <circle cx={cx} cy={cy} r={0.8} fill={LINE} />
        </>
      )}

      {variant === "grid" && (
        <g stroke="rgba(255,255,255,0.32)" strokeWidth={0.35} strokeDasharray="1.6 1.6">
          {[1, 2, 3].map((i) => (
            <line key={`v${i}`} x1={(w / 4) * i} y1={2} x2={(w / 4) * i} y2={h - 2} />
          ))}
          {[1, 2].map((i) => (
            <line key={`h${i}`} x1={2} y1={(h / 3) * i} x2={w - 2} y2={(h / 3) * i} />
          ))}
        </g>
      )}
    </g>
  );
}
