import { useState } from "react";
import { DIFFICULTIES, ENEMIES, STAGES, WORLDS } from "../game/world";
import { isUnlocked } from "../game/rewards";
import { EnemySvg } from "../art/EnemyArt";
import { LockIcon, StarIcon } from "../art/Icons";
import { Btn, TopBar, useGame } from "./common";
import { sfx } from "../game/audio";

export function StagesScreen() {
  const { save, update, go, toast } = useGame();
  const [world, setWorld] = useState(() => {
    // 가장 진행한 월드로 시작
    let w = 0;
    for (const s of STAGES) if (isUnlocked(s.num, save.cleared)) w = s.world;
    return w;
  });
  const diff = save.diff;
  const teamCount = save.team.filter((x) => x !== null).length;
  const th = WORLDS[world];
  const list = STAGES.filter((s) => s.world === world);

  return (
    <div className="h-full flex flex-col">
      <TopBar title="스테이지 선택" />
      <div className="px-3 pb-2 shrink-0">
        <div className="grid grid-cols-4 gap-1.5">
          {DIFFICULTIES.map((d, i) => (
            <button
              key={d.name}
              className="btn !px-1 !py-1.5 !rounded-2xl text-sm"
              style={{ background: i === diff ? d.color : "#c9c2dc", outline: i === diff ? "3px solid #fff" : undefined, transform: i === diff ? "scale(1.04)" : undefined }}
              onClick={() => {
                sfx("click");
                update((s) => ({ ...s, diff: i }));
              }}
            >
              {d.name}
            </button>
          ))}
        </div>
        <p className="text-center text-xs mt-1 text-violet-500">
          {DIFFICULTIES[diff].desc} · 적 체력 ×{DIFFICULTIES[diff].hp} · 적 공격 ×{DIFFICULTIES[diff].atk} · 보상 ×{DIFFICULTIES[diff].coin}
        </p>
      </div>
      <div className="px-3 pb-2 shrink-0 flex gap-1.5 overflow-x-auto">
        {WORLDS.map((w, i) => {
          const open = isUnlocked(i * 6 + 1, save.cleared);
          return (
            <button
              key={w.name}
              disabled={!open}
              onClick={() => {
                sfx("click");
                setWorld(i);
              }}
              className="btn !px-3 !py-1.5 !rounded-2xl whitespace-nowrap text-sm flex items-center gap-1"
              style={{ background: i === world ? `linear-gradient(135deg,${w.skyTop},${w.hill2})` : "#c9c2dc" }}
            >
              {!open && <LockIcon size={14} />}
              {w.name}
            </button>
          );
        })}
      </div>
      <div className="flex-1 scroll-y px-3 pb-4">
        <div className="max-w-3xl mx-auto grid gap-2.5">
          {list.map((s) => {
            const open = isUnlocked(s.num, save.cleared);
            const types = Array.from(new Set([...s.spawns.map((x) => x.type), ...s.triggers.map((t) => t.type)])).sort((a, b) => (ENEMIES[a].boss ? 1 : 0) - (ENEMIES[b].boss ? 1 : 0));
            return (
              <div
                key={s.num}
                className="rounded-3xl border-4 border-white shadow-lg overflow-hidden flex items-stretch"
                style={{ background: `linear-gradient(135deg, ${th.skyTop}, ${th.skyBot})`, opacity: open ? 1 : 0.6 }}
              >
                <div className="flex-1 p-3 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/85 px-2.5 text-lg">{s.num}</span>
                    <span className="text-lg text-white drop-shadow-[0_2px_0_rgba(80,40,110,.5)] truncate">{s.name}</span>
                    {s.boss && <span className="rounded-full bg-rose-500 text-white text-xs px-2 py-0.5">BOSS</span>}
                  </div>
                  <div className="flex items-center gap-0.5 mt-1">
                    {DIFFICULTIES.map((d, i) => (
                      <StarIcon key={d.name} size={18} color={save.cleared[`${s.num}-${i}`] ? d.color : "#ffffff88"} />
                    ))}
                    <span className="text-[11px] text-white/90 ml-1">난이도별 클리어</span>
                  </div>
                  <div className="flex gap-1 mt-1.5 overflow-hidden">
                    {types.slice(0, 7).map((t) => (
                      <div key={t} title={ENEMIES[t].name} className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white/55 p-0.5 shrink-0">
                        <EnemySvg def={ENEMIES[t]} className="w-full h-full" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center pr-3">
                  {open ? (
                    <Btn
                      color={DIFFICULTIES[diff].color}
                      className="!px-5 !py-3 text-lg"
                      onClick={() => {
                        if (teamCount === 0) {
                          toast("먼저 '편성'에서 포니를 팀에 넣어 주세요!");
                          sfx("error");
                          return;
                        }
                        sfx("click");
                        go({ name: "battle", stage: s.num, diff });
                      }}
                    >
                      출격
                    </Btn>
                  ) : (
                    <div className="flex flex-col items-center text-white text-xs">
                      <LockIcon size={30} />
                      이전 스테이지 클리어
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
