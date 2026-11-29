import { createContext, memo, ReactNode, useContext } from "react";
import { PonyDef, RARITY_INFO } from "../game/ponyData";
import { SaveData } from "../game/save";
import { PonySvg } from "../art/PonyArt";
import { CoinIcon, CrystalIcon, RainbowCrystalIcon } from "../art/Icons";

export type Screen =
  | { name: "menu" }
  | { name: "stages" }
  | { name: "battle"; stage: number; diff: number }
  | { name: "gacha" }
  | { name: "team" }
  | { name: "collection" }
  | { name: "help" };

export interface Ctx {
  save: SaveData;
  update: (fn: (s: SaveData) => SaveData) => void;
  getSave: () => SaveData;
  go: (s: Screen) => void;
  toast: (m: string) => void;
  saved: boolean;
}
export const GameCtx = createContext<Ctx>(null as unknown as Ctx);
export const useGame = () => useContext(GameCtx);

export function Btn({
  children,
  onClick,
  color = "#ff7ab8",
  disabled,
  className = "",
  style,
}: {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <button
      className={`btn ${className}`}
      disabled={disabled}
      onClick={onClick}
      style={{ background: `linear-gradient(180deg, ${color}, ${color}dd)`, ...style }}
    >
      {children}
    </button>
  );
}

export function Currency() {
  const { save } = useGame();
  const Item = ({ icon, v }: { icon: ReactNode; v: number }) => (
    <div className="flex items-center gap-1 rounded-full bg-white/85 border-2 border-white px-2.5 py-0.5 shadow text-sm sm:text-base">
      {icon}
      <span className="tabular-nums">{v.toLocaleString()}</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1.5 flex-wrap justify-end">
      <Item icon={<CoinIcon size={20} />} v={save.coins} />
      <Item icon={<CrystalIcon size={20} />} v={save.crystals} />
      <Item icon={<RainbowCrystalIcon size={20} />} v={save.rainbow} />
    </div>
  );
}

export function TopBar({ title, back = true }: { title: string; back?: boolean }) {
  const { go, saved } = useGame();
  return (
    <div className="flex items-center gap-2 px-3 py-2 shrink-0">
      {back && (
        <Btn onClick={() => go({ name: "menu" })} color="#9a8cff" className="!px-3 !py-1.5 !rounded-2xl whitespace-nowrap">
          ← 메뉴
        </Btn>
      )}
      <h1 className="text-xl sm:text-2xl rainbow-text font-bold mr-auto whitespace-nowrap">{title}</h1>
      <span className={`text-xs text-emerald-600 transition-opacity hidden sm:block ${saved ? "opacity-100" : "opacity-0"}`}>● 자동저장됨</span>
      <Currency />
    </div>
  );
}

export function Modal({ children, onClose, wide }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#3b2255]/55 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className={`panel anim-pop w-full ${wide ? "max-w-3xl" : "max-w-md"} max-h-[92vh] overflow-y-auto p-4 sm:p-5`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function RarityTag({ r, className = "" }: { r: number; className?: string }) {
  const info = RARITY_INFO[r];
  return (
    <span
      className={`inline-block rounded-full px-2 text-[11px] leading-5 font-bold text-white ${className}`}
      style={{ background: info.color, textShadow: "0 1px 0 rgba(0,0,0,.25)" }}
    >
      {info.short}
    </span>
  );
}

export const PonyCard = memo(function PonyCard({
  pony,
  lv,
  n,
  locked,
  selected,
  onClick,
  dim,
  mark,
}: {
  pony: PonyDef;
  lv?: number;
  n?: number;
  locked?: boolean;
  selected?: boolean;
  onClick?: () => void;
  dim?: boolean;
  mark?: string;
}) {
  const info = RARITY_INFO[pony.rarity];
  return (
    <button
      onClick={onClick}
      className={`relative rounded-2xl border-[3px] p-1 text-center transition-transform hover:scale-[1.04] active:scale-95 ${pony.rarity === 4 && !locked ? "legend-glow" : ""}`}
      style={{
        borderColor: selected ? "#ff4f9a" : locked ? "#cfc8dd" : info.color,
        background: locked ? "linear-gradient(180deg,#f1eef7,#ddd7ea)" : `linear-gradient(180deg,#fff, ${info.glow}88)`,
        opacity: dim ? 0.45 : 1,
        outline: selected ? "3px solid #ffb0d4" : undefined,
      }}
    >
      <div className="aspect-square w-full" style={locked ? { filter: "brightness(0) opacity(0.3)" } : undefined}>
        <PonySvg pony={pony} className="w-full h-full" />
      </div>
      <div className="text-[11px] sm:text-xs leading-tight truncate">{locked ? "???" : pony.name}</div>
      <div className="text-[10px] text-slate-400 leading-tight">No.{String(pony.no).padStart(4, "0")}</div>
      {!locked && <RarityTag r={pony.rarity} className="absolute top-0.5 left-0.5" />}
      {lv !== undefined && !locked && (
        <span className="absolute top-0.5 right-0.5 rounded-full bg-white/90 px-1.5 text-[10px] leading-5 border border-slate-200">Lv{lv}</span>
      )}
      {n !== undefined && n > 1 && !locked && (
        <span className="absolute bottom-6 right-0.5 rounded-full bg-amber-300 px-1.5 text-[10px] leading-5 border border-amber-500">★{n}</span>
      )}
      {mark && <span className="absolute inset-x-0 bottom-0 rounded-b-xl bg-pink-500/90 text-white text-[10px]">{mark}</span>}
    </button>
  );
});
