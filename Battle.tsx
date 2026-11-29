import { useEffect, useMemo, useRef, useState } from "react";
import {
  Battle,
  createBattle,
  deploy,
  ENEMY_BASE_X,
  Effect,
  FIELD_W,
  fireCannon,
  PLAYER_BASE_HP,
  PLAYER_BASE_X,
  stepBattle,
  TeamEntry,
  Unit,
  upgradeWallet,
  walletCost,
  walletMax,
  walletRate,
  MAX_WALLET,
} from "../game/engine";
import { calcStats, PONIES } from "../game/ponyData";
import { DIFFICULTIES, STAGES, WORLDS } from "../game/world";
import { calcRewards, Rewards } from "../game/rewards";
import { sfx } from "../game/audio";
import { EnemyBody } from "../art/EnemyArt";
import { PonyBody, PonySvg, heartPath, starPath } from "../art/PonyArt";
import { EnemyBase, FarLayer, Ground, GROUND_Y, PlayerBase, Sky, VIEW_H, VIEW_W } from "../art/Scene";
import { CannonIcon, CoinIcon, WalletIcon } from "../art/Icons";
import { Btn, Modal, useGame } from "./common";

const STEP = 1 / 60;

function UnitView({ u }: { u: Unit }) {
  const s = u.scale;
  const bob = u.hover > 0 ? Math.sin(u.age * 6 + u.id) * 4 : 0;
  const y = GROUND_Y + 10 + u.lane - u.hover + bob;
  const dir = u.side === "p" ? 1 : -1;
  let cls = "u-idle";
  if (u.state === "move") cls = "u-walk";
  else if (u.state === "wind") cls = "u-wind";
  else if (u.state === "kb") cls = "u-kb";
  if (u.flash > 0) cls += " u-flash";
  const dieP = u.state === "die" ? Math.min(1, u.t / 0.5) : 0;
  const showHp = u.hp < u.maxHp && u.state !== "die";
  return (
    <g transform={`translate(${u.x - 100 * s} ${y - 196 * s}) scale(${s})`} opacity={1 - dieP}>
      <g className={`u ${cls}`} style={{ ["--dir" as string]: dir } as React.CSSProperties}>
        <g transform={u.state === "die" ? `translate(100 196) scale(${1 + dieP * 0.2} ${1 - dieP * 0.6}) translate(-100 -196)` : undefined}>
          {u.enemy ? <EnemyBody def={u.enemy} /> : <PonyBody pony={PONIES[u.ponyId]} />}
        </g>
      </g>
      {showHp && (
        <g transform={`translate(${100 - 45} ${u.enemy?.boss ? 4 : 18 - (u.enemy ? 0 : 0)})`}>
          <rect width="90" height="9" rx="4.5" fill="#fff" stroke="#5a3a6a" strokeWidth="2" />
          <rect x="1.5" y="1.5" width={Math.max(0, 87 * (u.hp / u.maxHp))} height="6" rx="3" fill={u.side === "p" ? "#6fe08a" : "#ff6f8d"} />
        </g>
      )}
    </g>
  );
}

function EffectView({ e }: { e: Effect }) {
  const p = Math.min(1, e.age / e.life);
  const gy = GROUND_Y + 12;
  switch (e.type) {
    case "dmg":
      return (
        <text
          x={e.x}
          y={gy + e.y - p * 34}
          textAnchor="middle"
          fontSize={e.big ? 26 : 17}
          fontWeight="bold"
          fill={e.color}
          stroke="#4a2a5a"
          strokeWidth="3.5"
          paintOrder="stroke"
          opacity={1 - p * p}
          style={{ fontFamily: "inherit" }}
        >
          {e.text}
        </text>
      );
    case "spark": {
      const x = e.x2 ?? e.x;
      const y = gy + (e.y2 ?? e.y);
      return <path d={starPath(x, y, 10 + p * 16)} fill={e.color} stroke="#fff" strokeWidth="2" opacity={1 - p} />;
    }
    case "bolt": {
      const x = e.x + ((e.x2 ?? e.x) - e.x) * p;
      const y = gy + e.y + ((e.y2 ?? e.y) - e.y) * p;
      return (
        <g>
          <circle cx={x} cy={y} r="9" fill={e.color} opacity="0.5" />
          <path d={starPath(x, y, 9, 0.5)} fill="#fff" stroke={e.color} strokeWidth="2" />
        </g>
      );
    }
    case "heart":
    case "fire": {
      const x2 = e.x2 ?? e.x;
      return (
        <g opacity={1 - p * p}>
          {[0.2, 0.4, 0.6, 0.8, 1].map((k, i) => {
            const cx = e.x + (x2 - e.x) * Math.min(1, k * (0.4 + p * 0.9));
            const cy = gy + e.y + Math.sin(i * 2 + p * 6) * 6;
            return e.type === "heart" ? (
              <path key={i} d={heartPath(cx, cy, 6 + i)} fill={e.color} stroke="#fff" strokeWidth="1.5" />
            ) : (
              <g key={i}>
                <ellipse cx={cx} cy={cy} rx={9 + i * 2} ry={7 + i * 1.5} fill="#ff6a2a" opacity="0.85" />
                <ellipse cx={cx} cy={cy} rx={5 + i} ry={4 + i} fill="#ffd54a" />
              </g>
            );
          })}
        </g>
      );
    }
    case "cannon": {
      const len = Math.min(FIELD_W, p * 3 * FIELD_W);
      const h = 120 * (1 - p * 0.6);
      return (
        <g opacity={1 - p * p}>
          <defs>
            <linearGradient id="cbeam" x1="0" y1="0" x2="0" y2="1">
              {["#ff6f8d", "#ffc24c", "#ffee6a", "#6fe08a", "#4cc9ff", "#b77dff"].map((c, i) => (
                <stop key={c} offset={i / 5} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
          <rect x={e.x} y={GROUND_Y - h + 20} width={len} height={h} rx={h / 2} fill="url(#cbeam)" opacity="0.85" />
          <rect x={e.x} y={GROUND_Y - h * 0.6 + 20} width={len} height={h * 0.3} rx={h / 6} fill="#fff" opacity="0.6" />
        </g>
      );
    }
  }
}

export function BattleScreen({ stageNum, diff }: { stageNum: number; diff: number }) {
  const { update, getSave, go, toast } = useGame();
  const stage = STAGES[stageNum - 1];
  const world = WORLDS[stage.world];
  const [, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [info, setInfo] = useState<{ res: "win" | "lose"; rw: Rewards } | null>(null);
  const [runId, setRunId] = useState(0);

  const bRef = useRef<Battle | null>(null);
  const camRef = useRef(0);
  const manualRef = useRef(0);
  const dirRef = useRef(0);
  const pausedRef = useRef(false);
  const speedRef = useRef(1);
  const handledRef = useRef(false);
  const seenFx = useRef(0);
  const resSound = useRef(false);
  const dragRef = useRef<{ x: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  pausedRef.current = paused;
  speedRef.current = speed;

  const team = useMemo<(TeamEntry | null)[]>(() => {
    const s = getSave();
    return Array.from({ length: 10 }, (_, i) => {
      const id = s.team[i];
      if (id === null || id === undefined) return null;
      const o = s.owned[id];
      if (!o) return null;
      const p = PONIES[id];
      const st = calcStats(p, o.lv, o.n);
      return {
        ponyId: id,
        hp: st.hp,
        atk: st.atk,
        cost: p.base.cost,
        cdSec: p.base.cdSec,
        speed: p.base.speed,
        range: p.base.range,
        atkCd: p.base.atkCd,
        kb: p.base.kb,
        area: p.base.area,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  // 전투 초기화
  useMemo(() => {
    bRef.current = createBattle(stage, diff, team, getSave().cannonLv);
    camRef.current = 0;
    handledRef.current = false;
    resSound.current = false;
    seenFx.current = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, stageNum, diff]);

  const b = bRef.current!;

  // 메인 루프
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      const bb = bRef.current!;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        acc += dt * speedRef.current;
        let n = 0;
        while (acc >= STEP && n < 10) {
          stepBattle(bb, STEP);
          acc -= STEP;
          n++;
        }
        if (n >= 10) acc = 0;
      }
      // 카메라
      if (dirRef.current !== 0) {
        camRef.current += dirRef.current * 520 * dt;
        manualRef.current = now + 3500;
      }
      if (now > manualRef.current) {
        let front = -1;
        for (const u of bb.units) if (u.side === "p" && u.state !== "die" && u.x > front) front = u.x;
        const target = front < 0 ? 0 : front - 300;
        camRef.current += (target - camRef.current) * Math.min(1, dt * 2.5);
      }
      camRef.current = Math.max(0, Math.min(FIELD_W - VIEW_W, camRef.current));
      // 효과음
      for (const e of bb.effects) {
        if (e.id > seenFx.current) {
          seenFx.current = e.id;
          if (e.type === "spark" || e.type === "bolt" || e.type === "heart" || e.type === "fire") sfx("hit");
          if (e.type === "cannon") sfx("cannon");
        }
      }
      // 결과 처리
      if (bb.result && !resSound.current) {
        resSound.current = true;
        sfx(bb.result === "win" ? "win" : "lose");
      }
      if (bb.result && !handledRef.current && bb.endT > 1.4) {
        handledRef.current = true;
        const won = bb.result === "win";
        const cur = getSave();
        const rw = calcRewards(stage, diff, won, cur.cleared);
        update((s) => ({
          ...s,
          coins: s.coins + rw.coins,
          crystals: s.crystals + rw.crystals,
          rainbow: s.rainbow + rw.rainbow,
          cleared: won ? { ...s.cleared, [`${stage.num}-${diff}`]: 1 } : s.cleared,
          wins: s.wins + (won ? 1 : 0),
          battles: s.battles + 1,
        }));
        setInfo({ res: bb.result, rw });
      }
      setTick((t) => (t + 1) % 1000000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, stageNum, diff]);

  const doDeploy = (i: number) => {
    const ok = deploy(b, i);
    sfx(ok ? "deploy" : "error");
  };
  const doWallet = () => {
    const ok = upgradeWallet(b);
    sfx(ok ? "coin" : "error");
  };
  const doCannon = () => {
    const ok = fireCannon(b);
    if (!ok) sfx("error");
  };

  // 키보드
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") dirRef.current = -1;
      else if (e.key === "ArrowRight") dirRef.current = 1;
      else if (e.key === " " || e.key.toLowerCase() === "c") {
        e.preventDefault();
        fireCannon(bRef.current!);
      } else if (e.key.toLowerCase() === "w") upgradeWallet(bRef.current!);
      else if (e.key.toLowerCase() === "p") setPaused((p) => !p);
      else if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === "0" ? 9 : Number(e.key) - 1;
        if (deploy(bRef.current!, idx)) sfx("deploy");
      }
    };
    const ku = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") dirRef.current = 0;
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const dx = e.clientX - dragRef.current.x;
    dragRef.current.x = e.clientX;
    camRef.current = Math.max(0, Math.min(FIELD_W - VIEW_W, camRef.current - dx / scale));
    manualRef.current = performance.now() + 3500;
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const cam = camRef.current;
  const sx = b.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
  const sy = b.shake > 0 ? (Math.random() - 0.5) * 8 : 0;
  const sorted = [...b.units].sort((a, c) => a.lane - c.lane);
  const d = DIFFICULTIES[diff];
  const pPct = (b.pBaseHp / PLAYER_BASE_HP) * 100;
  const ePct = (b.eBaseHp / b.eBaseMax) * 100;
  const wCost = walletCost(b.walletLv);
  const maxed = b.walletLv >= MAX_WALLET;
  const cannonReady = b.cannonCharge >= 1;
  const fmt = (n: number) => Math.floor(n).toLocaleString();
  const retry = () => {
    setInfo(null);
    setPaused(false);
    setRunId((r) => r + 1);
  };

  return (
    <div className="h-full flex flex-col bg-[#2a1a3c]">
      {/* HUD */}
      <div className="shrink-0 flex items-center gap-2 px-2 py-1.5 bg-white/70">
        <button className="btn !px-3 !py-1 !rounded-xl" style={{ background: "#9a8cff" }} onClick={() => setPaused(true)}>
          Ⅱ
        </button>
        <button className="btn !px-3 !py-1 !rounded-xl" style={{ background: speed === 2 ? "#ff9a3c" : "#7fc8ff" }} onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}>
          ×{speed}
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] sm:text-sm leading-tight truncate text-center">
            {stage.num}. {stage.name} · <span style={{ color: d.color }}>{d.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex-1 h-3 rounded-full bg-white border-2 border-pink-200 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-pink-400 to-rose-300" style={{ width: `${pPct}%` }} />
            </div>
            <span className="text-[10px] w-14 text-center tabular-nums">{fmt(b.pBaseHp)}</span>
            <span className="text-[10px]">VS</span>
            <span className="text-[10px] w-14 text-center tabular-nums">{fmt(b.eBaseHp)}</span>
            <div className="flex-1 h-3 rounded-full bg-white border-2 border-purple-300 overflow-hidden" style={{ direction: "rtl" }}>
              <div className="h-full bg-gradient-to-l from-purple-600 to-fuchsia-500" style={{ width: `${ePct}%` }} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-amber-100 border-2 border-amber-300 px-2.5 py-0.5 text-sm sm:text-base whitespace-nowrap">
          <CoinIcon size={18} />
          <span className="tabular-nums font-bold">
            {fmt(b.money)}/{fmt(walletMax(b.walletLv))}
          </span>
        </div>
      </div>

      {/* 전장 */}
      <div
        ref={boxRef}
        className="relative flex-1 min-h-0 touch-none bg-[#1a1030] flex items-center justify-center overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full h-full block overflow-visible" preserveAspectRatio="xMidYMid meet">
          <Sky w={world} id={stage.world} />
          <g transform={`translate(${-cam * 0.4})`}>
            <FarLayer w={world} />
          </g>
          <g transform={`translate(${-cam + sx} ${sy})`}>
            <Ground w={world} />
            <g transform={`translate(${PLAYER_BASE_X} ${GROUND_Y + 22})`} className={b.pBaseFlash > 0 ? "u-flash" : ""}>
              <PlayerBase />
            </g>
            <g transform={`translate(${ENEMY_BASE_X} ${GROUND_Y + 22})`} className={b.eBaseFlash > 0 ? "u-flash" : ""}>
              <EnemyBase boss={stage.boss} />
            </g>
            {sorted.map((u) => (
              <UnitView key={u.id} u={u} />
            ))}
            {b.effects.map((e) => (
              <EffectView key={e.id} e={e} />
            ))}
          </g>
        </svg>
        <button
          className="absolute left-1 top-1/2 -translate-y-1/2 h-12 w-8 rounded-xl bg-white/50 text-lg"
          onPointerDown={(e) => {
            e.stopPropagation();
            dirRef.current = -1;
          }}
          onPointerUp={() => (dirRef.current = 0)}
          onPointerLeave={() => (dirRef.current = 0)}
        >
          ◀
        </button>
        <button
          className="absolute right-1 top-1/2 -translate-y-1/2 h-12 w-8 rounded-xl bg-white/50 text-lg"
          onPointerDown={(e) => {
            e.stopPropagation();
            dirRef.current = 1;
          }}
          onPointerUp={() => (dirRef.current = 0)}
          onPointerLeave={() => (dirRef.current = 0)}
        >
          ▶
        </button>
        {b.time < 4 && (
          <div className="absolute top-3 inset-x-0 text-center text-white text-xl sm:text-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,.6)] anim-fade-up pointer-events-none">
            {stage.boss ? "보스 스테이지!" : "출격 준비!"} 포니를 눌러 출격시키세요
          </div>
        )}
      </div>

      {/* 하단 조작부 */}
      <div className="shrink-0 bg-gradient-to-b from-pink-100 to-violet-100 p-1.5 sm:p-2 flex gap-1.5 sm:gap-2 border-t-4 border-white">
        <div className="grid grid-cols-5 gap-1 sm:gap-1.5 flex-1 min-w-0">
          {b.slots.map((s, i) => {
            const e = s.entry;
            if (!e) return <div key={i} className="rounded-xl border-2 border-dashed border-violet-200 bg-white/40 h-[58px] sm:h-[72px]" />;
            const poor = b.money < e.cost;
            const cdp = s.cd > 0 ? (s.cd / e.cdSec) * 100 : 0;
            return (
              <button
                key={i}
                onClick={() => doDeploy(i)}
                className={`relative overflow-hidden rounded-xl border-[3px] bg-white h-[58px] sm:h-[72px] active:scale-95 transition-transform ${poor || s.cd > 0 ? "border-slate-300" : "border-pink-400"}`}
              >
                <PonySvg pony={PONIES[e.ponyId]} viewBox="26 6 148 130" className="absolute inset-x-0 top-0 h-[42px] sm:h-[54px] w-full" />
                <div className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-0.5 text-[11px] sm:text-xs leading-4 ${poor ? "bg-slate-300 text-slate-500" : "bg-amber-300 text-amber-900"}`}>
                  <CoinIcon size={11} />
                  {e.cost}
                </div>
                {cdp > 0 && <div className="absolute inset-x-0 bottom-0 bg-slate-900/45" style={{ height: `${cdp}%` }} />}
                {poor && cdp === 0 && <div className="absolute inset-0 bg-slate-500/25" />}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-1.5 w-[104px] sm:w-32 shrink-0">
          <button
            onClick={doWallet}
            disabled={maxed}
            className="btn !p-1 !rounded-xl flex items-center justify-center gap-1 text-xs sm:text-sm leading-tight flex-1"
            style={{ background: !maxed && b.money >= wCost ? "linear-gradient(180deg,#6fe08a,#3fb86a)" : "linear-gradient(180deg,#a8c8b4,#8aaa98)" }}
          >
            <WalletIcon size={18} />
            <span className="text-left">
              지갑 Lv{b.walletLv}
              <br />
              {maxed ? "MAX" : `${wCost}원`}
              <span className="block text-[9px] opacity-90">+{walletRate(b.walletLv).toFixed(0)}/초</span>
            </span>
          </button>
          <button
            onClick={doCannon}
            className={`btn !p-1 !rounded-xl flex items-center justify-center gap-1 text-xs sm:text-sm flex-1 overflow-hidden ${cannonReady ? "anim-shine" : ""}`}
            style={{ background: cannonReady ? "linear-gradient(90deg,#ff6f8d,#ffc24c,#6fe08a,#4cb8ff,#b77dff)" : "linear-gradient(180deg,#b8a8d8,#9888c0)" }}
          >
            <CannonIcon size={24} />
            <span>{cannonReady ? "발사!" : `${Math.floor(b.cannonCharge * 100)}%`}</span>
            {!cannonReady && <div className="absolute left-0 bottom-0 h-1.5 bg-white/80" style={{ width: `${b.cannonCharge * 100}%` }} />}
          </button>
        </div>
      </div>

      {paused && !info && (
        <Modal>
          <h2 className="text-2xl text-center rainbow-text mb-3">일시정지</h2>
          <div className="flex flex-col gap-2">
            <Btn onClick={() => setPaused(false)} color="#4cc98a">계속하기</Btn>
            <Btn onClick={retry} color="#ffa24c">다시 시작</Btn>
            <Btn onClick={() => go({ name: "stages" })} color="#9a8cff">스테이지 선택으로</Btn>
          </div>
        </Modal>
      )}

      {info && (
        <Modal>
          <div className="text-center">
            <h2 className={`text-3xl mb-1 ${info.res === "win" ? "rainbow-text" : "text-slate-500"}`}>{info.res === "win" ? "승리!" : "패배..."}</h2>
            <p className="text-sm text-slate-500 mb-3">
              {info.res === "win" ? `${stage.name} 클리어! (${d.name})` : "포니들을 더 강화하고 다시 도전해요!"}
            </p>
            <div className="flex justify-center gap-2 flex-wrap mb-4">
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-3 py-2 flex items-center gap-1">
                <CoinIcon size={22} /> +{info.rw.coins.toLocaleString()}
              </div>
              {info.rw.crystals > 0 && (
                <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 px-3 py-2 flex items-center gap-1">
                  크리스탈 +{info.rw.crystals}
                </div>
              )}
              {info.rw.rainbow > 0 && <div className="rounded-2xl bg-fuchsia-50 border-2 border-fuchsia-200 px-3 py-2">무지개 크리스탈 +{info.rw.rainbow}</div>}
            </div>
            {info.rw.first && info.res === "win" && <p className="text-pink-500 mb-3 anim-bob">첫 클리어 보너스!</p>}
            <div className="flex flex-col gap-2">
              {info.res === "win" && stage.num < STAGES.length && (
                <Btn
                  onClick={() => {
                    toast("다음 스테이지로!");
                    go({ name: "battle", stage: stage.num + 1, diff });
                  }}
                  color="#4cc98a"
                >
                  다음 스테이지
                </Btn>
              )}
              <Btn onClick={retry} color="#ffa24c">다시 하기</Btn>
              <Btn onClick={() => go({ name: "stages" })} color="#9a8cff">스테이지 선택</Btn>
              <Btn onClick={() => go({ name: "team" })} color="#ff7ab8">포니 강화하러 가기</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
