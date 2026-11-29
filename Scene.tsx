import { memo } from "react";
import { WorldTheme } from "../game/world";
import { FIELD_W } from "../game/engine";

export const VIEW_W = 800;
export const VIEW_H = 400;
export const GROUND_Y = 326;

function rnd(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

function Cloud({ x, y, s = 1, c = "#fff", o = 0.9 }: { x: number; y: number; s?: number; c?: string; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity={o}>
      <ellipse cx="0" cy="0" rx="40" ry="14" />
      <ellipse cx="-20" cy="-10" rx="22" ry="16" />
      <ellipse cx="14" cy="-14" rx="26" ry="19" />
    </g>
  );
}

export const Sky = memo(function Sky({ w, id }: { w: WorldTheme; id: number }) {
  return (
    <g>
      <defs>
        <linearGradient id={`sky${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={VIEW_H}>
          <stop offset="0" stopColor={w.skyTop} />
          <stop offset="1" stopColor={w.skyBot} />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-800" y="-600" width={VIEW_W + 1600} height={VIEW_H + 1400} fill={`url(#sky${id})`} />
      {w.deco === "cloud" && (
        <g>
          <circle cx="640" cy="80" r="70" fill={`url(#sun${id})`} />
          <circle cx="640" cy="80" r="30" fill="#fff6b8" />
          <path d="M0 250Q200 130 400 230T800 160V330H0Z" fill="#ffffff" opacity="0.15" />
        </g>
      )}
      {w.deco === "forest" && (
        <g>
          <circle cx="120" cy="80" r="26" fill="#f4f8ff" />
          <circle cx="110" cy="74" r="24" fill={w.skyTop} />
          {Array.from({ length: 24 }).map((_, i) => {
            const r = rnd(i + 5);
            return <circle key={i} cx={r() * 800} cy={r() * 170} r={0.8 + r() * 1.3} fill="#fff" opacity="0.8" />;
          })}
        </g>
      )}
      {w.deco === "volcano" && (
        <g>
          <circle cx="620" cy="90" r="80" fill={`url(#sun${id})`} />
          <circle cx="620" cy="90" r="34" fill="#fff0a0" />
        </g>
      )}
      {w.deco === "castle" && (
        <g>
          <circle cx="650" cy="80" r="44" fill="#f6f0ff" />
          <circle cx="634" cy="70" r="40" fill={w.skyTop} opacity="0.35" />
          {Array.from({ length: 30 }).map((_, i) => {
            const r = rnd(i + 91);
            return <circle key={i} cx={r() * 800} cy={r() * 190} r={0.8 + r() * 1.5} fill="#fff" opacity="0.85" />;
          })}
        </g>
      )}
      {w.deco === "dark" && (
        <g>
          <circle cx="400" cy="90" r="90" fill="#8a2a9a" opacity="0.3" />
          {Array.from({ length: 40 }).map((_, i) => {
            const r = rnd(i + 333);
            return <circle key={i} cx={r() * 800} cy={r() * 200} r={0.6 + r() * 1.4} fill="#ffd0f0" opacity="0.8" />;
          })}
          <path d="M520 0L490 60L520 60L480 130" fill="none" stroke="#ffe08a" strokeWidth="3" opacity="0.5" />
        </g>
      )}
    </g>
  );
});

// 시차 배경 (월드 폭의 절반 정도)
export const FarLayer = memo(function FarLayer({ w }: { w: WorldTheme }) {
  const r = rnd(7);
  const items: React.ReactNode[] = [];
  // 언덕
  items.push(<path key="h2" d={`M-800 ${GROUND_Y}L-800 270L0 270Q150 200 300 260T600 250T900 230T1200 260L2000 260V${GROUND_Y}Z`} fill={w.hill2} />);
  items.push(<path key="h1" d={`M-800 ${GROUND_Y}L-800 290L0 290Q200 240 400 285T800 275T1200 285L2000 285V${GROUND_Y}Z`} fill={w.hill1} />);
  for (let i = 0; i < 10; i++) {
    const x = i * 125 + r() * 60;
    if (w.deco === "cloud") {
      items.push(<Cloud key={"c" + i} x={x} y={50 + r() * 100} s={0.7 + r() * 0.8} />);
    } else if (w.deco === "forest") {
      const h = 70 + r() * 50;
      items.push(
        <g key={"t" + i} transform={`translate(${x} ${GROUND_Y - 10})`}>
          <rect x="-5" y={-20} width="10" height="22" fill="#4a3a2a" />
          <path d={`M0 ${-h}L-30 -20H30Z`} fill="#2f7a54" />
          <path d={`M0 ${-h - 25}L-24 ${-h + 25}H24Z`} fill="#3a8e62" />
        </g>
      );
    } else if (w.deco === "volcano") {
      if (i % 4 === 1) {
        items.push(
          <g key={"v" + i} transform={`translate(${x} ${GROUND_Y - 10})`}>
            <path d="M-80 0L-24 -120H24L80 0Z" fill="#6a2e2e" />
            <path d="M-24 -120L-14 -105L-4 -118L6 -104L24 -120Z" fill="#ff8a3c" />
            <path d="M-10 -120Q-20 -170 0 -200" stroke="#7a5a5a" strokeWidth="14" fill="none" opacity="0.45" strokeLinecap="round" />
          </g>
        );
      } else {
        items.push(<circle key={"e" + i} cx={x} cy={80 + r() * 120} r={2.5} fill="#ffd36a" opacity="0.8" />);
      }
    } else if (w.deco === "castle") {
      if (i % 3 === 0) {
        items.push(
          <g key={"k" + i} transform={`translate(${x} ${GROUND_Y - 10})`} fill="#3e3470">
            <rect x="-30" y="-110" width="60" height="110" />
            <path d="M-36 -110L0 -160L36 -110Z" />
            <rect x="-10" y="-80" width="20" height="26" rx="10" fill="#ffe08a" opacity="0.7" />
          </g>
        );
      } else {
        items.push(<Cloud key={"c" + i} x={x} y={60 + r() * 100} s={0.7} c="#e8d8ff" o={0.35} />);
      }
    } else {
      if (i % 2 === 0) {
        items.push(
          <g key={"d" + i} transform={`translate(${x} ${GROUND_Y - 10})`} fill="#1e1430">
            <path d="M-20 0L-14 -90L-6 -60L0 -130L6 -60L14 -90L20 0Z" />
          </g>
        );
      } else {
        items.push(<circle key={"e" + i} cx={x} cy={80 + r() * 150} r={3} fill="#ff5ab0" opacity="0.7" />);
      }
    }
  }
  return <g>{items}</g>;
});

export const Ground = memo(function Ground({ w }: { w: WorldTheme }) {
  const r = rnd(11);
  const tufts: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const x = r() * FIELD_W;
    const y = GROUND_Y + 8 + r() * 56;
    const kind = r();
    if (w.deco === "cloud" && kind < 0.3) {
      const col = ["#ff9ad5", "#ffe27a", "#fff", "#b8a0ff"][Math.floor(r() * 4)];
      tufts.push(
        <g key={i}>
          <circle cx={x} cy={y} r="3.4" fill={col} />
          <circle cx={x} cy={y} r="1.3" fill="#ffd54a" />
        </g>
      );
    } else {
      tufts.push(<path key={i} d={`M${x - 4} ${y}L${x - 2} ${y - 7}L${x} ${y}L${x + 2} ${y - 9}L${x + 4} ${y}`} fill="none" stroke={w.groundTop} strokeWidth="2" strokeLinecap="round" />);
    }
  }
  return (
    <g>
      <rect x="-700" y={GROUND_Y - 2} width={FIELD_W + 1400} height={VIEW_H - GROUND_Y + 600} fill={w.ground} />
      <rect x="-700" y={GROUND_Y - 4} width={FIELD_W + 1400} height="12" fill={w.groundTop} />
      <rect x="-700" y={GROUND_Y + 8} width={FIELD_W + 1400} height="3" fill="#000" opacity="0.08" />
      {tufts}
    </g>
  );
});

// ───────── 기지 (아래 중앙이 0,0) ─────────
export const PlayerBase = memo(function PlayerBase() {
  const o = "#7a6678";
  return (
    <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="3" stroke={o}>
      <ellipse cx="0" cy="4" rx="80" ry="8" fill="#000" opacity="0.15" stroke="none" />
      {/* 뒤 탑 */}
      <rect x="-62" y="-150" width="36" height="150" fill="#ffe3f1" />
      <path d="M-68 -150L-44 -200L-20 -150Z" fill="#ff9ad0" />
      <rect x="26" y="-130" width="36" height="130" fill="#e3f0ff" />
      <path d="M20 -130L44 -178L68 -130Z" fill="#9ad0ff" />
      {/* 본관 */}
      <rect x="-40" y="-110" width="80" height="110" rx="6" fill="#fff6e8" />
      <path d="M-50 -110L0 -170L50 -110Z" fill="#c9a8ff" />
      <path d="M-14 0V-40Q0 -58 14 -40V0Z" fill="#ff9ab8" />
      <path d="M0 -26C-8 -34 -2 -42 0 -36C2 -42 8 -34 0 -26Z" fill="#fff" stroke="none" />
      <circle cx="0" cy="-86" r="12" fill="#bfe4ff" />
      <path d="M0 -98V-74M-12 -86H12" strokeWidth="1.6" />
      {[-50, 44].map((x) => (
        <rect key={x} x={x - 4} y="-110" width="8" height="18" rx="4" fill="#ffd7ec" strokeWidth="2" />
      ))}
      {/* 깃발 */}
      <path d="M0 -170V-214" strokeWidth="3" />
      <path d="M0 -214C14 -222 24 -208 40 -216V-190C24 -182 14 -196 0 -190Z" fill="#fff" strokeWidth="2.4" />
      {["#ff6f8d", "#ffc24c", "#6fe08a", "#6fb8ff"].map((c, i) => (
        <path key={c} d={`M${2 + i * 9} ${-210 + (i % 2 ? 2 : -2)}h8v22h-8Z`} fill={c} stroke="none" opacity="0.9" />
      ))}
    </g>
  );
});

export const EnemyBase = memo(function EnemyBase({ boss }: { boss: boolean }) {
  const o = "#1f1230";
  return (
    <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="3" stroke={o}>
      <ellipse cx="0" cy="4" rx="80" ry="8" fill="#000" opacity="0.25" stroke="none" />
      <rect x="-60" y="-140" width="34" height="140" fill="#3b2c5a" />
      <path d="M-66 -140L-43 -196L-20 -140Z" fill="#6a1f6a" />
      <rect x="26" y="-150" width="34" height="150" fill="#3b2c5a" />
      <path d="M20 -150L43 -204L66 -150Z" fill="#6a1f6a" />
      <rect x="-42" y="-112" width="84" height="112" rx="6" fill="#4a3870" />
      <path d="M-50 -112L-34 -150L-18 -112L0 -160L18 -112L34 -150L50 -112Z" fill="#2c2044" />
      <path d="M-16 0V-36Q0 -54 16 -36V0Z" fill="#1a0f2a" />
      {[-24, 24].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="-82" rx="9" ry="10" fill="#fff3a0" />
          <ellipse cx={x} cy="-82" rx="3" ry="8" fill="#e8283c" />
        </g>
      ))}
      <path d="M-34 -98L-14 -90M34 -98L14 -90" strokeWidth="4" />
      <path d="M-14 -62Q0 -48 14 -62" fill="#8a1a3a" strokeWidth="2.4" />
      {[-72, 72].map((x) => (
        <path key={x} d={`M${x} -4C${x - 10} -22 ${x + 6} -28 ${x} -46C${x + 14} -32 ${x + 18} -16 ${x} -4Z`} fill="#b44aff" opacity="0.85" strokeWidth="2" />
      ))}
      <path d="M43 -204V-240" strokeWidth="3" />
      <path d="M43 -240L80 -228L43 -216Z" fill="#b01a4a" strokeWidth="2.4" />
      {boss && <path d="M-14 -170L-8 -190L0 -176L8 -190L14 -170Z" fill="#ffd54a" strokeWidth="2.2" />}
    </g>
  );
});
