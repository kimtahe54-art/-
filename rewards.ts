import { DIFFICULTIES, StageDef } from "./world";

export interface Rewards {
  coins: number;
  crystals: number;
  rainbow: number;
  first: boolean;
}

export function calcRewards(stage: StageDef, diff: number, won: boolean, cleared: Record<string, 1>): Rewards {
  const d = DIFFICULTIES[diff];
  if (!won) return { coins: Math.round(stage.coin * 0.1), crystals: 0, rainbow: 0, first: false };
  const first = !cleared[`${stage.num}-${diff}`];
  const coins = Math.round(stage.coin * d.coin * (first ? 1.5 : 1));
  if (!first) return { coins, crystals: 0, rainbow: 0, first };
  const crystals = d.crystal + (stage.boss ? 2 : 0);
  const rainbow = stage.boss ? [1, 1, 2, 3][diff] : diff === 3 ? 1 : 0;
  return { coins, crystals, rainbow, first };
}

export function isUnlocked(stageNum: number, cleared: Record<string, 1>) {
  if (stageNum <= 1) return true;
  return [0, 1, 2, 3].some((d) => cleared[`${stageNum - 1}-${d}`]);
}
