import { useState } from "react";
import { PonyDef, PONY_BY_RARITY, RARITY_INFO, CATEGORY_NAMES, RACES } from "../game/ponyData";
import { EXCHANGE_RATE, GACHA_RATES, pullGacha } from "../game/save";
import { PonySvg, starPath, sparklePath } from "../art/PonyArt";
import { CoinIcon, CrystalIcon, RainbowCrystalIcon } from "../art/Icons";
import { Btn, Modal, PonyCard, RarityTag, TopBar, useGame } from "./common";
import { sfx } from "../game/audio";

type Kind = "normal" | "rainbow";
interface Result {
  kind: Kind;
  list: { pony: PonyDef; isNew: boolean; n: number }[];
}

function CrystalBall({ kind, shaking }: { kind: Kind; shaking: boolean }) {
  const rb = kind === "rainbow";
  const stops = rb ? ["#ff6f8d", "#ffc24c", "#6fe08a", "#4cc9ff", "#b77dff"] : ["#e6fbff", "#8fd0ff", "#4a90ff"];
  return (
    <svg viewBox="0 0 240 240" className={`w-52 h-52 sm:w-64 sm:h-64 mx-auto ${shaking ? "anim-shake" : "anim-float"}`}>
      <defs>
        <linearGradient id="gcB" x1="0" y1="0" x2="1" y2="1">
          {stops.map((c, i) => (
            <stop key={c} offset={i / (stops.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id="gcGlow">
          <stop offset="0" stopColor={rb ? "#fff0ff" : "#e0f6ff"} stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="120" r="110" fill="url(#gcGlow)" className="anim-shine" />
      <g className="anim-spin-slow" opacity="0.7">
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d={sparklePath(120 + Math.cos((i * Math.PI) / 4) * 100, 120 + Math.sin((i * Math.PI) / 4) * 100, 9)} fill="#fff" />
        ))}
      </g>
      <path d="M120 24L184 90L120 216L56 90Z" fill="url(#gcB)" stroke={rb ? "#6a3fa8" : "#2a64b8"} strokeWidth="5" strokeLinejoin="round" />
      <path d="M56 90H184M120 24L92 90L120 216L148 90Z" fill="none" stroke="#fff" strokeWidth="3" opacity="0.75" strokeLinejoin="round" />
      <path d="M78 86L108 36" stroke="#fff" strokeWidth="6" opacity="0.7" strokeLinecap="round" />
      <path d={starPath(190, 40, 12)} fill="#fff6a0" stroke="#e0a020" strokeWidth="2" />
    </svg>
  );
}

export function GachaScreen() {
  const { go, update, getSave, toast } = useGame();
  const { save } = useGame();
  const [kind, setKind] = useState<Kind>("normal");
  const [res, setRes] = useState<Result | null>(null);
  const [shaking, setShaking] = useState(false);
  const [info, setInfo] = useState(false);
  const rb = kind === "rainbow";
  const have = rb ? save.rainbow : save.crystals;

  const pull = (count: number) => {
    if (shaking) return;
    const s = getSave();
    const cur = rb ? s.rainbow : s.crystals;
    if (cur < count) {
      sfx("error");
      toast(rb ? "무지개 크리스탈이 부족해요!" : "크리스탈이 부족해요! 스테이지를 클리어하거나 코인으로 교환하세요.");
      return;
    }
    const ponies = pullGacha(kind, count);
    // 신규 여부 계산 (같은 뽑기 내 중복 처리)
    const seen: Record<number, number> = {};
    const list = ponies.map((p) => {
      const base = s.owned[p.id]?.n ?? 0;
      const n = base + (seen[p.id] ?? 0) + 1;
      seen[p.id] = (seen[p.id] ?? 0) + 1;
      return { pony: p, isNew: n === 1, n };
    });
    update((st) => {
      const owned = { ...st.owned };
      for (const p of ponies) {
        const o = owned[p.id];
        owned[p.id] = o ? { ...o, n: o.n + 1 } : { lv: 1, n: 1 };
      }
      return {
        ...st,
        owned,
        pulls: st.pulls + count,
        crystals: rb ? st.crystals : st.crystals - count,
        rainbow: rb ? st.rainbow - count : st.rainbow,
      };
    });
    setShaking(true);
    sfx("gacha");
    setTimeout(() => {
      setShaking(false);
      setRes({ kind, list });
      sfx(list.some((x) => x.pony.rarity >= 3) ? "rare" : "gacha");
    }, 700);
  };

  const exchange = () => {
    if (save.coins < EXCHANGE_RATE) {
      sfx("error");
      toast(`코인이 부족해요 (${EXCHANGE_RATE} 필요)`);
      return;
    }
    update((s) => ({ ...s, coins: s.coins - EXCHANGE_RATE, crystals: s.crystals + 1 }));
    sfx("coin");
  };

  const rates = GACHA_RATES[kind];
  const best = res ? Math.max(...res.list.map((x) => x.pony.rarity)) : 0;

  return (
    <div className="h-full flex flex-col">
      <TopBar title="포니 뽑기" />
      <div className="flex-1 scroll-y px-3 pb-6">
        <div className="max-w-xl mx-auto">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <button
              onClick={() => setKind("normal")}
              className="btn flex items-center justify-center gap-2"
              style={{ background: !rb ? "linear-gradient(135deg,#6fc8ff,#4a90ff)" : "#c9c2dc" }}
            >
              <CrystalIcon size={22} /> 일반 크리스탈
            </button>
            <button
              onClick={() => setKind("rainbow")}
              className="btn flex items-center justify-center gap-2"
              style={{ background: rb ? "linear-gradient(135deg,#ff7ab8,#b77dff)" : "#c9c2dc" }}
            >
              <RainbowCrystalIcon size={22} /> 무지개 크리스탈
            </button>
          </div>
          <div className="panel p-3">
            <CrystalBall kind={kind} shaking={shaking} />
            <p className="text-center text-sm text-violet-500 -mt-2">
              {rb ? "레어 이상 확정! 무지개 · 갤럭시 포니가 3배 잘 나와요" : "처음 시작하기 좋은 일반 뽑기"}
            </p>
            <p className="text-center mt-1">
              보유: {rb ? <RainbowCrystalIcon size={18} className="inline" /> : <CrystalIcon size={18} className="inline" />} <b>{have}</b>개
            </p>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <Btn color={rb ? "#e86fb0" : "#4a90ff"} onClick={() => pull(1)} disabled={shaking} className="!py-3">
                1회 뽑기
                <br />
                <span className="text-xs">크리스탈 1개</span>
              </Btn>
              <Btn color={rb ? "#a56bff" : "#6a6bff"} onClick={() => pull(10)} disabled={shaking} className="!py-3">
                10회 뽑기
                <br />
                <span className="text-xs">크리스탈 10개 · {rb ? "UR 이상" : "SR"} 확정</span>
              </Btn>
            </div>
            <div className="flex gap-2 mt-3">
              <Btn color="#ffa24c" onClick={exchange} className="flex-1 !py-2 text-sm flex items-center justify-center gap-1">
                <CoinIcon size={18} /> {EXCHANGE_RATE} → <CrystalIcon size={18} /> 1개 교환
              </Btn>
              <Btn color="#8aa0c8" onClick={() => setInfo(true)} className="!py-2 text-sm">확률</Btn>
            </div>
          </div>
          <p className="text-center text-xs text-violet-400 mt-3">
            이미 가진 포니가 나오면 ★이 올라가고 능력치가 +5% 상승해요. 총 {PONY_BY_RARITY.reduce((a, b) => a + b.length, 0)}종!
          </p>
          <div className="mt-3 text-center">
            <Btn color="#4cc9a0" onClick={() => go({ name: "team" })}>뽑은 포니 편성하러 가기</Btn>
          </div>
        </div>
      </div>

      {info && (
        <Modal onClose={() => setInfo(false)}>
          <h2 className="text-xl text-center mb-2 rainbow-text">{rb ? "무지개" : "일반"} 크리스탈 확률</h2>
          <div className="grid gap-1.5">
            {rates.map((r, i) =>
              r > 0 ? (
                <div key={i} className="flex items-center justify-between rounded-xl px-3 py-1.5 bg-white/70 border-2" style={{ borderColor: RARITY_INFO[i].color }}>
                  <span style={{ color: RARITY_INFO[i].color }}>{RARITY_INFO[i].name}</span>
                  <span>{r}% · {PONY_BY_RARITY[i].length}종</span>
                </div>
              ) : null
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            종족 {RACES.length}종 × 색상({CATEGORY_NAMES.join(" / ")}) 조합으로 구성된 1500마리가 등장합니다. 같은 희귀도 안에서는 동일 확률이며, 무지개 크리스탈은 무지개·갤럭시 포니의 가중치가 3배입니다.
          </p>
          <div className="mt-3"><Btn color="#9a8cff" onClick={() => setInfo(false)} className="w-full">닫기</Btn></div>
        </Modal>
      )}

      {res && (
        <Modal onClose={() => setRes(null)} wide>
          <div className="relative">
            {best >= 3 && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                <svg viewBox="0 0 100 100" className="w-full h-full opacity-60" preserveAspectRatio="none">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <path key={i} d={sparklePath((i * 37) % 100, (i * 53) % 100, 3 + (i % 3))} fill="#ffe27a" className="anim-shine" style={{ animationDelay: `${(i % 6) * 0.2}s` }} />
                  ))}
                </svg>
              </div>
            )}
            <h2 className="text-2xl text-center rainbow-text mb-3 relative">{best >= 4 ? "레전드 등장!!" : best >= 3 ? "대박! 울트라 레어!" : "뽑기 결과"}</h2>
            {res.list.length === 1 ? (
              <div className="text-center relative">
                <div className="w-56 mx-auto anim-pop" style={{ filter: `drop-shadow(0 0 14px ${RARITY_INFO[res.list[0].pony.rarity].glow})` }}>
                  <PonySvg pony={res.list[0].pony} className="w-full h-auto" />
                </div>
                <div className="text-xl">{res.list[0].pony.name}</div>
                <div className="flex justify-center gap-2 items-center mt-1">
                  <RarityTag r={res.list[0].pony.rarity} />
                  <span className="text-sm text-slate-500">No.{String(res.list[0].pony.no).padStart(4, "0")}</span>
                  {res.list[0].isNew ? <span className="rounded-full bg-pink-500 text-white px-2 text-sm">NEW!</span> : <span className="rounded-full bg-amber-300 px-2 text-sm">중복 ★{res.list[0].n}</span>}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 relative">
                {res.list.map((x, i) => (
                  <div key={i} className="anim-pop relative" style={{ animationDelay: `${i * 0.12}s` }}>
                    <PonyCard pony={x.pony} mark={x.isNew ? "NEW!" : `★${x.n}`} />
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 mt-4 relative">
              <Btn color="#9a8cff" onClick={() => setRes(null)}>확인</Btn>
              <Btn
                color={res.kind === "rainbow" ? "#e86fb0" : "#4a90ff"}
                onClick={() => {
                  const c = res.list.length;
                  setRes(null);
                  setTimeout(() => pull(c), 50);
                }}
              >
                한 번 더 ({res.list.length}회)
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
