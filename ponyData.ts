// 포니 1500마리 데이터 생성 (결정적 · 항상 동일한 결과)

export type Rarity = 0 | 1 | 2 | 3 | 4;
export type Category = 0 | 1 | 2 | 3; // 단색 / 그라데이션 / 무지개 / 갤럭시

export const RARITY_INFO: { name: string; short: string; color: string; glow: string }[] = [
  { name: "노말", short: "N", color: "#9aa4c0", glow: "#c9d0e6" },
  { name: "레어", short: "R", color: "#4da6ff", glow: "#a9d4ff" },
  { name: "슈퍼레어", short: "SR", color: "#b36bff", glow: "#dcb8ff" },
  { name: "울트라레어", short: "UR", color: "#ff7ab8", glow: "#ffc2e0" },
  { name: "레전드", short: "LEG", color: "#ffc233", glow: "#fff0a8" },
];

export const CATEGORY_NAMES = ["단색", "그라데이션", "무지개", "갤럭시"];

export interface RaceInfo {
  name: string;
  desc: string;
  wings: "none" | "feather" | "fairy";
  horn: boolean;
  hpM: number;
  atkM: number;
  speed: number;
  range: number;
  cd: number; // 공격 간격(초)
  kb: number; // 넉백 횟수
  area: boolean;
  costM: number;
}

export const RACES: RaceInfo[] = [
  { name: "포니", desc: "튼튼한 방패 역할", wings: "none", horn: false, hpM: 1.5, atkM: 0.7, speed: 26, range: 38, cd: 1.3, kb: 3, area: false, costM: 0.9 },
  { name: "페가수스", desc: "빠른 돌격 포니", wings: "feather", horn: false, hpM: 0.8, atkM: 1.0, speed: 52, range: 36, cd: 0.9, kb: 2, area: false, costM: 0.9 },
  { name: "유니콘", desc: "마법으로 원거리 공격", wings: "none", horn: true, hpM: 1.0, atkM: 1.1, speed: 32, range: 80, cd: 1.4, kb: 3, area: false, costM: 1.0 },
  { name: "알리콘", desc: "광역 마법의 왕족", wings: "feather", horn: true, hpM: 1.2, atkM: 1.3, speed: 34, range: 85, cd: 1.6, kb: 3, area: true, costM: 1.3 },
  { name: "캔디 유니콘", desc: "달콤한 광역 공격", wings: "none", horn: true, hpM: 0.9, atkM: 0.9, speed: 30, range: 62, cd: 1.3, kb: 3, area: true, costM: 1.0 },
  { name: "구름 페가수스", desc: "가볍고 빠른 공격수", wings: "feather", horn: false, hpM: 1.0, atkM: 0.9, speed: 46, range: 42, cd: 1.0, kb: 2, area: false, costM: 0.95 },
  { name: "별빛 유니콘", desc: "초장거리 유리대포", wings: "none", horn: true, hpM: 0.6, atkM: 1.2, speed: 28, range: 150, cd: 2.0, kb: 2, area: false, costM: 1.1 },
  { name: "하트 포니", desc: "사랑의 광역 공격", wings: "none", horn: false, hpM: 1.1, atkM: 0.8, speed: 30, range: 55, cd: 1.2, kb: 3, area: true, costM: 1.0 },
  { name: "꽃 포니", desc: "넉백에 강한 탱커", wings: "none", horn: false, hpM: 1.3, atkM: 0.8, speed: 26, range: 45, cd: 1.4, kb: 4, area: false, costM: 0.95 },
  { name: "달빛 알리콘", desc: "강력한 장거리 광역", wings: "feather", horn: true, hpM: 1.1, atkM: 1.4, speed: 30, range: 135, cd: 2.0, kb: 2, area: true, costM: 1.4 },
  { name: "크리스탈 포니", desc: "단단한 수정 몸체", wings: "none", horn: true, hpM: 1.6, atkM: 1.0, speed: 22, range: 50, cd: 1.8, kb: 2, area: false, costM: 1.2 },
  { name: "요정 페가수스", desc: "나비 날개의 마법사", wings: "fairy", horn: false, hpM: 0.8, atkM: 1.0, speed: 40, range: 110, cd: 1.2, kb: 2, area: false, costM: 1.0 },
];

// ───────── 색 유틸 ─────────
function hex2rgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hex2rgb(a);
  const [r2, g2, b2] = hex2rgb(b);
  const f = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${f(r1, r2)}${f(g1, g2)}${f(b1, b2)}`;
}
export const lighten = (c: string, t: number) => mix(c, "#ffffff", t);
export const darken = (c: string, t: number) => mix(c, "#2a1a3a", t);
export function hsl2hex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const v = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(v * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────── 팔레트 데이터 ─────────
const SOLID: [string, string][] = [
  ["분홍", "#ffb3d1"], ["하늘", "#9edcff"], ["민트", "#a8f0d1"], ["레몬", "#fff0a0"], ["라벤더", "#d3b8ff"],
  ["복숭아", "#ffcba4"], ["연두", "#c6f08f"], ["보라", "#b58cf0"], ["산호", "#ff9d9d"], ["하양", "#fbf8ff"],
  ["회색", "#c7c9d9"], ["먹구름", "#7f7aa0"], ["노랑", "#ffd84d"], ["주황", "#ffa84d"], ["빨강", "#ff6b7a"],
  ["파랑", "#6aa8ff"], ["초록", "#6fd68a"], ["청록", "#5ad6d0"], ["자홍", "#ff6fb5"], ["카라멜", "#d6a67f"],
  ["크림", "#fff1d6"], ["살구", "#ffd1b0"], ["남색", "#7a86e0"], ["황금", "#f5d36a"], ["은빛", "#dfe6f0"],
];

const GRAD: [string, string, string][] = [
  ["노을", "#ff9a9e", "#fecf8f"], ["바다", "#7fd3ff", "#6a7bff"], ["복숭아빛", "#ffd1dc", "#ffb08a"], ["솜사탕", "#ffc0e8", "#b8d8ff"],
  ["숲속", "#9be8a8", "#4fb3a0"], ["라일락", "#e0c3fc", "#8ec5fc"], ["레몬소다", "#fff59d", "#a8f0d1"], ["체리", "#ff7aa8", "#ffc2d4"],
  ["오로라빛", "#84fab0", "#8fd3f4"], ["블루베리", "#8e9bff", "#d9a7ff"], ["망고", "#ffe27a", "#ff9f68"], ["포도", "#c79bff", "#ff9ad5"],
  ["민트초코", "#9df2d2", "#b58a72"], ["아이스", "#e0f7ff", "#9ad7ff"], ["딸기우유", "#fff0f5", "#ff9fc4"], ["불꽃", "#ffd36a", "#ff6a6a"],
  ["해질녘", "#ffb88c", "#a77bff"], ["새벽", "#a0b8ff", "#ffc4e1"], ["보석", "#6ee7d8", "#b388ff"], ["장미", "#ff8fb1", "#ff5e8a"],
  ["뭉게구름", "#ffffff", "#bfe4ff"], ["벚꽃", "#ffe3ee", "#ffa6c9"], ["사파이어", "#5ab0ff", "#3b4fd8"], ["에메랄드", "#7bf0b0", "#17a888"],
  ["호박", "#ffd480", "#e08a3c"], ["자수정", "#d6a6ff", "#7a4fd0"], ["석양", "#ff8e6e", "#ffd86b"], ["파도", "#4fd1f5", "#c2f0ff"],
  ["캔디팝", "#ff9ad5", "#9ae0ff"], ["여름밤", "#6a7bd8", "#c88bff"], ["요거트", "#fff6e6", "#ffd0e6"], ["박하", "#c9ffe3", "#7de0c8"],
  ["라떼", "#f2d7bd", "#c9966e"], ["홍차", "#e8a88a", "#fbe0c8"], ["별빛", "#fff3b0", "#b6a4ff"], ["얼음꽃", "#d4f1ff", "#e5c9ff"],
  ["단풍", "#ff9a5a", "#d6455d"], ["청포도", "#d4f78a", "#7fe0a0"], ["안개", "#dfe4f5", "#b0b8d8"], ["달콤", "#ffb3c7", "#ffe19a"],
  ["심해", "#3f6fd8", "#40d0d0"], ["은하수빛", "#b9a2ff", "#ff9fe0"],
];

const GALAXY_THEME = ["은하수", "성운", "오로라", "혜성", "유성우", "별무리", "초신성", "달무리", "우주", "별똥별", "은하"];
const GALAXY_TONE: { name: string; h: number }[] = [
  { name: "보랏빛", h: 270 },
  { name: "푸른", h: 215 },
  { name: "분홍빛", h: 322 },
];

export const RAINBOW = ["#ff5f6d", "#ffa24c", "#ffe14d", "#6fe08a", "#4cc9ff", "#7a7dff", "#c77dff"];

const EYE_COLORS: [string, string][] = [
  ["#8d52d6", "#c9a3f5"], ["#3f86e8", "#9ccbff"], ["#2fae7a", "#9ceec6"], ["#e0559e", "#ffb2da"],
  ["#e29a2a", "#ffd98a"], ["#2aa7c9", "#9be6f5"], ["#d9534f", "#ffb0a8"], ["#6b5bd6", "#b8b0ff"],
];

export interface Palette {
  coat: string;
  coatLight: string;
  coatDark: string;
  coat2?: string; // 그라데이션 하단
  mane1: string;
  mane2: string;
  rainbow?: string[];
  galaxy: boolean;
  hoof: string;
  earIn: string;
  blush: string;
  eyeDark: string;
  eyeLight: string;
  horn1: string;
  horn2: string;
  tipColor: string;
  seed: number;
}

export interface BaseStats {
  hp: number;
  atk: number;
  cost: number;
  cdSec: number; // 재출격 대기시간
  speed: number;
  range: number;
  atkCd: number;
  kb: number;
  area: boolean;
}

export interface PonyDef {
  id: number;
  no: number;
  race: number;
  cat: Category;
  variant: number;
  name: string;
  rarity: Rarity;
  pal: Palette;
  base: BaseStats;
}

const CAT_COUNTS: [Category, number][] = [
  [0, 25],
  [1, 42],
  [2, 25],
  [3, 33],
]; // × 12 종족 = 300 + 504 + 300 + 396 = 1500

const RARITY_TABLE: number[][] = [
  [60, 30, 10, 0, 0],
  [15, 40, 35, 10, 0],
  [0, 20, 45, 30, 5],
  [0, 0, 20, 55, 25],
];

const RAR_BASE = [
  { hp: 260, atk: 26, cost: 60, cd: 3 },
  { hp: 420, atk: 42, cost: 110, cd: 5 },
  { hp: 650, atk: 70, cost: 200, cd: 8 },
  { hp: 1000, atk: 120, cost: 340, cd: 12 },
  { hp: 1600, atk: 200, cost: 560, cd: 18 },
];

function makePalette(cat: Category, variant: number, rnd: () => number, id: number): Palette {
  const eye = EYE_COLORS[Math.floor(rnd() * EYE_COLORS.length)];
  const common = { eyeDark: eye[0], eyeLight: eye[1], seed: id };
  if (cat === 0) {
    const c = SOLID[variant][1];
    const mane = mix(c, "#8a5ad0", 0.38);
    return {
      ...common,
      coat: c,
      coatLight: lighten(c, 0.55),
      coatDark: darken(c, 0.16),
      mane1: lighten(mane, 0.1),
      mane2: darken(mane, 0.1),
      galaxy: false,
      hoof: lighten(mane, 0.45),
      earIn: lighten(mane, 0.55),
      blush: mix(c, "#ff6fa5", 0.6),
      horn1: "#ffe27a",
      horn2: "#f0b43c",
      tipColor: lighten(mane, 0.5),
    };
  }
  if (cat === 1) {
    const [, a, b] = GRAD[variant];
    const m1 = mix(b, "#ffffff", 0.1);
    const m2 = mix(a, "#7a4fd0", 0.25);
    return {
      ...common,
      coat: a,
      coat2: b,
      coatLight: lighten(a, 0.5),
      coatDark: darken(b, 0.14),
      mane1: m2,
      mane2: m1,
      galaxy: false,
      hoof: lighten(b, 0.4),
      earIn: lighten(b, 0.55),
      blush: mix(b, "#ff6fa5", 0.55),
      horn1: "#fff0a0",
      horn2: "#f5b84a",
      tipColor: lighten(a, 0.55),
    };
  }
  if (cat === 2) {
    const c = lighten(SOLID[variant][1], 0.3);
    const rot = variant % 7;
    const rb = RAINBOW.map((_, i) => RAINBOW[(i + rot) % 7]);
    return {
      ...common,
      coat: c,
      coatLight: lighten(c, 0.55),
      coatDark: darken(c, 0.12),
      mane1: rb[0],
      mane2: rb[6],
      rainbow: rb,
      galaxy: false,
      hoof: lighten(rb[3], 0.5),
      earIn: lighten(rb[0], 0.5),
      blush: mix(c, "#ff6fa5", 0.6),
      horn1: "#fff3a8",
      horn2: rb[4],
      tipColor: lighten(rb[2], 0.5),
    };
  }
  const theme = variant % 11;
  const tone = GALAXY_TONE[Math.floor(variant / 11)];
  const h = tone.h + theme * 13 - 65;
  const deep = hsl2hex(h, 66, 19);
  const midc = hsl2hex(h + 18, 68, 40);
  const hi = hsl2hex(h - 25, 80, 60);
  return {
    ...common,
    coat: deep,
    coat2: midc,
    coatLight: hi,
    coatDark: hsl2hex(h, 60, 10),
    mane1: hsl2hex(h - 40, 95, 72),
    mane2: hsl2hex(h + 45, 95, 68),
    galaxy: true,
    hoof: hsl2hex(h + 10, 55, 28),
    earIn: hsl2hex(h - 30, 80, 62),
    blush: hsl2hex(h + 60, 90, 70),
    horn1: "#fff6c2",
    horn2: hsl2hex(h + 30, 90, 70),
    tipColor: hsl2hex(h - 40, 100, 85),
    eyeDark: hsl2hex(h + 30, 80, 55),
    eyeLight: hsl2hex(h + 20, 95, 82),
  };
}

function buildAll(): PonyDef[] {
  const out: PonyDef[] = [];
  let id = 0;
  for (const [cat, vcount] of CAT_COUNTS) {
    for (let local = 0; local < vcount * 12; local++) {
      const race = local % 12;
      const variant = Math.floor(local / 12);
      const rnd = mulberry32(id * 7919 + 13);
      // 희귀도
      const table = RARITY_TABLE[cat];
      const r = rnd() * 100;
      let acc = 0;
      let rarity: Rarity = 0;
      for (let i = 0; i < 5; i++) {
        acc += table[i];
        if (r < acc) {
          rarity = i as Rarity;
          break;
        }
      }
      const pal = makePalette(cat, variant, rnd, id);
      const R = RACES[race];
      const rb = RAR_BASE[rarity];
      const v1 = 0.92 + rnd() * 0.2;
      const v2 = 0.92 + rnd() * 0.2;
      const base: BaseStats = {
        hp: Math.round(rb.hp * R.hpM * v1),
        atk: Math.round(rb.atk * R.atkM * v2),
        cost: Math.max(50, Math.round((rb.cost * R.costM) / 5) * 5),
        cdSec: rb.cd,
        speed: R.speed,
        range: R.range,
        atkCd: R.cd,
        kb: R.kb,
        area: R.area,
      };
      let name: string;
      if (cat === 0) name = `${SOLID[variant][0]} ${R.name}`;
      else if (cat === 1) name = `${GRAD[variant][0]} ${R.name}`;
      else if (cat === 2) name = `무지개 ${SOLID[variant][0]} ${R.name}`;
      else name = `${GALAXY_THEME[variant % 11]} ${GALAXY_TONE[Math.floor(variant / 11)].name} ${R.name}`;
      out.push({ id, no: id + 1, race, cat, variant, name, rarity, pal, base });
      id++;
    }
  }
  return out;
}

export const PONIES: PonyDef[] = buildAll();
export const TOTAL_PONIES = PONIES.length;
export const PONY_BY_RARITY: PonyDef[][] = [[], [], [], [], []];
PONIES.forEach((p) => PONY_BY_RARITY[p.rarity].push(p));

export const MAX_LEVEL = 30;

export function calcStats(p: PonyDef, lv: number, n: number) {
  const mult = (1 + 0.1 * (lv - 1)) * (1 + 0.05 * (Math.max(1, n) - 1));
  return {
    hp: Math.round(p.base.hp * mult),
    atk: Math.round(p.base.atk * mult),
    dps: Math.round(((p.base.atk * mult) / p.base.atkCd) * 10) / 10,
  };
}

const UP_BASE = [60, 120, 250, 500, 1000];
export function upgradeCost(p: PonyDef, lv: number) {
  return Math.round(UP_BASE[p.rarity] * lv * (1 + lv * 0.05));
}

export function starterIds(): number[] {
  const wanted = [0, 1, 2, 4, 8];
  const res: number[] = [];
  for (const race of wanted) {
    const f = PONIES.find((p) => p.race === race && p.rarity === 0 && p.cat === 0);
    if (f) res.push(f.id);
  }
  return res;
}
