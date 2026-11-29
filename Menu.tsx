import { useMemo, useState } from "react";
import { PONY_BY_RARITY, TOTAL_PONIES } from "../game/ponyData";
import { PonySvg } from "../art/PonyArt";
import { clearSave, newSave } from "../game/save";
import { setMuted, sfx } from "../game/audio";
import { Btn, Currency, Modal, useGame } from "./common";
import { TOTAL_STAGES } from "../game/world";

function Logo() {
  return (
    <svg viewBox="0 0 520 150" className="w-full max-w-[560px] mx-auto drop-shadow-[0_6px_0_rgba(120,80,160,0.25)]">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="0">
          {["#ff6f8d", "#ffa24c", "#ffd84d", "#6fe08a", "#4cc9ff", "#8a7dff", "#d47dff"].map((c, i) => (
            <stop key={c} offset={i / 6} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <text x="260" y="88" textAnchor="middle" fontSize="92" fontWeight="bold" fill="url(#lg)" stroke="#fff" strokeWidth="14" paintOrder="stroke" strokeLinejoin="round" style={{ fontFamily: "Jua, sans-serif" }}>
        포니 대전쟁
      </text>
      <text x="260" y="88" textAnchor="middle" fontSize="92" fontWeight="bold" fill="url(#lg)" stroke="#7a5aa0" strokeWidth="2.5" paintOrder="stroke" strokeLinejoin="round" style={{ fontFamily: "Jua, sans-serif" }}>
        포니 대전쟁
      </text>
      <text x="260" y="130" textAnchor="middle" fontSize="26" fill="#8a64b0" style={{ fontFamily: "Jua, sans-serif" }}>
        ✦ 무지개 포니 디펜스 ✦
      </text>
    </svg>
  );
}

export function MenuScreen() {
  const { save, update, go, saved } = useGame();
  const [settings, setSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const heroes = useMemo(() => [PONY_BY_RARITY[4][3], PONY_BY_RARITY[3][11], PONY_BY_RARITY[4][40], PONY_BY_RARITY[3][60], PONY_BY_RARITY[4][88]], []);
  const owned = Object.keys(save.owned).length;
  const clears = Object.keys(save.cleared).length;

  const menu: { label: string; sub: string; color: string; screen: Parameters<typeof go>[0] }[] = [
    { label: "출격!", sub: "스테이지 선택", color: "#ff7ab8", screen: { name: "stages" } },
    { label: "포니 뽑기", sub: "크리스탈로 새 포니를!", color: "#9a8cff", screen: { name: "gacha" } },
    { label: "편성 · 강화", sub: "팀 구성과 레벨업", color: "#4cc9a0" , screen: { name: "team" } },
    { label: "포니 도감", sub: `${owned} / ${TOTAL_PONIES}`, color: "#ffa24c", screen: { name: "collection" } },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-end gap-2 p-3">
        <span className={`text-xs text-emerald-600 transition-opacity ${saved ? "opacity-100" : "opacity-0"}`}>● 자동저장됨</span>
        <Currency />
        <button className="btn !px-3 !py-1.5 !rounded-2xl" style={{ background: "#8aa0c8" }} onClick={() => { sfx("click"); setSettings(true); }}>
          설정
        </button>
      </div>
      <div className="flex-1 scroll-y px-3 pb-6">
        <div className="max-w-3xl mx-auto">
          <Logo />
          <div className="relative h-44 sm:h-56 flex items-end justify-center -mt-2">
            {heroes.map((p, i) => (
              <div
                key={p.id}
                className="anim-float"
                style={{
                  width: i === 2 ? 200 : 140,
                  marginLeft: i ? -26 : 0,
                  zIndex: i === 2 ? 3 : 2 - Math.abs(2 - i) * 0,
                  animationDelay: `${i * 0.35}s`,
                  transform: `translateY(${Math.abs(2 - i) * 6}px)`,
                  maxWidth: i === 2 ? "44vw" : "30vw",
                }}
              >
                <PonySvg pony={p} className="w-full h-auto drop-shadow-lg" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {menu.map((m) => (
              <button
                key={m.label}
                className="btn !py-4 text-left flex flex-col"
                style={{ background: `linear-gradient(135deg, ${m.color}, ${m.color}cc)` }}
                onClick={() => {
                  sfx("click");
                  go(m.screen);
                }}
              >
                <span className="text-2xl">{m.label}</span>
                <span className="text-xs opacity-90">{m.sub}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Btn onClick={() => go({ name: "help" })} color="#6fc8ff">사용법</Btn>
            <Btn onClick={() => setSettings(true)} color="#b8a0d8">설정 · 저장</Btn>
          </div>
          <div className="panel mt-4 p-3 text-center text-sm text-violet-600">
            포니 수집 {owned}/{TOTAL_PONIES} · 클리어 기록 {clears}/{TOTAL_STAGES * 4} · 승리 {save.wins}회 / 전투 {save.battles}회
          </div>
          {!save.helpSeen && (
            <div className="panel mt-3 p-3 text-center anim-bob">
              처음이세요? <button className="underline text-pink-500" onClick={() => go({ name: "help" })}>사용법</button>을 먼저 확인해 보세요!
            </div>
          )}
        </div>
      </div>

      {settings && (
        <Modal onClose={() => setSettings(false)}>
          <h2 className="text-2xl rainbow-text text-center mb-3">설정</h2>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between panel p-3">
              <span>효과음</span>
              <Btn
                color={save.muted ? "#aaa" : "#4cc98a"}
                onClick={() => {
                  setMuted(!save.muted);
                  update((s) => ({ ...s, muted: !s.muted }));
                  if (save.muted) sfx("click");
                }}
              >
                {save.muted ? "꺼짐" : "켜짐"}
              </Btn>
            </div>
            <div className="panel p-3 text-sm text-slate-500">
              게임 진행은 이 브라우저에 <b>자동 저장</b>됩니다. (포니, 크리스탈, 클리어 기록 등)
            </div>
            {!confirmReset ? (
              <Btn color="#e8657e" onClick={() => setConfirmReset(true)}>저장 데이터 초기화</Btn>
            ) : (
              <div className="panel p-3 text-center">
                <p className="mb-2 text-rose-500">정말 모든 데이터를 지울까요? 되돌릴 수 없어요!</p>
                <div className="flex gap-2 justify-center">
                  <Btn color="#e8465e" onClick={() => { clearSave(); const n = newSave(); update(() => n); setConfirmReset(false); setSettings(false); }}>
                    네, 초기화
                  </Btn>
                  <Btn color="#9a8cff" onClick={() => setConfirmReset(false)}>취소</Btn>
                </div>
              </div>
            )}
            <Btn color="#9a8cff" onClick={() => setSettings(false)}>닫기</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
