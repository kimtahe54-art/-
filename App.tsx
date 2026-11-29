import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadSave, SaveData, writeSave } from "./game/save";
import { setMuted } from "./game/audio";
import { Ctx, GameCtx, Screen } from "./ui/common";
import { MenuScreen } from "./ui/Menu";
import { StagesScreen } from "./ui/Stages";
import { BattleScreen } from "./ui/Battle";
import { GachaScreen } from "./ui/Gacha";
import { TeamScreen } from "./ui/Team";
import { CollectionScreen } from "./ui/Collection";
import { HelpScreen } from "./ui/Help";

export default function App() {
  const saveRef = useRef<SaveData>(null as unknown as SaveData);
  if (!saveRef.current) {
    saveRef.current = loadSave();
    setMuted(saveRef.current.muted);
  }
  const [save, setSave] = useState<SaveData>(saveRef.current);
  const [screen, setScreen] = useState<Screen>({ name: "menu" });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const toastTimer = useRef<number>(0);
  const saveTimer = useRef<number>(0);
  const dirty = useRef(false);

  const flush = useCallback(() => {
    if (dirty.current) {
      writeSave(saveRef.current);
      dirty.current = false;
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1400);
    }
  }, []);

  const update = useCallback(
    (fn: (s: SaveData) => SaveData) => {
      const next = fn(saveRef.current);
      saveRef.current = next;
      setSave(next);
      setMuted(next.muted);
      dirty.current = true;
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(flush, 350);
    },
    [flush]
  );

  useEffect(() => {
    const onHide = () => {
      window.clearTimeout(saveTimer.current);
      flush();
    };
    window.addEventListener("beforeunload", onHide);
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", onHide);
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [flush]);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const ctx = useMemo<Ctx>(
    () => ({ save, update, getSave: () => saveRef.current, go: setScreen, toast, saved }),
    [save, update, toast, saved]
  );

  let view;
  switch (screen.name) {
    case "menu":
      view = <MenuScreen />;
      break;
    case "stages":
      view = <StagesScreen />;
      break;
    case "battle":
      view = <BattleScreen key={`${screen.stage}-${screen.diff}`} stageNum={screen.stage} diff={screen.diff} />;
      break;
    case "gacha":
      view = <GachaScreen />;
      break;
    case "team":
      view = <TeamScreen />;
      break;
    case "collection":
      view = <CollectionScreen />;
      break;
    case "help":
      view = <HelpScreen />;
      break;
  }

  return (
    <GameCtx.Provider value={ctx}>
      <div className="app-bg h-full w-full relative overflow-hidden">
        {view}
        {toastMsg && (
          <div className="fixed top-16 inset-x-0 z-[60] flex justify-center pointer-events-none px-3">
            <div className="anim-fade-up bg-[#5a3a7a] text-white rounded-full px-5 py-2 shadow-xl border-2 border-white text-sm sm:text-base text-center">{toastMsg}</div>
          </div>
        )}
      </div>
    </GameCtx.Provider>
  );
}
