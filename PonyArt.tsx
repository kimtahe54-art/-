import { memo, useId, useMemo } from "react";
import { PonyDef, RACES, lighten, mix } from "../game/ponyData";

function mulberry(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function starPath(cx: number, cy: number, r: number, inner = 0.46) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += `${i === 0 ? "M" : "L"}${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`;
  }
  return d + "Z";
}
export function sparklePath(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
}
export function heartPath(cx: number, cy: number, s: number) {
  return `M${cx} ${cy + s * 0.95}C${cx - s * 1.7} ${cy - s * 0.1} ${cx - s * 0.8} ${cy - s * 1.2} ${cx} ${cy - s * 0.35}C${cx + s * 0.8} ${cy - s * 1.2} ${cx + s * 1.7} ${cy - s * 0.1} ${cx} ${cy + s * 0.95}Z`;
}
function moonPath(cx: number, cy: number, r: number) {
  return `M${cx + r * 0.3} ${cy - r}A${r} ${r} 0 1 0 ${cx + r * 0.3} ${cy + r}A${r * 0.78} ${r * 0.78} 0 1 1 ${cx + r * 0.3} ${cy - r}Z`;
}

function Peppermint({ x, y, r, c, o }: { x: number; y: number; r: number; c: string; o: string }) {
  const wedges = [0, 1, 2, 3].map((i) => {
    const a1 = (i * Math.PI) / 2;
    const a2 = a1 + Math.PI / 4;
    return `M${x} ${y}L${x + Math.cos(a1) * r} ${y + Math.sin(a1) * r}A${r} ${r} 0 0 1 ${x + Math.cos(a2) * r} ${y + Math.sin(a2) * r}Z`;
  });
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" />
      {wedges.map((d, i) => (
        <path key={i} d={d} fill={c} />
      ))}
      <circle cx={x} cy={y} r={r} fill="none" stroke={o} strokeWidth={0.9} />
    </g>
  );
}

function Flower({ x, y, r, c, o }: { x: number; y: number; r: number; c: string; o: string }) {
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        return <circle key={i} cx={x + Math.cos(a) * r * 0.85} cy={y + Math.sin(a) * r * 0.85} r={r * 0.62} fill={c} stroke={o} strokeWidth={1.2} />;
      })}
      <circle cx={x} cy={y} r={r * 0.5} fill="#ffe27a" stroke={o} strokeWidth={1} />
    </g>
  );
}

export const PonyBody = memo(function PonyBody({ pony }: { pony: PonyDef }) {
  const uid = "p" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = pony.pal;
  const R = RACES[pony.race];
  const race = pony.race;

  // 색상 3단계 (위 / 중간 / 아래)
  let c0: string, c1: string, c2: string;
  if (p.galaxy) {
    c0 = mix(p.coat2!, p.coatLight, 0.55);
    c1 = p.coat2!;
    c2 = p.coat;
  } else if (p.coat2) {
    c0 = lighten(p.coat, 0.2);
    c1 = mix(p.coat, p.coat2, 0.55);
    c2 = p.coat2;
  } else {
    c0 = p.coatLight;
    c1 = p.coat;
    c2 = mix(p.coat, p.coatDark, 0.55);
  }
  const OUT = p.galaxy ? "#2e2255" : mix(c2, "#4b3a5c", 0.68);
  const SW = 2.4;
  const eyeOut = "#3a2552";
  const maneStops = p.rainbow ? p.rainbow : [p.mane1, p.mane2];

  const stars = useMemo(() => {
    if (!p.galaxy) return null;
    const rnd = mulberry(p.seed * 31 + 7);
    const make = (cx: number, cy: number, rx: number, ry: number, n: number) => {
      const arr: { x: number; y: number; r: number; s: boolean }[] = [];
      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2;
        const rr = Math.sqrt(rnd()) * 0.92;
        arr.push({ x: cx + Math.cos(a) * rx * rr, y: cy + Math.sin(a) * ry * rr, r: 0.5 + rnd() * 1.1, s: rnd() < 0.3 });
      }
      return arr;
    };
    return { head: make(100, 86, 49, 43, 16), body: make(100, 150, 28, 24, 8), tail: make(158, 140, 14, 28, 5) };
  }, [p.galaxy, p.seed]);

  // 날개
  const featherWing = "M122 142C136 138 150 132 160 120C170 108 178 96 183 80C176 84 171 82 168 77C166 86 160 90 154 90C152 98 146 102 140 104C136 112 130 118 122 122Z";
  const featherLines = "M130 128C146 122 160 108 172 90M132 118C142 112 152 102 160 92M128 136C142 132 156 124 166 110";
  const fairyUp = "M120 130C138 96 170 68 186 88C192 108 152 128 120 134Z";
  const fairyLow = "M120 136C142 134 170 146 162 164C152 176 130 152 120 140Z";

  const hornGrad = `${uid}h`;
  const candy = race === 4;
  const crystal = race === 10;
  const hornA = crystal ? "#d8fbff" : candy ? "#ffffff" : p.horn1;
  const hornB = crystal ? "#6fd3ee" : candy ? "#ffd0e6" : p.horn2;

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.55" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <linearGradient id={`${uid}m`} x1="0" y1="0" x2="0" y2="1">
          {maneStops.map((c, i) => (
            <stop key={i} offset={i / (maneStops.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={`${uid}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(c0, "#ffffff", p.galaxy ? 0.1 : 0.5)} />
          <stop offset="1" stopColor={mix(c1, p.mane1, 0.25)} />
        </linearGradient>
        <linearGradient id={`${uid}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.mane1} stopOpacity="0.8" />
          <stop offset="1" stopColor={p.mane2} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={hornGrad} x1="0" y1="0" x2="0" y2="1">
          {p.rainbow && !candy && !crystal ? (
            p.rainbow.slice(0, 5).map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)
          ) : (
            <>
              <stop offset="0" stopColor={hornA} />
              <stop offset="1" stopColor={hornB} />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${uid}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(p.eyeDark, "#2a1840", 0.35)} />
          <stop offset="0.55" stopColor={p.eyeDark} />
          <stop offset="1" stopColor={p.eyeLight} />
        </linearGradient>
        <radialGradient id={`${uid}n1`} cx="0.3" cy="0.3" r="0.6">
          <stop offset="0" stopColor={p.coatLight} stopOpacity="0.75" />
          <stop offset="1" stopColor={p.coatLight} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}n2`} cx="0.72" cy="0.7" r="0.55">
          <stop offset="0" stopColor={p.mane2} stopOpacity="0.6" />
          <stop offset="1" stopColor={p.mane2} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}hc`}>
          <ellipse cx="100" cy="86" rx="49" ry="43" />
        </clipPath>
        <clipPath id={`${uid}bc`}>
          <ellipse cx="100" cy="150" rx="28" ry="24" />
        </clipPath>
        <clipPath id={`${uid}tc`}>
          <path d="M122 176C146 184 172 170 174 142C175 124 156 114 148 128C146 142 142 154 124 158Z" />
        </clipPath>
        <clipPath id={`${uid}hn`}>
          <path d="M93 53L100 10L107 53Q100 57 93 53Z" />
        </clipPath>
      </defs>

      {/* 그림자 / 구름 */}
      {race === 5 ? (
        <g fill="#ffffff" opacity="0.92" stroke="#cfe3ff" strokeWidth="1">
          <ellipse cx="66" cy="189" rx="14" ry="6" />
          <ellipse cx="100" cy="190" rx="22" ry="7" />
          <ellipse cx="134" cy="189" rx="14" ry="6" />
          <ellipse cx="82" cy="186" rx="13" ry="5.5" />
          <ellipse cx="118" cy="186" rx="13" ry="5.5" />
        </g>
      ) : (
        <ellipse cx="100" cy="193" rx="40" ry="5" fill="#000" opacity="0.16" />
      )}

      {/* 날개 (뒤) */}
      {R.wings === "feather" && (
        <g>
          {[false, true].map((m) => (
            <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
              <path d={featherWing} fill={`url(#${uid}w)`} stroke={OUT} strokeWidth={SW} />
              <path d={featherLines} fill="none" stroke={mix(c2, "#ffffff", 0.2)} strokeWidth="1.4" opacity="0.7" />
              <path d="M183 80C176 84 171 82 168 77C170 86 176 90 181 88Z" fill={p.mane1} opacity="0.9" />
            </g>
          ))}
        </g>
      )}
      {R.wings === "fairy" && (
        <g>
          {[false, true].map((m) => (
            <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
              <path d={fairyUp} fill={`url(#${uid}f)`} stroke={OUT} strokeWidth={SW * 0.8} />
              <path d={fairyLow} fill={`url(#${uid}f)`} stroke={OUT} strokeWidth={SW * 0.8} />
              <path d="M126 130C146 108 168 92 180 90M126 138C146 142 156 150 158 160" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.8" />
              <circle cx="168" cy="102" r="3" fill="#fff" opacity="0.7" />
            </g>
          ))}
        </g>
      )}

      {/* 꼬리 */}
      <g>
        <path d="M122 176C146 184 172 170 174 142C175 124 156 114 148 128C146 142 142 154 124 158Z" fill={`url(#${uid}m)`} />
        <g clipPath={`url(#${uid}tc)`}>
          <circle cx="160" cy="124" r="19" fill={p.tipColor} opacity="0.95" />
          {stars?.tail.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.9" />
          ))}
        </g>
        <path d="M122 176C146 184 172 170 174 142C175 124 156 114 148 128C146 142 142 154 124 158Z" fill="none" stroke={OUT} strokeWidth={SW} />
      </g>

      {/* 뒷다리 + 발굽 */}
      {[85.5, 114.5].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="164" width="10" height="16" rx="4" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW} />
          <ellipse cx={x} cy="184" rx="12.5" ry="8" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW} />
          <path d={`M${x - 8} 187Q${x} 192 ${x + 8} 187`} fill="none" stroke={p.hoof} strokeWidth="3" opacity="0.9" />
        </g>
      ))}

      {/* 몸통 */}
      <ellipse cx="100" cy="150" rx="28" ry="24" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW} />
      <ellipse cx="100" cy="154" rx="17" ry="14" fill="#fff" opacity={p.galaxy ? 0.1 : 0.32} />
      {stars && (
        <g clipPath={`url(#${uid}bc)`}>
          {stars.body.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.9" />
          ))}
        </g>
      )}
      {/* 큐티마크 */}
      <g opacity="0.95">
        {(race === 7 || race === 3) && <path d={heartPath(100, 153, 4.5)} fill={p.mane1} stroke={OUT} strokeWidth="1" />}
        {(race === 6 || race === 2) && <path d={starPath(100, 153, 6)} fill={p.galaxy ? "#fff4a8" : p.mane1} stroke={OUT} strokeWidth="1" />}
        {race === 9 && <path d={moonPath(99, 153, 6)} fill="#fff4a8" stroke={OUT} strokeWidth="1" />}
        {race === 8 && <Flower x={100} y={153} r={4.5} c={p.mane1} o={OUT} />}
        {race === 10 && <path d="M100 146L106 153L100 161L94 153Z" fill="#8ee6ff" stroke={OUT} strokeWidth="1" />}
        {race === 4 && <Peppermint x={100} y={153} r={6} c="#ff6fa5" o={OUT} />}
        {race === 11 && <path d={sparklePath(100, 153, 6.5)} fill={p.mane1} stroke={OUT} strokeWidth="1" />}
        {race === 5 && <path d="M102 146L96 154H100L98 161L105 152H101Z" fill="#ffe14d" stroke={OUT} strokeWidth="0.9" />}
        {race === 1 && <path d="M94 156C96 148 104 148 106 156C102 153 98 153 94 156Z" fill={p.mane1} stroke={OUT} strokeWidth="1" />}
        {race === 0 && (
          <g>
            <circle cx="100" cy="154" r="4.6" fill="#ff6b7a" stroke={OUT} strokeWidth="1" />
            <path d="M100 149.5Q101 146 104 146" fill="none" stroke="#4aa86a" strokeWidth="1.4" />
          </g>
        )}
      </g>

      {/* 팔 */}
      {[
        { x: 74, r: 16 },
        { x: 126, r: -16 },
      ].map((a) => (
        <g key={a.x} transform={`translate(${a.x} 134) rotate(${a.r})`}>
          <rect x="-6.5" y="0" width="13" height="27" rx="6.5" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW} />
          <circle cx="0" cy="21" r="4" fill={p.hoof} opacity="0.85" />
        </g>
      ))}

      {/* 귀 (뒤) */}
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M63 58C61 40 65 28 71 22C81 28 89 40 90 52Z" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW} />
          <path d="M68.5 52C67.5 42 69.5 34 72 29.5C78 35 83 42 84 50Z" fill={p.earIn} />
        </g>
      ))}

      {/* 옆 갈기 */}
      <path d="M54 82C45 98 47 114 58 130C63 119 63 104 60 92Z" fill={`url(#${uid}m)`} stroke={OUT} strokeWidth={SW} />
      <path d="M146 84C153 97 152 110 144 122C141 111 142 101 142 92Z" fill={`url(#${uid}m)`} stroke={OUT} strokeWidth={SW} />

      {/* 머리 */}
      <ellipse cx="100" cy="86" rx="49" ry="43" fill={`url(#${uid}c)`} stroke={OUT} strokeWidth={SW + 0.3} />
      {stars && (
        <g clipPath={`url(#${uid}hc)`}>
          <rect x="50" y="42" width="100" height="90" fill={`url(#${uid}n1)`} />
          <rect x="50" y="42" width="100" height="90" fill={`url(#${uid}n2)`} />
          {stars.head.map((s, i) =>
            s.s ? <path key={i} d={sparklePath(s.x, s.y, s.r * 2.2)} fill="#fff" opacity="0.95" /> : <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.9" />
          )}
        </g>
      )}
      {/* 볼터치 + 주둥이 */}
      <ellipse cx="100" cy="106" rx="23" ry="14" fill="#fff" opacity={p.galaxy ? 0.16 : 0.38} />
      <ellipse cx="62" cy="108" rx="11" ry="6" fill={p.blush} opacity={p.galaxy ? 0.75 : 0.62} />
      <ellipse cx="138" cy="108" rx="11" ry="6" fill={p.blush} opacity={p.galaxy ? 0.75 : 0.62} />
      <ellipse cx="94" cy="101" rx="2.2" ry="2.9" fill={mix(p.blush, "#c05088", 0.35)} />
      <ellipse cx="106" cy="101" rx="2.2" ry="2.9" fill={mix(p.blush, "#c05088", 0.35)} />
      <path d="M91 107Q95.5 113.5 100 107Q104.5 113.5 109 107" fill="none" stroke="#4a2c46" strokeWidth="1.9" />

      {/* 앞머리 */}
      <path
        d="M79 52C78 41 91 38 100 45C109 38 122 41 121 52C121 60 113 66 106 63C103 61 102 59 100 59C98 59 97 61 94 63C87 66 79 60 79 52Z"
        fill={`url(#${uid}m)`}
        stroke={OUT}
        strokeWidth={SW}
      />
      <path d="M85 49C87 45 91 44 94 46" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.6" />
      <path d="M106 46C109 44 113 45 115 48" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.6" />

      {/* 뿔 */}
      {R.horn && (
        <g>
          <path d="M93 53L100 10L107 53Q100 57 93 53Z" fill={`url(#${hornGrad})`} />
          <g clipPath={`url(#${uid}hn)`}>
            {[44, 34, 24, 16].map((y, i) => {
              const w = (7 * (y - 10)) / 43 + 1;
              return <path key={i} d={`M${100 - w} ${y + 3}L${100 + w} ${y - 3}`} stroke={candy ? "#ff6fa5" : crystal ? "#ffffff" : "#ffffff"} strokeWidth={candy ? 3.2 : 1.5} opacity={candy ? 0.95 : 0.5} />;
            })}
            <path d="M99 14L97 50" stroke="#fff" strokeWidth="1.6" opacity="0.55" />
          </g>
          <path d="M93 53L100 10L107 53Q100 57 93 53Z" fill="none" stroke={OUT} strokeWidth={SW} />
        </g>
      )}

      {/* 눈 */}
      {[74, 126].map((cx, idx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="93" rx="10.5" ry="12" fill={`url(#${uid}e)`} stroke={eyeOut} strokeWidth="2.3" />
          <ellipse cx={cx} cy="92" rx="6.3" ry="8.2" fill="#2d1a47" />
          <ellipse cx={cx} cy="99" rx="7" ry="3.6" fill={p.eyeLight} opacity="0.75" />
          <circle cx={cx - 3.4} cy="88" r="3.3" fill="#fff" />
          <circle cx={cx + 3.8} cy="97" r="1.7" fill="#fff" />
          <path d={idx === 0 ? "M64.5 85L60 80.5" : "M135.5 85L140 80.5"} stroke={eyeOut} strokeWidth="2" />
        </g>
      ))}

      {/* 액세서리 */}
      {race === 0 && (
        <g stroke={OUT} strokeWidth="1.5">
          <path d="M126 50L140 42L138 58Z" fill={p.mane1} />
          <path d="M126 50L112 42L114 58Z" fill={p.mane1} />
          <circle cx="126" cy="50" r="4" fill={p.mane2} />
        </g>
      )}
      {race === 8 && (
        <g>
          <path d="M66 58C74 66 86 64 90 58" fill="none" stroke="#4aa86a" strokeWidth="2.4" />
          <path d="M134 58C126 66 114 64 110 58" fill="none" stroke="#4aa86a" strokeWidth="2.4" />
          <Flower x={72} y={54} r={5.5} c="#ffd1e6" o={OUT} />
          <Flower x={128} y={54} r={5.5} c="#ffe9a0" o={OUT} />
          <Flower x={84} y={47} r={3.8} c="#d8c8ff" o={OUT} />
          <Flower x={116} y={47} r={3.8} c="#bdeeff" o={OUT} />
        </g>
      )}
      {race === 10 && (
        <g>
          <path d="M100 63L106 70L100 79L94 70Z" fill="#8ee6ff" stroke={OUT} strokeWidth="1.4" />
          <path d="M100 63L100 79M94 70H106" stroke="#fff" strokeWidth="0.9" opacity="0.8" />
        </g>
      )}
      <g fill="#fff" stroke={OUT} strokeWidth="0.8">
        {race === 6 && (
          <>
            <path d={starPath(34, 56, 7)} fill="#fff1a0" />
            <path d={starPath(170, 70, 5)} fill="#ffd0f0" />
            <path d={starPath(152, 28, 4.5)} fill="#c8e8ff" />
          </>
        )}
        {race === 7 && (
          <>
            <path d={heartPath(32, 62, 6)} fill="#ff8ab8" />
            <path d={heartPath(168, 48, 4.5)} fill="#ffb3d1" />
            <path d={heartPath(176, 78, 3)} fill="#ff8ab8" />
          </>
        )}
        {race === 9 && (
          <>
            <path d={moonPath(164, 40, 11)} fill="#fff1a0" />
            <path d={starPath(144, 26, 4)} fill="#fff1a0" />
            <path d={starPath(182, 62, 3.5)} fill="#fff1a0" />
          </>
        )}
        {race === 11 && (
          <>
            <path d={sparklePath(36, 48, 8)} fill="#fff" />
            <path d={sparklePath(168, 36, 6)} fill="#fff" />
          </>
        )}
        {race === 2 && <path d={sparklePath(166, 52, 7)} fill="#fff" />}
        {race === 3 && <path d={sparklePath(34, 54, 7)} fill="#fff" />}
        {race === 10 && (
          <>
            <path d={sparklePath(34, 60, 8)} fill="#d8fbff" />
            <path d={sparklePath(170, 48, 6)} fill="#d8fbff" />
          </>
        )}
        {race === 4 && (
          <>
            <Peppermint x={32} y={58} r={8} c="#ff6fa5" o={OUT} />
            <Peppermint x={170} y={64} r={5.5} c="#6fc8ff" o={OUT} />
          </>
        )}
      </g>
    </g>
  );
});

export const PonySvg = memo(function PonySvg({
  pony,
  className,
  style,
  viewBox = "0 0 200 200",
}: {
  pony: PonyDef;
  className?: string;
  style?: React.CSSProperties;
  viewBox?: string;
}) {
  return (
    <svg viewBox={viewBox} className={className} style={style} xmlns="http://www.w3.org/2000/svg">
      <PonyBody pony={pony} />
    </svg>
  );
});
