import { memo, useId } from "react";
import { EnemyDef } from "../game/world";
import { darken, lighten, mix } from "../game/ponyData";

const SW = 3;

function Crown({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#8a5a1a" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M-18 0L-20 -20L-9 -10L0 -24L9 -10L20 -20L18 0Z" fill="#ffd54a" />
      <rect x="-18" y="-2" width="36" height="7" rx="2" fill="#ffc21a" />
      <circle cx="0" cy="-24" r="2.6" fill="#ff6b8a" stroke="none" />
      <circle cx="-9" cy="2" r="1.8" fill="#6fd0ff" stroke="none" />
      <circle cx="9" cy="2" r="1.8" fill="#6fd0ff" stroke="none" />
    </g>
  );
}

function Slime({ c, crown, uid }: { c: string; crown?: boolean; uid: string }) {
  const out = darken(c, 0.55);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "s"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighten(c, 0.45)} />
          <stop offset="0.6" stopColor={c} />
          <stop offset="1" stopColor={darken(c, 0.2)} />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="62" ry="6" fill="#000" opacity="0.18" />
      <path d="M26 176C20 132 42 72 100 70C158 72 180 132 174 176C174 190 26 190 26 176Z" fill={`url(#${uid}s)`} stroke={out} strokeWidth={SW} />
      <path d="M44 120C46 100 60 86 78 82" fill="none" stroke="#fff" strokeWidth="7" opacity="0.55" />
      <ellipse cx="62" cy="96" rx="5" ry="3" fill="#fff" opacity="0.7" transform="rotate(-30 62 96)" />
      <path d="M150 178C150 188 164 188 164 178" fill={lighten(c, 0.2)} stroke={out} strokeWidth="2" />
      {[76, 124].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="132" rx="12" ry="15" fill="#fff" stroke={out} strokeWidth="2.5" />
          <ellipse cx={x} cy="134" rx="7.5" ry="10" fill="#2a1a3a" />
          <circle cx={x - 2.5} cy="129" r="3.2" fill="#fff" />
          <circle cx={x + 3} cy="138" r="1.6" fill="#fff" />
        </g>
      ))}
      <ellipse cx="54" cy="150" rx="9" ry="5" fill="#ff8ab0" opacity="0.55" />
      <ellipse cx="146" cy="150" rx="9" ry="5" fill="#ff8ab0" opacity="0.55" />
      <path d="M90 152Q100 162 110 152" fill="#a83a5a" stroke="#4a1a2a" strokeWidth="2.2" />
      {crown && <Crown x={100} y={74} s={1.5} />}
    </g>
  );
}

function Bat({ uid }: { uid: string }) {
  const c = "#7a5ac0";
  const out = "#2e1f4a";
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "b"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a07ee8" />
          <stop offset="1" stopColor="#5a3f9a" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="192" rx="36" ry="5" fill="#000" opacity="0.15" />
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M128 112C150 76 178 72 196 92C186 94 180 100 182 110C174 106 166 110 166 120C158 114 150 120 148 130C142 124 136 130 130 138Z" fill="#5a3f9a" stroke={out} strokeWidth={SW} />
          <path d="M136 118C150 100 168 92 184 96M138 128C150 116 162 112 170 114" fill="none" stroke="#a07ee8" strokeWidth="2" opacity="0.7" />
        </g>
      ))}
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M72 92L64 58L92 82Z" fill={c} stroke={out} strokeWidth={SW} />
          <path d="M72 86L69 68L84 82Z" fill="#ff9ad0" />
        </g>
      ))}
      <ellipse cx="100" cy="128" rx="38" ry="40" fill={`url(#${uid}b)`} stroke={out} strokeWidth={SW} />
      <ellipse cx="100" cy="140" rx="22" ry="24" fill="#d8c4ff" opacity="0.7" />
      {[84, 116].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="118" rx="10" ry="11" fill="#ffe66a" stroke={out} strokeWidth="2.4" />
          <ellipse cx={x} cy="119" rx="4" ry="8" fill="#2a1a3a" />
          <circle cx={x - 2} cy="114" r="2.4" fill="#fff" />
        </g>
      ))}
      <path d="M74 106L92 112M126 106L108 112" stroke={out} strokeWidth="3.4" />
      <path d="M88 138Q100 150 112 138Z" fill="#a83a5a" stroke={out} strokeWidth="2" />
      <path d="M92 139L95 146L98 139M102 139L105 146L108 139" fill="#fff" stroke={out} strokeWidth="1.2" />
      <ellipse cx="88" cy="168" rx="8" ry="5" fill="#5a3f9a" stroke={out} strokeWidth="2.4" />
      <ellipse cx="112" cy="168" rx="8" ry="5" fill="#5a3f9a" stroke={out} strokeWidth="2.4" />
    </g>
  );
}

function BadPony({ e, uid }: { e: EnemyDef; uid: string }) {
  const coat = e.color ?? "#6a5a8a";
  const out = "#1f1230";
  const dark = darken(coat, 0.35);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "c"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighten(coat, 0.25)} />
          <stop offset="0.6" stopColor={coat} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={uid + "m"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4aa0" />
          <stop offset="1" stopColor="#7a1fa0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="193" rx="42" ry="5" fill="#000" opacity="0.22" />
      {e.wings &&
        [false, true].map((m) => (
          <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
            <path d="M122 140C140 100 170 70 196 74C190 86 190 92 194 98C184 96 178 102 180 112C172 108 164 112 162 122C154 118 146 124 140 134Z" fill="#2a1a4a" stroke={out} strokeWidth={SW} />
            <path d="M136 124C152 104 170 92 186 88" fill="none" stroke="#ff4aa0" strokeWidth="2" opacity="0.8" />
          </g>
        ))}
      {/* 꼬리 */}
      <path d="M122 176C150 186 174 172 176 146C177 134 170 124 164 122C166 130 160 136 154 138C158 126 150 118 144 118C146 136 142 156 124 160Z" fill={`url(#${uid}m)`} stroke={out} strokeWidth={SW} />
      {[85.5, 114.5].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="164" width="10" height="16" rx="4" fill={`url(#${uid}c)`} stroke={out} strokeWidth={SW} />
          <ellipse cx={x} cy="184" rx="12.5" ry="8" fill={dark} stroke={out} strokeWidth={SW} />
        </g>
      ))}
      <ellipse cx="100" cy="150" rx="28" ry="24" fill={`url(#${uid}c)`} stroke={out} strokeWidth={SW} />
      <path d="M96 140L100 148L104 140M92 152L100 160L108 152" fill="none" stroke="#ff4aa0" strokeWidth="2" opacity="0.8" />
      {[
        { x: 74, r: 16 },
        { x: 126, r: -16 },
      ].map((a) => (
        <g key={a.x} transform={`translate(${a.x} 134) rotate(${a.r})`}>
          <rect x="-6.5" y="0" width="13" height="27" rx="6.5" fill={`url(#${uid}c)`} stroke={out} strokeWidth={SW} />
          <path d="M-3 24L-3 29M0 24L0 30M3 24L3 29" stroke="#fff" strokeWidth="1.6" />
        </g>
      ))}
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M62 60C58 40 62 24 68 14C80 24 90 40 91 52Z" fill={`url(#${uid}c)`} stroke={out} strokeWidth={SW} />
          <path d="M67 52C65 40 67 30 69 24C77 32 82 40 84 50Z" fill="#ff3a7a" />
        </g>
      ))}
      <ellipse cx="100" cy="86" rx="49" ry="43" fill={`url(#${uid}c)`} stroke={out} strokeWidth="3.2" />
      <ellipse cx="100" cy="106" rx="23" ry="14" fill="#fff" opacity="0.14" />
      {/* 뾰족 갈기 */}
      <path d="M72 58L78 30L90 50L100 20L110 50L122 30L128 58C120 68 80 68 72 58Z" fill={`url(#${uid}m)`} stroke={out} strokeWidth={SW} />
      {!e.wings && <path d="M94 42L100 6L106 42Z" fill="#3a1f45" stroke={out} strokeWidth={SW} />}
      {e.wings && <path d="M92 44L100 -2L108 44Z" fill="#ff3a7a" stroke={out} strokeWidth={SW} />}
      {/* 눈 */}
      {[72, 128].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="94" rx="11" ry="10" fill="#fff6a0" stroke={out} strokeWidth="2.6" />
          <ellipse cx={x} cy="94" rx="8" ry="8.5" fill="#ff3a4e" />
          <ellipse cx={x} cy="94" rx="2.8" ry="7" fill="#2a0a14" />
          <circle cx={x - 3} cy="90" r="2.4" fill="#fff" />
        </g>
      ))}
      <path d="M58 78L88 91M142 78L112 91" stroke={out} strokeWidth="4.5" />
      <ellipse cx="94" cy="101" rx="2" ry="2.6" fill="#1f1230" />
      <ellipse cx="106" cy="101" rx="2" ry="2.6" fill="#1f1230" />
      <path d="M84 108Q100 124 116 108Z" fill="#4a1226" stroke={out} strokeWidth="2.4" />
      <path d="M89 109L92 116L95 110M105 110L108 116L111 109" fill="#fff" stroke={out} strokeWidth="1.2" />
      {e.crown && <Crown x={100} y={20} s={0.9} />}
    </g>
  );
}

function Ghost({ crown, uid }: { crown?: boolean; uid: string }) {
  const out = "#5a4a8a";
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "g"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c8d4ff" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="192" rx="40" ry="5" fill="#000" opacity="0.12" />
      <path d="M42 176C40 86 66 36 100 36C134 36 160 86 158 176L142 164L126 178L110 164L94 178L78 164L58 178Z" fill={`url(#${uid}g)`} stroke={out} strokeWidth={SW} opacity="0.96" />
      <path d="M52 100C56 70 70 52 86 46" fill="none" stroke="#fff" strokeWidth="6" opacity="0.8" />
      <path d="M44 120C26 118 24 138 34 146C40 138 46 132 48 128Z" fill="#f2f5ff" stroke={out} strokeWidth="2.6" />
      <path d="M156 120C174 118 176 138 166 146C160 138 154 132 152 128Z" fill="#f2f5ff" stroke={out} strokeWidth="2.6" />
      {[78, 122].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="100" rx="11" ry="15" fill="#2a1a4a" />
          <circle cx={x - 3} cy="94" r="3.6" fill="#fff" />
          <circle cx={x + 3} cy="106" r="1.8" fill="#fff" />
        </g>
      ))}
      <ellipse cx="62" cy="122" rx="9" ry="5" fill="#ffa0c8" opacity="0.6" />
      <ellipse cx="138" cy="122" rx="9" ry="5" fill="#ffa0c8" opacity="0.6" />
      <ellipse cx="100" cy="130" rx="9" ry="12" fill="#3a1a4a" stroke={out} strokeWidth="2" />
      <path d="M95 136Q100 146 105 136Z" fill="#ff6a9a" />
      {crown && <Crown x={100} y={42} s={1.4} />}
    </g>
  );
}

function Golem({ uid }: { uid: string }) {
  const out = "#2d2a3a";
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "r"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8b4c8" />
          <stop offset="1" stopColor="#6e6a84" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="194" rx="60" ry="6" fill="#000" opacity="0.22" />
      <rect x="62" y="162" width="30" height="28" rx="10" fill="#6a667f" stroke={out} strokeWidth={SW} />
      <rect x="108" y="162" width="30" height="28" rx="10" fill="#6a667f" stroke={out} strokeWidth={SW} />
      {/* 팔 */}
      <rect x="18" y="82" width="38" height="78" rx="18" fill={`url(#${uid}r)`} stroke={out} strokeWidth={SW} />
      <rect x="144" y="82" width="38" height="78" rx="18" fill={`url(#${uid}r)`} stroke={out} strokeWidth={SW} />
      <circle cx="37" cy="162" r="20" fill="#8a86a0" stroke={out} strokeWidth={SW} />
      <circle cx="163" cy="162" r="20" fill="#8a86a0" stroke={out} strokeWidth={SW} />
      <rect x="48" y="68" width="104" height="106" rx="30" fill={`url(#${uid}r)`} stroke={out} strokeWidth={SW} />
      <path d="M62 100L80 112L72 130M138 120L122 134" fill="none" stroke="#4a4660" strokeWidth="2.4" />
      <path d="M112 78C124 82 134 90 138 100" fill="none" stroke="#e0dcf0" strokeWidth="5" opacity="0.5" />
      {/* 이끼 */}
      <path d="M52 86C60 70 80 70 90 78C80 84 70 82 64 92C58 94 54 92 52 86Z" fill="#6fd08a" stroke="#2a6a44" strokeWidth="2" />
      {/* 크리스탈 */}
      <path d="M26 82L32 56L42 82Z" fill="#7be8ff" stroke="#1f6a8a" strokeWidth="2.4" />
      <path d="M150 82L160 50L170 82Z" fill="#9af0ff" stroke="#1f6a8a" strokeWidth="2.4" />
      <path d="M100 52L106 36L112 52Z" fill="#7be8ff" stroke="#1f6a8a" strokeWidth="2" />
      <rect x="66" y="48" width="68" height="46" rx="18" fill="#aaa6bf" stroke={out} strokeWidth={SW} />
      {[84, 116].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="68" rx="9" ry="10" fill="#1a1a2a" />
          <ellipse cx={x} cy="68" rx="6" ry="7" fill="#7be8ff" />
          <circle cx={x - 2} cy="65" r="2.2" fill="#fff" />
        </g>
      ))}
      <path d="M72 62L90 58M128 62L110 58" stroke={out} strokeWidth="3.4" />
      <path d="M90 84H110" stroke={out} strokeWidth="3.2" />
      <path d="M94 84V88M100 84V89M106 84V88" stroke="#fff" strokeWidth="2" />
      <ellipse cx="100" cy="136" rx="14" ry="14" fill="#7be8ff" opacity="0.55" stroke="#1f6a8a" strokeWidth="2" />
      <path d="M100 126L106 136L100 146L94 136Z" fill="#d8fbff" opacity="0.9" />
    </g>
  );
}

function Dragon({ c, crown, big, uid }: { c: string; crown?: boolean; big?: boolean; uid: string }) {
  const out = darken(c, 0.62);
  const belly = lighten(mix(c, "#ffe9a0", 0.5), 0.3);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={uid + "d"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighten(c, 0.35)} />
          <stop offset="0.6" stopColor={c} />
          <stop offset="1" stopColor={darken(c, 0.22)} />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="193" rx="58" ry="6" fill="#000" opacity="0.2" />
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M126 110C148 66 178 56 198 74C188 78 184 86 188 94C178 92 172 98 174 108C166 104 158 110 158 120C150 116 144 122 140 132Z" fill={darken(c, 0.12)} stroke={out} strokeWidth={SW} />
          <path d="M136 112C152 90 170 80 186 80" fill="none" stroke={lighten(c, 0.4)} strokeWidth="2" opacity="0.8" />
        </g>
      ))}
      {/* 꼬리 */}
      <path d="M130 172C160 184 186 170 184 146C183 138 176 134 172 136C174 146 168 156 150 158Z" fill={`url(#${uid}d)`} stroke={out} strokeWidth={SW} />
      <path d="M178 134L190 128L186 142Z" fill="#ffd54a" stroke={out} strokeWidth="2.4" />
      <rect x="64" y="162" width="28" height="26" rx="12" fill={`url(#${uid}d)`} stroke={out} strokeWidth={SW} />
      <rect x="108" y="162" width="28" height="26" rx="12" fill={`url(#${uid}d)`} stroke={out} strokeWidth={SW} />
      <path d="M70 186V190M78 186V191M86 186V190M114 186V190M122 186V191M130 186V190" stroke="#fff" strokeWidth="2.2" />
      <ellipse cx="100" cy="144" rx="46" ry="40" fill={`url(#${uid}d)`} stroke={out} strokeWidth={SW} />
      <ellipse cx="100" cy="152" rx="28" ry="28" fill={belly} stroke={out} strokeWidth="2" opacity="0.95" />
      <path d="M80 142H120M78 154H122M82 166H118" stroke={darken(belly, 0.2)} strokeWidth="2" opacity="0.6" />
      {[54, 146].map((x, i) => (
        <rect key={x} x={x - 10} y="122" width="20" height="36" rx="10" fill={`url(#${uid}d)`} stroke={out} strokeWidth={SW} transform={`rotate(${i ? -14 : 14} ${x} 122)`} />
      ))}
      {/* 뿔 */}
      {[false, true].map((m) => (
        <g key={String(m)} transform={m ? "translate(200 0) scale(-1 1)" : undefined}>
          <path d="M66 62L50 28L88 50Z" fill="#fff0c0" stroke={out} strokeWidth={SW} />
        </g>
      ))}
      <ellipse cx="100" cy="94" rx="46" ry="40" fill={`url(#${uid}d)`} stroke={out} strokeWidth="3.2" />
      {[84, 100, 116].map((x, i) => (
        <path key={x} d={`M${x - 6} 58L${x} ${i === 1 ? 40 : 46}L${x + 6} 58Z`} fill={darken(c, 0.15)} stroke={out} strokeWidth="2.4" />
      ))}
      <ellipse cx="100" cy="110" rx="26" ry="18" fill={belly} stroke={out} strokeWidth="2.4" />
      <ellipse cx="91" cy="104" rx="2.4" ry="3.2" fill={out} />
      <ellipse cx="109" cy="104" rx="2.4" ry="3.2" fill={out} />
      <path d="M86 116Q100 128 114 116" fill="#8a2a3a" stroke={out} strokeWidth="2.2" />
      <path d="M90 117L93 123L96 118M104 118L107 123L110 117" fill="#fff" stroke={out} strokeWidth="1.2" />
      {[72, 128].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="86" rx="11" ry="12" fill="#fff5b0" stroke={out} strokeWidth="2.6" />
          <ellipse cx={x} cy="87" rx="4" ry="9" fill="#2a1020" />
          <circle cx={x - 3} cy="82" r="2.6" fill="#fff" />
        </g>
      ))}
      <path d="M58 72L86 82M142 72L114 82" stroke={out} strokeWidth="4.2" />
      <ellipse cx="56" cy="104" rx="8" ry="4.6" fill="#ff8ab0" opacity="0.55" />
      <ellipse cx="144" cy="104" rx="8" ry="4.6" fill="#ff8ab0" opacity="0.55" />
      {(crown || big) && <Crown x={100} y={52} s={1.1} />}
    </g>
  );
}

export const EnemyBody = memo(function EnemyBody({ def }: { def: EnemyDef }) {
  const uid = "e" + useId().replace(/[^a-zA-Z0-9]/g, "");
  switch (def.kind) {
    case "slime":
      return <Slime c={def.color ?? "#7fe08a"} crown={def.crown} uid={uid} />;
    case "bat":
      return <Bat uid={uid} />;
    case "badpony":
      return <BadPony e={def} uid={uid} />;
    case "ghost":
      return <Ghost crown={def.crown} uid={uid} />;
    case "golem":
      return <Golem uid={uid} />;
    case "dragon":
      return <Dragon c={def.color ?? "#8be08a"} big={def.boss} uid={uid} />;
  }
});

export const EnemySvg = memo(function EnemySvg({ def, className, style }: { def: EnemyDef; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style}>
      <EnemyBody def={def} />
    </svg>
  );
});
