import { useMemo, useState } from "react";
import { calcStats, CATEGORY_NAMES, MAX_LEVEL, PONIES, PonyDef, RACES, RARITY_INFO, upgradeCost } from "../game/ponyData";
import { cannonUpCost } from "../game/save";
import { PonySvg } from "../art/PonyArt";
import { CannonIcon, CoinIcon, StarIcon } from "../art/Icons";
import { Btn, Modal, PonyCard, RarityTag, TopBar, useGame } from "./common";
import { sfx } from "../game/audio";

const PAGE = 40;

export function PonyDetail({ pony, onClose, actions }: { pony: PonyDef; onClose: () => void; actions?: boolean }) {
  const { save, update, getSave, toast } = useGame();
  const o = save.owned[pony.id];
  const race = RACES[pony.race];
  const inTeam = save.team.includes(pony.id);
  const lv = o?.lv ?? 1;
  const n = o?.n ?? 1;
  const st = calcStats(pony, lv, n);
  const cost = upgradeCost(pony, lv);
  const info = RARITY_INFO[pony.rarity];

  const doUpgrade = () => {
    const s = getSave();
    const cur = s.owned[pony.id];
    if (!cur || cur.lv >= MAX_LEVEL) return;
    const c = upgradeCost(pony, cur.lv);
    if (s.coins < c) {
      sfx("error");
      toast("코인이 부족해요!");
      return;
    }
    sfx("coin");
    update((x) => ({ ...x, coins: x.coins - c, owned: { ...x.owned, [pony.id]: { ...cur, lv: cur.lv + 1 } } }));
  };
  const toggleTeam = () => {
    const s = getSave();
    if (s.team.includes(pony.id)) {
      sfx("click");
      update((x) => ({ ...x, team: x.team.map((t) => (t === pony.id ? null : t)) }));
      return;
    }
    const idx = s.team.findIndex((t) => t === null);
    if (idx < 0) {
      sfx("error");
      toast("팀이 가득 찼어요! 위쪽 팀에서 포니를 먼저 빼 주세요.");
      return;
    }
    sfx("deploy");
    update((x) => {
      const t = [...x.team];
      t[idx] = pony.id;
      return { ...x, team: t };
    });
  };

  const Row = ({ k, v }: { k: string; v: string | number }) => (
    <div className="flex justify-between bg-white/70 rounded-lg px-2 py-0.5 text-sm">
      <span className="text-slate-500">{k}</span>
      <span>{v}</span>
    </div>
  );

  return (
    <Modal onClose={onClose}>
      <div className="text-center">
        <div className="w-44 mx-auto rounded-3xl p-2" style={{ background: `radial-gradient(circle, ${info.glow}, transparent 70%)` }}>
          <PonySvg pony={pony} className="w-full h-auto" />
        </div>
        <h2 className="text-xl leading-tight">{pony.name}</h2>
        <div className="flex justify-center items-center gap-1.5 my-1 flex-wrap">
          <RarityTag r={pony.rarity} />
          <span className="text-xs rounded-full bg-violet-100 px-2">{CATEGORY_NAMES[pony.cat]}</span>
          <span className="text-xs rounded-full bg-pink-100 px-2">{race.name}</span>
          <span className="text-xs text-slate-400">No.{String(pony.no).padStart(4, "0")}</span>
        </div>
        <p className="text-xs text-violet-500 mb-2">{race.desc}</p>
        {o ? (
          <>
            <div className="flex justify-center items-center gap-1 mb-2">
              <span className="rounded-full bg-white px-2.5 border-2 border-violet-200">Lv {lv}/{MAX_LEVEL}</span>
              <span className="flex items-center gap-0.5 text-sm">
                <StarIcon size={16} /> ×{n}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-left">
              <Row k="체력" v={st.hp.toLocaleString()} />
              <Row k="공격력" v={st.atk.toLocaleString()} />
              <Row k="초당 피해" v={st.dps} />
              <Row k="사거리" v={pony.base.range} />
              <Row k="이동속도" v={pony.base.speed} />
              <Row k="출격 비용" v={pony.base.cost} />
              <Row k="재출격" v={`${pony.base.cdSec}초`} />
              <Row k="공격 유형" v={pony.base.area ? "광역" : "단일"} />
              <Row k="넉백" v={`${pony.base.kb}회`} />
              <Row k="중복 보너스" v={`+${(n - 1) * 5}%`} />
            </div>
            {actions !== false && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <Btn color="#ffa24c" disabled={lv >= MAX_LEVEL} onClick={doUpgrade} className="text-sm flex items-center justify-center gap-1">
                  {lv >= MAX_LEVEL ? "최대 레벨" : (
                    <>
                      레벨업 <CoinIcon size={16} />
                      {cost.toLocaleString()}
                    </>
                  )}
                </Btn>
                <Btn color={inTeam ? "#8aa0c8" : "#4cc9a0"} onClick={toggleTeam}>
                  {inTeam ? "편성 해제" : "팀에 편성"}
                </Btn>
              </div>
            )}
          </>
        ) : (
          <p className="text-slate-400 my-3">아직 만나지 못한 포니예요. 뽑기에서 찾아보세요!</p>
        )}
        <div className="mt-2">
          <Btn color="#9a8cff" onClick={onClose} className="w-full">닫기</Btn>
        </div>
      </div>
    </Modal>
  );
}

export function TeamScreen() {
  const { save, update, getSave, toast } = useGame();
  const [rar, setRar] = useState(-1);
  const [sort, setSort] = useState<"rar" | "lv" | "no">("rar");
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<PonyDef | null>(null);

  const list = useMemo(() => {
    const arr = Object.keys(save.owned).map((k) => PONIES[Number(k)]);
    const f = rar < 0 ? arr : arr.filter((p) => p.rarity === rar);
    f.sort((a, b) => {
      if (sort === "rar") return b.rarity - a.rarity || save.owned[b.id].lv - save.owned[a.id].lv || a.id - b.id;
      if (sort === "lv") return save.owned[b.id].lv - save.owned[a.id].lv || b.rarity - a.rarity || a.id - b.id;
      return a.id - b.id;
    });
    return f;
  }, [save.owned, rar, sort]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const slice = list.slice(cur * PAGE, cur * PAGE + PAGE);
  const cLv = save.cannonLv;
  const cCost = cannonUpCost(cLv);

  const upCannon = () => {
    const s = getSave();
    const c = cannonUpCost(s.cannonLv);
    if (s.cannonLv >= 20) return;
    if (s.coins < c) {
      sfx("error");
      toast("코인이 부족해요!");
      return;
    }
    sfx("coin");
    update((x) => ({ ...x, coins: x.coins - c, cannonLv: x.cannonLv + 1 }));
  };

  return (
    <div className="h-full flex flex-col">
      <TopBar title="편성 · 강화" />
      <div className="flex-1 scroll-y px-3 pb-6">
        <div className="max-w-3xl mx-auto">
          <div className="panel p-2.5 mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <b>출격 팀 ({save.team.filter((x) => x !== null).length}/10)</b>
              <button
                className="text-xs underline text-violet-500"
                onClick={() => {
                  const ids = Object.keys(save.owned)
                    .map(Number)
                    .sort((a, b) => PONIES[b].rarity - PONIES[a].rarity || save.owned[b].lv - save.owned[a].lv)
                    .slice(0, 10);
                  const t: (number | null)[] = Array(10).fill(null);
                  ids.forEach((id, i) => (t[i] = id));
                  update((s) => ({ ...s, team: t }));
                  sfx("deploy");
                }}
              >
                자동 편성(강한 순)
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {save.team.map((id, i) =>
                id !== null && save.owned[id] ? (
                  <PonyCard key={i} pony={PONIES[id]} lv={save.owned[id].lv} n={save.owned[id].n} onClick={() => setSel(PONIES[id])} />
                ) : (
                  <div key={i} className="aspect-[3/4] rounded-2xl border-2 border-dashed border-violet-300 bg-white/40 flex items-center justify-center text-violet-300 text-sm">
                    비어있음
                  </div>
                )
              )}
            </div>
          </div>

          <div className="panel p-2.5 mb-3 flex items-center gap-3">
            <CannonIcon size={40} />
            <div className="flex-1 text-sm">
              <b>무지개 캐논 Lv.{cLv}</b>
              <div className="text-xs text-slate-500">전장의 모든 적에게 큰 피해! 레벨이 오르면 충전이 빨라져요.</div>
            </div>
            <Btn color="#ff7ab8" disabled={cLv >= 20} onClick={upCannon} className="text-sm !px-3 flex items-center gap-1">
              {cLv >= 20 ? "MAX" : (
                <>
                  <CoinIcon size={16} />
                  {cCost.toLocaleString()}
                </>
              )}
            </Btn>
          </div>

          <div className="flex gap-1.5 flex-wrap items-center mb-2">
            {[-1, 0, 1, 2, 3, 4].map((r) => (
              <button
                key={r}
                onClick={() => { setRar(r); setPage(0); }}
                className="rounded-full px-3 py-0.5 text-sm border-2 border-white shadow"
                style={{ background: rar === r ? (r < 0 ? "#ff7ab8" : RARITY_INFO[r].color) : "#fff", color: rar === r ? "#fff" : "#7a6a90" }}
              >
                {r < 0 ? "전체" : RARITY_INFO[r].short}
              </button>
            ))}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "rar" | "lv" | "no")}
              className="ml-auto rounded-full px-2 py-0.5 text-sm border-2 border-white bg-white/90"
            >
              <option value="rar">희귀도순</option>
              <option value="lv">레벨순</option>
              <option value="no">도감번호순</option>
            </select>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-1.5">
            {slice.map((p) => (
              <PonyCard
                key={p.id}
                pony={p}
                lv={save.owned[p.id].lv}
                n={save.owned[p.id].n}
                mark={save.team.includes(p.id) ? "편성중" : undefined}
                onClick={() => setSel(p)}
              />
            ))}
          </div>
          <Pager page={cur} pages={pages} setPage={setPage} total={list.length} />
        </div>
      </div>
      {sel && <PonyDetail pony={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

export function Pager({ page, pages, setPage, total }: { page: number; pages: number; setPage: (n: number) => void; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mt-3 text-sm">
      <Btn color="#9a8cff" disabled={page <= 0} onClick={() => setPage(page - 1)} className="!px-3 !py-1">◀</Btn>
      <span className="panel px-3 py-1">
        {page + 1} / {pages} <span className="text-slate-400">({total}마리)</span>
      </span>
      <Btn color="#9a8cff" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="!px-3 !py-1">▶</Btn>
    </div>
  );
}
