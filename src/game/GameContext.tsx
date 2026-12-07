import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ACHIEVEMENTS, STAT_COLOR } from "./config";
import { checkAchievements, loadState, rollover, saveState, todayStr } from "./logic";
import { sfx } from "./sfx";
import type { Emit, GameEvent, GameState } from "./types";

export type Anim = "idle" | "gesture" | "walk" | "attack" | "death";

export interface Toast {
  id: number;
  text: string;
  icon?: string;
  kind: "good" | "bad" | "info" | "gold" | "ach";
}
export interface Floater {
  id: number;
  text: string;
  kind: "exp" | "gold" | "heal" | "dmg" | "info";
}
export interface BurstPiece {
  dx: number;
  dy: number;
  rot: number;
  color: string;
  size: number;
  delay: number;
}
export interface Burst {
  id: number;
  x: number;
  y: number;
  pieces: BurstPiece[];
}
export interface LevelUpInfo {
  level: number;
  title: string;
  goldBonus: number;
}

interface Ctx {
  state: GameState;
  act: (fn: (s: GameState, emit: Emit) => void) => void;
  replaceState: (s: GameState) => void;
  toasts: Toast[];
  floaters: Floater[];
  bursts: Burst[];
  levelUp: LevelUpInfo | null;
  dismissLevelUp: () => void;
  heroCue: { anim: Anim; id: number } | null;
  cue: (anim: Anim) => void;
  pulse: number;
  burst: (x?: number, y?: number, big?: boolean) => void;
  toast: (text: string, kind?: Toast["kind"], icon?: string) => void;
  floater: (text: string, kind?: Floater["kind"]) => void;
}

const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error("useGame outside provider");
  return c;
};

let nid = 1;
const PALETTE = ["#ffd34d", "#ffed8a", "#b36bff", "#22c997", "#f43f7e", "#4f8cff", "#ff8a3d"];

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => loadState());
  const ref = useRef(state);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [levelUp, setLevelUp] = useState<LevelUpInfo | null>(null);
  const [heroCue, setHeroCue] = useState<{ anim: Anim; id: number } | null>(null);
  const [pulse, setPulse] = useState(0);
  const pointer = useRef({ x: 0, y: 0, t: 0 });

  useEffect(() => {
    const h = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY, t: Date.now() };
    };
    window.addEventListener("pointerdown", h, true);
    return () => window.removeEventListener("pointerdown", h, true);
  }, []);

  useEffect(() => {
    sfx.setEnabled(state.settings.sound);
  }, [state.settings.sound]);

  const toast = useCallback((text: string, kind: Toast["kind"] = "info", icon?: string) => {
    const id = nid++;
    setToasts((t) => [...t.slice(-3), { id, text, kind, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const floater = useCallback((text: string, kind: Floater["kind"] = "info") => {
    const id = nid++;
    setFloaters((f) => [...f.slice(-5), { id, text, kind }]);
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== id)), 1700);
  }, []);

  const cue = useCallback((anim: Anim) => setHeroCue({ anim, id: nid++ }), []);

  const burst = useCallback((x?: number, y?: number, big = false) => {
    const p = pointer.current;
    const recent = Date.now() - p.t < 900;
    const px = x ?? (recent ? p.x : window.innerWidth / 2);
    const py = y ?? (recent ? p.y : window.innerHeight / 3);
    const n = big ? 38 : 16;
    const pieces: BurstPiece[] = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2;
      const d = (big ? 90 : 50) + Math.random() * (big ? 220 : 90);
      return {
        dx: Math.cos(a) * d,
        dy: Math.sin(a) * d - 30,
        rot: Math.random() * 540 - 270,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        size: 4 + Math.floor(Math.random() * 3) * 2,
        delay: Math.random() * 0.1,
      };
    });
    const id = nid++;
    setBursts((b) => [...b.slice(-4), { id, x: px, y: py, pieces }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1600);
  }, []);

  const handleEvents = useCallback(
    (events: GameEvent[]) => {
      let slashed = false;
      for (const e of events) {
        switch (e.type) {
          case "exp": {
            const stat = e.stat ? ` · ${e.stat}` : "";
            toast(`+${e.amount} EXP${stat}  ·  +${e.gold} 🪙${e.boosted ? "  ✨" : ""}`, "gold", e.label ? "⚔️" : "⚔️");
            floater(`+${e.amount} EXP`, "exp");
            if (e.gold) floater(`+${e.gold} 🪙`, "gold");
            if (!slashed) {
              sfx.exp();
              sfx.slash();
              cue("attack");
              slashed = true;
            }
            setPulse((p) => p + 1);
            burst();
            break;
          }
          case "levelup":
            setLevelUp({ level: e.level, title: e.title, goldBonus: e.goldBonus });
            setTimeout(() => sfx.levelup(), 250);
            break;
          case "goal":
            toast(`${e.label} goal reached!`, "good", "🎯");
            break;
          case "achievement": {
            const a = ACHIEVEMENTS.find((x) => x.id === e.id);
            if (a) toast(`Achievement: ${a.name}  (+20 🪙)`, "ach", a.icon);
            setTimeout(() => sfx.achievement(), 350);
            break;
          }
          case "heal":
            floater(`+${e.amount} HP`, "heal");
            sfx.heal();
            break;
          case "damage":
            floater(`-${e.amount} HP`, "dmg");
            toast(`The missed quests wounded you: -${e.amount} HP`, "bad", "🩸");
            sfx.damage();
            break;
          case "perfect":
            toast("PERFECT DAY — all daily quests complete!", "gold", "✨");
            burst(window.innerWidth / 2, window.innerHeight / 3, true);
            cue("gesture");
            setTimeout(() => sfx.perfect(), 400);
            break;
          case "coin":
            if (e.spent) sfx.spend();
            else sfx.coin();
            burst();
            break;
          case "dice":
            sfx.coin();
            if (e.roll === 20) {
              burst(window.innerWidth / 2, window.innerHeight / 2, true);
              cue("gesture");
            }
            break;
          case "toast":
            toast(e.text, e.kind || "info", e.icon);
            break;
        }
      }
    },
    [toast, floater, cue, burst]
  );

  const act = useCallback(
    (fn: (s: GameState, emit: Emit) => void) => {
      const draft: GameState = JSON.parse(JSON.stringify(ref.current));
      const events: GameEvent[] = [];
      const emit: Emit = (e) => events.push(e);
      fn(draft, emit);
      checkAchievements(draft, emit);
      ref.current = draft;
      setState(draft);
      saveState(draft);
      handleEvents(events);
    },
    [handleEvents]
  );

  const replaceState = useCallback((s: GameState) => {
    ref.current = s;
    setState(s);
    saveState(s);
  }, []);

  // Day rollover on boot, on focus and every minute
  useEffect(() => {
    const check = () => {
      if (ref.current.daily.date !== todayStr()) act((s, emit) => void rollover(s, emit));
    };
    check();
    const iv = setInterval(check, 60000);
    const vis = () => {
      if (document.visibilityState === "visible") check();
      else saveState(ref.current);
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(iv);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [act]);

  const value = useMemo<Ctx>(
    () => ({
      state, act, replaceState, toasts, floaters, bursts, levelUp,
      dismissLevelUp: () => setLevelUp(null),
      heroCue, cue, pulse, burst, toast, floater,
    }),
    [state, act, replaceState, toasts, floaters, bursts, levelUp, heroCue, cue, pulse, burst, toast, floater]
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export { STAT_COLOR };
