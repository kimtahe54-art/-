import { PONIES, PONY_BY_RARITY, PonyDef, starterIds, TOTAL_PONIES } from "./ponyData";

export interface SaveData {
  v: 1;
  coins: number;
  crystals: number;
  rainbow: number;
  owned: Record<string, { lv: number; n: number }>;
  team: (number | null)[];
  cleared: Record<string, 1>;
  cannonLv: number;
  claimed: number[];
  pulls: number;
  muted: boolean;
  diff: number;
  wins: number;
  battles: number;
  helpSeen: boolean;
}

const KEY = "pony-war-save-v1";

export function newSave(): SaveData {
  const st = starterIds();
  const owned: SaveData["owned"] = {};
  st.forEach((id) => (owned[id] = { lv: 1, n: 1 }));
  const team: (number | null)[] = Array(10).fill(null);
  st.forEach((id, i) => (team[i] = id));
  return {
    v: 1,
    coins: 500,
    crystals: 30,
    rainbow: 3,
    owned,
    team,
    cleared: {},
    cannonLv: 1,
    claimed: [],
    pulls: 0,
    muted: false,
    diff: 1,
    wins: 0,
    battles: 0,
    helpSeen: false,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return newSave();
    const d = JSON.parse(raw) as Partial<SaveData>;
    const base = newSave();
    const owned: SaveData["owned"] = {};
    if (d.owned && typeof d.owned === "object") {
      for (const [k, v] of Object.entries(d.owned)) {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 0 && id < TOTAL_PONIES && v) {
          owned[k] = { lv: Math.max(1, Math.min(30, Math.floor(v.lv) || 1)), n: Math.max(1, Math.floor(v.n) || 1) };
        }
      }
    }
    if (Object.keys(owned).length === 0) return base;
    const team = Array.isArray(d.team) ? d.team.slice(0, 10).map((x) => (typeof x === "number" && owned[x] ? x : null)) : base.team;
    while (team.length < 10) team.push(null);
    const num = (x: unknown, def: number) => (typeof x === "number" && isFinite(x) && x >= 0 ? Math.floor(x) : def);
    return {
      v: 1,
      coins: num(d.coins, base.coins),
      crystals: num(d.crystals, base.crystals),
      rainbow: num(d.rainbow, base.rainbow),
      owned,
      team,
      cleared: d.cleared && typeof d.cleared === "object" ? (d.cleared as Record<string, 1>) : {},
      cannonLv: Math.max(1, Math.min(20, num(d.cannonLv, 1))),
      claimed: Array.isArray(d.claimed) ? d.claimed.filter((x) => typeof x === "number") : [],
      pulls: num(d.pulls, 0),
      muted: !!d.muted,
      diff: Math.max(0, Math.min(3, num(d.diff, 1))),
      wins: num(d.wins, 0),
      battles: num(d.battles, 0),
      helpSeen: !!d.helpSeen,
    };
  } catch {
    return newSave();
  }
}

export function writeSave(s: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

// ───────── 뽑기 ─────────
const RATES = {
  normal: [58, 29, 9.5, 3, 0.5],
  rainbow: [0, 35, 40, 20, 5],
};
export const GACHA_RATES = RATES;

function rollRarity(kind: "normal" | "rainbow"): number {
  const t = RATES[kind];
  const total = t.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < 5; i++) {
    r -= t[i];
    if (r < 0 && t[i] > 0) return i;
  }
  return kind === "normal" ? 0 : 1;
}

function pickPony(kind: "normal" | "rainbow", rarity: number): PonyDef {
  const pool = PONY_BY_RARITY[rarity];
  if (kind === "normal") return pool[Math.floor(Math.random() * pool.length)];
  const w = pool.map((p) => (p.cat >= 2 ? 3 : 1));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= w[i];
    if (r < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function pullGacha(kind: "normal" | "rainbow", count: number): PonyDef[] {
  const rars = Array.from({ length: count }, () => rollRarity(kind));
  if (count >= 10) {
    const need = kind === "normal" ? 2 : 3;
    if (!rars.some((r) => r >= need)) rars[count - 1] = need;
  }
  return rars.map((r) => pickPony(kind, r));
}

export const MILESTONES: [number, number, number][] = [
  [10, 5, 0],
  [25, 8, 1],
  [50, 10, 1],
  [100, 15, 2],
  [200, 20, 3],
  [400, 30, 5],
  [700, 40, 8],
  [1000, 60, 10],
  [1500, 100, 20],
];

export const cannonUpCost = (lv: number) => Math.round(300 * Math.pow(lv, 1.5));
export const EXCHANGE_RATE = 800;
export { PONIES };
