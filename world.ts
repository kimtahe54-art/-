// 적 · 스테이지 · 난이도 정의

export type EnemyKind = "slime" | "bat" | "badpony" | "ghost" | "golem" | "dragon";

export interface EnemyDef {
  id: string;
  name: string;
  kind: EnemyKind;
  color?: string;
  crown?: boolean;
  wings?: boolean;
  hp: number;
  atk: number;
  speed: number;
  range: number;
  atkCd: number;
  windup: number;
  kb: number;
  area: boolean;
  money: number;
  scale: number;
  hover: number;
  boss?: boolean;
  desc: string;
}

const E = (d: EnemyDef) => d;
export const ENEMIES: Record<string, EnemyDef> = {
  slimeG: E({ id: "slimeG", name: "초록 슬라임", kind: "slime", color: "#7fe08a", hp: 170, atk: 10, speed: 22, range: 32, atkCd: 1.3, windup: 0.4, kb: 2, area: false, money: 14, scale: 0.55, hover: 0, desc: "말랑말랑 초보 몬스터" }),
  slimeB: E({ id: "slimeB", name: "파랑 슬라임", kind: "slime", color: "#6fc3ff", hp: 230, atk: 13, speed: 26, range: 32, atkCd: 1.2, windup: 0.4, kb: 2, area: false, money: 18, scale: 0.58, hover: 0, desc: "조금 더 단단한 슬라임" }),
  slimeR: E({ id: "slimeR", name: "빨강 슬라임", kind: "slime", color: "#ff7a8a", hp: 300, atk: 20, speed: 30, range: 34, atkCd: 1.1, windup: 0.35, kb: 3, area: false, money: 24, scale: 0.62, hover: 0, desc: "화가 난 뜨거운 슬라임" }),
  bat: E({ id: "bat", name: "밤박쥐", kind: "bat", hp: 130, atk: 15, speed: 62, range: 30, atkCd: 1.0, windup: 0.3, kb: 2, area: false, money: 16, scale: 0.52, hover: 22, desc: "아주 빠른 박쥐" }),
  badpony: E({ id: "badpony", name: "나쁜 포니", kind: "badpony", hp: 380, atk: 26, speed: 32, range: 42, atkCd: 1.4, windup: 0.45, kb: 3, area: false, money: 28, scale: 0.6, hover: 0, desc: "심술궂은 어둠의 포니" }),
  ghost: E({ id: "ghost", name: "깜짝 유령", kind: "ghost", hp: 430, atk: 30, speed: 20, range: 75, atkCd: 1.8, windup: 0.6, kb: 2, area: false, money: 32, scale: 0.58, hover: 14, desc: "멀리서 놀라게 해요" }),
  golem: E({ id: "golem", name: "바위 골렘", kind: "golem", hp: 1500, atk: 48, speed: 12, range: 48, atkCd: 2.4, windup: 0.9, kb: 1, area: false, money: 60, scale: 0.78, hover: 0, desc: "엄청 단단한 거인" }),
  dragonBaby: E({ id: "dragonBaby", name: "아기 드래곤", kind: "dragon", color: "#8be08a", hp: 750, atk: 52, speed: 26, range: 95, atkCd: 2.2, windup: 0.7, kb: 3, area: true, money: 45, scale: 0.7, hover: 0, desc: "불을 뿜는 꼬마 드래곤" }),
  slimeKing: E({ id: "slimeKing", name: "왕슬라임", kind: "slime", color: "#5fd0a0", crown: true, hp: 4200, atk: 40, speed: 14, range: 48, atkCd: 2.0, windup: 0.7, kb: 4, area: true, money: 300, scale: 1.15, hover: 0, boss: true, desc: "초원의 거대한 보스" }),
  badChief: E({ id: "badChief", name: "어둠 포니 대장", kind: "badpony", color: "#4a2a6a", crown: true, hp: 7500, atk: 85, speed: 20, range: 60, atkCd: 1.8, windup: 0.6, kb: 4, area: true, money: 500, scale: 1.05, hover: 0, boss: true, desc: "나쁜 포니들의 우두머리" }),
  dragonFire: E({ id: "dragonFire", name: "화염 드래곤", kind: "dragon", color: "#ff6b5a", hp: 12000, atk: 130, speed: 16, range: 150, atkCd: 2.4, windup: 0.8, kb: 4, area: true, money: 700, scale: 1.2, hover: 0, boss: true, desc: "용암 동굴의 지배자" }),
  ghostKing: E({ id: "ghostKing", name: "유령왕", kind: "ghost", crown: true, hp: 15000, atk: 150, speed: 14, range: 160, atkCd: 2.6, windup: 0.8, kb: 4, area: true, money: 900, scale: 1.2, hover: 12, boss: true, desc: "유령의 성을 다스리는 왕" }),
  darkAlicorn: E({ id: "darkAlicorn", name: "다크 알리콘", kind: "badpony", color: "#2a1a4a", wings: true, crown: true, hp: 32000, atk: 210, speed: 18, range: 190, atkCd: 2.4, windup: 0.8, kb: 5, area: true, money: 2000, scale: 1.3, hover: 0, boss: true, desc: "암흑의 성에 군림하는 마지막 보스" }),
};

export const DIFFICULTIES = [
  { name: "쉬움", desc: "느긋하게 즐겨요", hp: 0.6, atk: 0.6, base: 0.6, coin: 0.7, crystal: 1, rainbow: 0, color: "#6fd68a" },
  { name: "보통", desc: "기본 난이도", hp: 1, atk: 1, base: 1, coin: 1, crystal: 3, rainbow: 0, color: "#4da6ff" },
  { name: "어려움", desc: "강한 적들이 몰려와요", hp: 1.6, atk: 1.5, base: 1.4, coin: 1.6, crystal: 5, rainbow: 1, color: "#ff9a3c" },
  { name: "악몽", desc: "전설의 도전자용", hp: 2.6, atk: 2.2, base: 1.9, coin: 2.5, crystal: 8, rainbow: 2, color: "#e8465e" },
];

export interface WorldTheme {
  name: string;
  skyTop: string;
  skyBot: string;
  hill1: string;
  hill2: string;
  ground: string;
  groundTop: string;
  deco: "cloud" | "forest" | "volcano" | "castle" | "dark";
}

export const WORLDS: WorldTheme[] = [
  { name: "무지개 초원", skyTop: "#8fd8ff", skyBot: "#fff1d2", hill1: "#b9f0a8", hill2: "#8fe0a0", ground: "#74cf7a", groundTop: "#9be88f", deco: "cloud" },
  { name: "속삭이는 숲", skyTop: "#3d5a8a", skyBot: "#a8d6c0", hill1: "#3f8f6a", hill2: "#2c6f58", ground: "#2e6b4a", groundTop: "#4a9a68", deco: "forest" },
  { name: "불꽃 화산", skyTop: "#ff9a6a", skyBot: "#ffe0a0", hill1: "#b0524a", hill2: "#8a3a3a", ground: "#7a3b32", groundTop: "#b8584a", deco: "volcano" },
  { name: "유령의 성", skyTop: "#4a3a8a", skyBot: "#c8a8e8", hill1: "#6a5a9a", hill2: "#4e4580", ground: "#4a4078", groundTop: "#6c5eaa", deco: "castle" },
  { name: "암흑의 성", skyTop: "#1a1030", skyBot: "#5a2a6a", hill1: "#3a2450", hill2: "#2a1a3c", ground: "#2a1f3a", groundTop: "#44305c", deco: "dark" },
];

export interface SpawnRule {
  type: string;
  first: number;
  every: number;
  maxAlive: number;
  total: number;
}
export interface Trigger {
  hpPct: number;
  type: string;
  count: number;
}
export interface StageDef {
  num: number; // 1-based
  world: number;
  idx: number;
  name: string;
  boss: boolean;
  baseHp: number;
  spawns: SpawnRule[];
  triggers: Trigger[];
  hpMul: number;
  atkMul: number;
  coin: number;
}

const POOLS: string[][] = [
  ["slimeG", "slimeB", "bat", "badpony"],
  ["badpony", "slimeR", "bat", "ghost"],
  ["dragonBaby", "slimeR", "golem", "badpony"],
  ["ghost", "bat", "badpony", "golem", "dragonBaby"],
  ["badpony", "ghost", "dragonBaby", "golem", "slimeR", "bat"],
];
const BOSSES = ["slimeKing", "badChief", "dragonFire", "ghostKing", "darkAlicorn"];
const STAGE_NAMES = [
  ["첫 걸음", "슬라임 마을", "박쥐 언덕", "심술 포니", "꽃밭 전투", "왕슬라임 출현"],
  ["숲 입구", "그림자 길", "붉은 슬라임", "속삭이는 나무", "유령 오솔길", "어둠 포니 대장"],
  ["용암 계곡", "뜨거운 바위", "골렘 광산", "화염 폭포", "불꽃 둥지", "화염 드래곤"],
  ["안개 정문", "떠도는 영혼", "달빛 회랑", "박쥐 탑", "골렘 지하실", "유령왕의 방"],
  ["암흑 성문", "검은 번개", "끝없는 계단", "악몽의 정원", "왕좌 앞", "다크 알리콘"],
];

function makeStage(world: number, idx: number): StageDef {
  const s = world * 6 + idx;
  const pool = POOLS[world];
  const boss = idx === 5;
  const used = Math.min(pool.length, 2 + Math.floor(idx / 2) + (world >= 3 ? 1 : 0));
  const spawns: SpawnRule[] = [];
  for (let k = 0; k < used; k++) {
    const strong = pool[k] === "golem" || pool[k] === "dragonBaby";
    spawns.push({
      type: pool[k],
      first: 2 + k * 5,
      every: Math.max(strong ? 14 : 5, (strong ? 24 : 12) - idx - k - Math.floor(world / 2)),
      maxAlive: strong ? 2 + Math.floor(idx / 3) : 3 + Math.floor(idx / 2),
      total: 999,
    });
  }
  const triggers: Trigger[] = [];
  const last = pool[used - 1];
  triggers.push({ hpPct: 0.7, type: pool[Math.min(1, used - 1)], count: 3 + Math.floor(idx / 2) });
  triggers.push({ hpPct: 0.4, type: last, count: 4 + Math.floor(idx / 2) });
  if (boss) {
    triggers.push({ hpPct: 0.999, type: BOSSES[world], count: 1 });
    triggers.push({ hpPct: 0.5, type: pool[0], count: 6 });
  } else if (idx >= 3) {
    triggers.push({ hpPct: 0.2, type: pool[used - 1], count: 5 });
  }
  return {
    num: s + 1,
    world,
    idx,
    name: STAGE_NAMES[world][idx],
    boss,
    baseHp: 2500 + 900 * s,
    spawns,
    triggers,
    hpMul: 1 + 0.16 * s,
    atkMul: 1 + 0.12 * s,
    coin: 120 + 60 * s,
  };
}

export const STAGES: StageDef[] = [];
for (let w = 0; w < 5; w++) for (let i = 0; i < 6; i++) STAGES.push(makeStage(w, i));
export const TOTAL_STAGES = STAGES.length;
