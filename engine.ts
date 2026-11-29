import { ENEMIES, EnemyDef, StageDef, DIFFICULTIES } from "./world";

export const FIELD_W = 1500;
export const PLAYER_BASE_X = 110;
export const ENEMY_BASE_X = FIELD_W - 110;
export const P_FRONT = PLAYER_BASE_X + 55;
export const E_FRONT = ENEMY_BASE_X - 55;
export const PLAYER_BASE_HP = 4000;
export const MAX_WALLET = 8;
export const MAX_UNITS = 45;

export const walletRate = (lv: number) => 9 + 4.5 * (lv - 1);
export const walletMax = (lv: number) => 450 + 300 * (lv - 1);
export const walletCost = (lv: number) => 70 * lv;
export const cannonChargeTime = (lv: number) => Math.max(22, 42 - 2 * (lv - 1));

export interface TeamEntry {
  ponyId: number;
  hp: number;
  atk: number;
  cost: number;
  cdSec: number;
  speed: number;
  range: number;
  atkCd: number;
  kb: number;
  area: boolean;
}

export type UState = "move" | "wind" | "rec" | "kb" | "die";

export interface Unit {
  id: number;
  side: "p" | "e";
  x: number;
  lane: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  range: number;
  atkCd: number;
  windup: number;
  kbCount: number;
  nextKbHp: number;
  area: boolean;
  state: UState;
  t: number;
  kbVx: number;
  ponyId: number;
  enemy?: EnemyDef;
  scale: number;
  money: number;
  hover: number;
  flash: number;
  age: number;
}

export interface Effect {
  id: number;
  type: "dmg" | "spark" | "bolt" | "cannon" | "fire" | "heart";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  text?: string;
  age: number;
  life: number;
  color?: string;
  big?: boolean;
}

export interface Slot {
  entry: TeamEntry | null;
  cd: number;
}

export interface Battle {
  stage: StageDef;
  diff: number;
  time: number;
  money: number;
  walletLv: number;
  cannonLv: number;
  cannonCharge: number; // 0..1
  pBaseHp: number;
  eBaseHp: number;
  eBaseMax: number;
  units: Unit[];
  effects: Effect[];
  slots: Slot[];
  nextAt: number[];
  spawned: number[];
  trigDone: boolean[];
  pending: { at: number; type: string }[];
  result: null | "win" | "lose";
  endT: number;
  nextId: number;
  kills: number;
  pBaseFlash: number;
  eBaseFlash: number;
  shake: number;
}

export function createBattle(stage: StageDef, diff: number, team: (TeamEntry | null)[], cannonLv: number): Battle {
  const d = DIFFICULTIES[diff];
  const eMax = Math.round(stage.baseHp * d.base);
  return {
    stage,
    diff,
    time: 0,
    money: 100,
    walletLv: 1,
    cannonLv,
    cannonCharge: 0,
    pBaseHp: PLAYER_BASE_HP,
    eBaseHp: eMax,
    eBaseMax: eMax,
    units: [],
    effects: [],
    slots: Array.from({ length: 10 }, (_, i) => ({ entry: team[i] ?? null, cd: 0 })),
    nextAt: stage.spawns.map((s) => s.first),
    spawned: stage.spawns.map(() => 0),
    trigDone: stage.triggers.map(() => false),
    pending: [],
    result: null,
    endT: 0,
    nextId: 1,
    kills: 0,
    pBaseFlash: 0,
    eBaseFlash: 0,
    shake: 0,
  };
}

function fx(b: Battle, e: Omit<Effect, "id" | "age">) {
  if (b.effects.length > 80) b.effects.shift();
  b.effects.push({ ...e, id: b.nextId++, age: 0 });
}

function spawnEnemy(b: Battle, type: string) {
  const def = ENEMIES[type];
  if (!def) return;
  const d = DIFFICULTIES[b.diff];
  const hp = Math.round(def.hp * b.stage.hpMul * d.hp);
  const atk = Math.round(def.atk * b.stage.atkMul * d.atk);
  b.units.push({
    id: b.nextId++,
    side: "e",
    x: ENEMY_BASE_X - 30,
    lane: Math.random() * 26,
    hp,
    maxHp: hp,
    atk,
    speed: def.speed,
    range: def.range,
    atkCd: def.atkCd,
    windup: def.windup,
    kbCount: def.kb,
    nextKbHp: (hp * (def.kb - 1)) / def.kb,
    area: def.area,
    state: "move",
    t: 0,
    kbVx: 0,
    ponyId: -1,
    enemy: def,
    scale: def.scale,
    money: Math.round(def.money * (0.8 + b.stage.num * 0.05) * d.coin),
    hover: def.hover,
    flash: 0,
    age: 0,
  });
}

export function deploy(b: Battle, slotIdx: number): boolean {
  if (b.result) return false;
  const s = b.slots[slotIdx];
  if (!s || !s.entry || s.cd > 0) return false;
  const e = s.entry;
  if (b.money < e.cost) return false;
  if (b.units.filter((u) => u.side === "p" && u.state !== "die").length >= MAX_UNITS) return false;
  b.money -= e.cost;
  s.cd = e.cdSec;
  b.units.push({
    id: b.nextId++,
    side: "p",
    x: PLAYER_BASE_X + 25,
    lane: Math.random() * 26,
    hp: e.hp,
    maxHp: e.hp,
    atk: e.atk,
    speed: e.speed,
    range: e.range,
    atkCd: e.atkCd,
    windup: Math.min(0.4, e.atkCd * 0.4),
    kbCount: e.kb,
    nextKbHp: (e.hp * (e.kb - 1)) / e.kb,
    area: e.area,
    state: "move",
    t: 0,
    kbVx: 0,
    ponyId: e.ponyId,
    scale: 0.52,
    money: 0,
    hover: 0,
    flash: 0,
    age: 0,
  });
  return true;
}

export function upgradeWallet(b: Battle): boolean {
  if (b.result || b.walletLv >= MAX_WALLET) return false;
  const c = walletCost(b.walletLv);
  if (b.money < c) return false;
  b.money -= c;
  b.walletLv++;
  return true;
}

export function cannonReady(b: Battle) {
  return b.cannonCharge >= 1;
}

export function fireCannon(b: Battle): boolean {
  if (b.result || b.cannonCharge < 1) return false;
  b.cannonCharge = 0;
  const dmg = (320 + 150 * (b.cannonLv - 1)) * (0.5 + 0.5 * b.stage.hpMul);
  fx(b, { type: "cannon", x: PLAYER_BASE_X + 40, y: 0, life: 1.1 });
  b.shake = 0.5;
  for (const u of b.units) {
    if (u.side === "e" && u.state !== "die") {
      hurt(b, u, dmg, true);
    }
  }
  return true;
}

function startKb(u: Unit) {
  u.state = "kb";
  u.t = 0;
  u.kbVx = u.side === "p" ? -240 : 240;
}

function hurt(b: Battle, u: Unit, dmg: number, forceKb = false) {
  if (u.state === "die") return;
  dmg = Math.max(1, Math.round(dmg));
  u.hp -= dmg;
  u.flash = 0.15;
  fx(b, { type: "dmg", x: u.x, y: -(u.scale * 120 + u.hover), text: String(dmg), life: 0.7, color: u.side === "e" ? "#fff" : "#ff8aa8" });
  if (u.hp <= 0) {
    u.hp = 0;
    u.state = "die";
    u.t = 0;
    if (u.side === "e") {
      b.money = Math.min(walletMax(b.walletLv), b.money + u.money);
      b.kills++;
    }
    return;
  }
  if (u.hp <= u.nextKbHp || forceKb) {
    while (u.nextKbHp > 0 && u.hp <= u.nextKbHp) u.nextKbHp -= u.maxHp / u.kbCount;
    if (u.nextKbHp < 0) u.nextKbHp = 0;
    startKb(u);
  }
}

function hurtBase(b: Battle, side: "p" | "e", dmg: number) {
  dmg = Math.max(1, Math.round(dmg));
  if (side === "p") {
    b.pBaseHp = Math.max(0, b.pBaseHp - dmg);
    b.pBaseFlash = 0.2;
    fx(b, { type: "dmg", x: PLAYER_BASE_X + 20, y: -150, text: String(dmg), life: 0.7, color: "#ff8aa8" });
  } else {
    b.eBaseHp = Math.max(0, b.eBaseHp - dmg);
    b.eBaseFlash = 0.2;
    fx(b, { type: "dmg", x: ENEMY_BASE_X - 20, y: -150, text: String(dmg), life: 0.7, color: "#fff" });
  }
}

// 목표 탐색: 가장 가까운 적 유닛 또는 기지
function findTarget(b: Battle, u: Unit): { unit?: Unit; base?: boolean; dist: number } | null {
  const dir = u.side === "p" ? 1 : -1;
  let best: Unit | undefined;
  let bd = Infinity;
  for (const t of b.units) {
    if (t.side === u.side || t.state === "die") continue;
    const d = (t.x - u.x) * dir;
    if (d >= -25 && d <= u.range && d < bd) {
      bd = d;
      best = t;
    }
  }
  const front = u.side === "p" ? E_FRONT : P_FRONT;
  const baseD = (front - u.x) * dir;
  if (baseD <= u.range && baseD < bd) return { base: true, dist: baseD };
  if (best) return { unit: best, dist: bd };
  return null;
}

function doHit(b: Battle, u: Unit) {
  const dir = u.side === "p" ? 1 : -1;
  const ty = -(u.scale * 55 + u.hover);
  const tgt = findTarget(b, u);
  if (!tgt) return;
  const ranged = u.range >= 90;
  if (!u.area) {
    if (tgt.base) {
      hurtBase(b, u.side === "p" ? "e" : "p", u.atk);
      const bx = u.side === "p" ? E_FRONT : P_FRONT;
      fx(b, { type: ranged ? "bolt" : "spark", x: u.x, y: ty, x2: bx, y2: -60, life: 0.25, color: u.side === "p" ? "#ffd1f0" : "#ff6a6a" });
    } else if (tgt.unit) {
      const t = tgt.unit;
      fx(b, { type: ranged ? "bolt" : "spark", x: u.x, y: ty, x2: t.x, y2: -(t.scale * 55 + t.hover), life: ranged ? 0.25 : 0.2, color: u.side === "p" ? "#ffd1f0" : "#ff6a6a" });
      hurt(b, t, u.atk);
    }
    return;
  }
  // 광역
  const front = u.side === "p" ? E_FRONT : P_FRONT;
  let hitAny = false;
  const targets = b.units.filter((t) => {
    if (t.side === u.side || t.state === "die") return false;
    const d = (t.x - u.x) * dir;
    return d >= -25 && d <= u.range;
  });
  for (const t of targets) {
    hurt(b, t, u.atk);
    hitAny = true;
  }
  if ((front - u.x) * dir <= u.range) {
    hurtBase(b, u.side === "p" ? "e" : "p", u.atk);
    hitAny = true;
  }
  if (hitAny) {
    fx(b, { type: u.side === "e" && u.enemy?.kind === "dragon" ? "fire" : "heart", x: u.x, y: ty, x2: u.x + dir * u.range, y2: ty, life: 0.45, color: u.side === "p" ? "#ff9ad5" : "#ff7a3c" });
  }
}

export function stepBattle(b: Battle, dt: number) {
  b.time += dt;
  // 이펙트
  for (const e of b.effects) e.age += dt;
  b.effects = b.effects.filter((e) => e.age < e.life);
  if (b.pBaseFlash > 0) b.pBaseFlash -= dt;
  if (b.eBaseFlash > 0) b.eBaseFlash -= dt;
  if (b.shake > 0) b.shake -= dt;

  if (b.result) {
    b.endT += dt;
    for (const u of b.units) {
      if (u.state === "die") u.t += dt;
    }
    b.units = b.units.filter((u) => !(u.state === "die" && u.t >= 0.5));
    return;
  }

  // 재화
  b.money = Math.min(walletMax(b.walletLv), b.money + walletRate(b.walletLv) * dt);
  if (b.cannonCharge < 1) b.cannonCharge = Math.min(1, b.cannonCharge + dt / cannonChargeTime(b.cannonLv));
  for (const s of b.slots) if (s.cd > 0) s.cd = Math.max(0, s.cd - dt);

  // 적 스폰
  const aliveEnemies = b.units.filter((u) => u.side === "e" && u.state !== "die");
  b.stage.spawns.forEach((r, i) => {
    if (b.time >= b.nextAt[i] && b.spawned[i] < r.total) {
      const cnt = aliveEnemies.filter((u) => u.enemy?.id === r.type).length;
      if (cnt < r.maxAlive && aliveEnemies.length < 40) {
        spawnEnemy(b, r.type);
        b.spawned[i]++;
        b.nextAt[i] = b.time + r.every * (0.85 + Math.random() * 0.3);
      } else {
        b.nextAt[i] = b.time + 1;
      }
    }
  });
  const hpPct = b.eBaseHp / b.eBaseMax;
  b.stage.triggers.forEach((t, i) => {
    if (!b.trigDone[i] && hpPct <= t.hpPct) {
      b.trigDone[i] = true;
      for (let k = 0; k < t.count; k++) b.pending.push({ at: b.time + 0.5 + k * 0.7, type: t.type });
    }
  });
  if (b.pending.length) {
    const rest: typeof b.pending = [];
    for (const p of b.pending) {
      if (p.at <= b.time) spawnEnemy(b, p.type);
      else rest.push(p);
    }
    b.pending = rest;
  }

  // 유닛 갱신
  for (const u of b.units) {
    u.age += dt;
    if (u.flash > 0) u.flash -= dt;
    const dir = u.side === "p" ? 1 : -1;
    switch (u.state) {
      case "move": {
        const tgt = findTarget(b, u);
        if (tgt) {
          u.state = "wind";
          u.t = 0;
        } else {
          u.x += dir * u.speed * dt;
          if (u.side === "p" && u.x > E_FRONT - 6) u.x = E_FRONT - 6;
          if (u.side === "e" && u.x < P_FRONT + 6) u.x = P_FRONT + 6;
        }
        break;
      }
      case "wind":
        u.t += dt;
        if (u.t >= u.windup) {
          doHit(b, u);
          u.state = u.state === "wind" ? "rec" : u.state;
          u.t = 0;
        }
        break;
      case "rec":
        u.t += dt;
        if (u.t >= Math.max(0.05, u.atkCd - u.windup)) {
          u.state = "move";
          u.t = 0;
        }
        break;
      case "kb":
        u.t += dt;
        u.x += u.kbVx * Math.max(0, 1 - u.t / 0.4) * dt;
        u.x = Math.max(PLAYER_BASE_X + 10, Math.min(ENEMY_BASE_X - 10, u.x));
        if (u.t >= 0.4) {
          u.state = "move";
          u.t = 0;
        }
        break;
      case "die":
        u.t += dt;
        break;
    }
  }
  b.units = b.units.filter((u) => !(u.state === "die" && u.t >= 0.5));

  // 승패
  if (b.eBaseHp <= 0) {
    b.result = "win";
    b.endT = 0;
    for (const u of b.units) {
      if (u.side === "e" && u.state !== "die") {
        u.state = "die";
        u.t = 0;
      }
    }
  } else if (b.pBaseHp <= 0) {
    b.result = "lose";
    b.endT = 0;
  }
}
