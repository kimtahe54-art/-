import { useMemo, useState } from "react";
import { CATEGORY_NAMES, PONIES, PonyDef, RACES, RARITY_INFO, TOTAL_PONIES } from "../game/ponyData";
import { MILESTONES } from "../game/save";
import { CrystalIcon, RainbowCrystalIcon } from "../art/Icons";
import { Btn, PonyCard, TopBar, useGame } from "./common";
import { PonyDetail, Pager } from "./Team";
import { sfx } from "../game/audio";

const PAGE = 60;

export function CollectionScreen() {
  const { save, update, getSave, toast } = useGame();
  const [rar, setRar] = useState(-1);
  const [cat, setCat] = useState(-1);
  const [race, setRace] = useState(-1);
  const [own, setOwn] = useState<"all" | "have" | "miss">("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<PonyDef | null>(null);
  const [showMs, setShowMs] = useState(false);

  const count = Object.keys(save.owned).length;
  const list = useMemo(() => {
    const qq = q.trim();
    return PONIES.filter((p) => {
      if (rar >= 0 && p.rarity !== rar) return false;
      if (cat >= 0 && p.cat !== cat) return false;
      if (race >= 0 && p.race !== race) return false;
      const has = !!save.owned[p.id];
      if (own === "have" && !has) return false;
      if (own === "miss" && has) return false;
      if (qq) {
        if (!has && !/^\d+$/.test(qq)) return false;
        if (/^\d+$/.test(qq)) return p.no === Number(qq);
        return p.name.includes(qq);
      }
      return true;
    });
  }, [rar, cat, race, own, q, save.owned]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const slice = list.slice(cur * PAGE, cur * PAGE + PAGE);

  const stat = [0, 1, 2, 3, 4].map((r) => {
    const all = PONIES.filter((p) => p.rarity === r);
    return { r, have: all.filter((p) => save.owned[p.id]).length, all: all.length };
  });

  const claim = (m: [number, number, number]) => {
    const s = getSave();
    if (Object.keys(s.owned).length < m[0] || s.claimed.includes(m[0])) return;
    sfx("rare");
    toast(`보상 수령! 크리스탈 +${m[1]}${m[2] ? `, 무지개 +${m[2]}` : ""}`);
    update((x) => ({ ...x, crystals: x.crystals + m[1], rainbow: x.rainbow + m[2], claimed: [...x.claimed, m[0]] }));
  };
  const ready = MILESTONES.filter((m) => count >= m[0] && !save.claimed.includes(m[0])).length;

  const chip = (active: boolean, color = "#ff7ab8") => ({
    background: active ? color : "#fff",
    color: active ? "#fff" : "#7a6a90",
  });

  return (
    <div className="h-full flex flex-col">
      <TopBar title="포니 도감" />
      <div className="flex-1 scroll-y px-3 pb-6">
        <div className="max-w-4xl mx-auto">
          <div className="panel p-3 mb-3">
            <div className="flex items-center justify-between mb-1">
              <b>수집 현황 {count} / {TOTAL_PONIES}</b>
              <span className="text-sm">{((count / TOTAL_PONIES) * 100).toFixed(1)}%</span>
            </div>
            <div className="h-4 rounded-full bg-white border-2 border-violet-200 overflow-hidden">
              <div className="h-full" style={{ width: `${(count / TOTAL_PONIES) * 100}%`, background: "linear-gradient(90deg,#ff6f8d,#ffc24c,#6fe08a,#4cc9ff,#b77dff)" }} />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2 text-xs">
              {stat.map((s) => (
                <span key={s.r} className="rounded-full px-2 py-0.5 text-white" style={{ background: RARITY_INFO[s.r].color }}>
                  {RARITY_INFO[s.r].short} {s.have}/{s.all}
                </span>
              ))}
            </div>
            <div className="mt-2">
              <Btn color="#ffa24c" className="!py-1.5 text-sm" onClick={() => setShowMs((v) => !v)}>
                수집 보상 {ready > 0 ? `(받을 수 있는 보상 ${ready}개!)` : ""} {showMs ? "▲" : "▼"}
              </Btn>
            </div>
            {showMs && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 mt-2">
                {MILESTONES.map((m) => {
                  const done = save.claimed.includes(m[0]);
                  const can = count >= m[0] && !done;
                  return (
                    <div key={m[0]} className="rounded-xl bg-white/80 border-2 border-violet-100 p-2 flex items-center justify-between gap-2 text-sm">
                      <div>
                        <div>{m[0]}마리 수집</div>
                        <div className="flex items-center gap-1 text-xs">
                          <CrystalIcon size={14} />×{m[1]}
                          {m[2] > 0 && (
                            <>
                              <RainbowCrystalIcon size={14} />×{m[2]}
                            </>
                          )}
                        </div>
                      </div>
                      <Btn color={can ? "#ff7ab8" : "#b8b4c8"} disabled={!can} className="!px-3 !py-1 text-xs" onClick={() => claim(m)}>
                        {done ? "완료" : can ? "받기" : `${count}/${m[0]}`}
                      </Btn>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="panel p-2.5 mb-3 grid gap-1.5 text-xs sm:text-sm">
            <div className="flex flex-wrap gap-1 items-center">
              <span className="w-12 text-violet-400">희귀도</span>
              {[-1, 0, 1, 2, 3, 4].map((r) => (
                <button key={r} className="rounded-full px-2.5 border-2 border-white shadow" style={chip(rar === r, r < 0 ? "#ff7ab8" : RARITY_INFO[r].color)} onClick={() => { setRar(r); setPage(0); }}>
                  {r < 0 ? "전체" : RARITY_INFO[r].short}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 items-center">
              <span className="w-12 text-violet-400">색상</span>
              {[-1, 0, 1, 2, 3].map((c) => (
                <button key={c} className="rounded-full px-2.5 border-2 border-white shadow" style={chip(cat === c, "#9a8cff")} onClick={() => { setCat(c); setPage(0); }}>
                  {c < 0 ? "전체" : CATEGORY_NAMES[c]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 items-center">
              <span className="w-12 text-violet-400">종족</span>
              <select value={race} onChange={(e) => { setRace(Number(e.target.value)); setPage(0); }} className="rounded-full px-2 border-2 border-white bg-white/90">
                <option value={-1}>전체 종족</option>
                {RACES.map((r, i) => (
                  <option key={r.name} value={i}>{r.name}</option>
                ))}
              </select>
              <select value={own} onChange={(e) => { setOwn(e.target.value as "all" | "have" | "miss"); setPage(0); }} className="rounded-full px-2 border-2 border-white bg-white/90">
                <option value="all">전체</option>
                <option value="have">보유</option>
                <option value="miss">미보유</option>
              </select>
              <input
                value={q}
                onChange={(e) => { setQ(e.target.value); setPage(0); }}
                placeholder="이름 / 번호 검색"
                className="flex-1 min-w-[120px] rounded-full px-3 border-2 border-white bg-white/90 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-1.5">
            {slice.map((p) => {
              const o = save.owned[p.id];
              return <PonyCard key={p.id} pony={p} locked={!o} lv={o?.lv} n={o?.n} onClick={() => setSel(p)} />;
            })}
          </div>
          {list.length === 0 && <p className="text-center text-slate-400 py-10">조건에 맞는 포니가 없어요.</p>}
          <Pager page={cur} pages={pages} setPage={setPage} total={list.length} />
        </div>
      </div>
      {sel && <PonyDetail pony={sel} onClose={() => setSel(null)} actions={!!save.owned[sel.id]} />}
    </div>
  );
}
