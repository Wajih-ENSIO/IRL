import { LEVEL_COLORS } from "../game/config";
import { useGame } from "../game/GameContext";
import { getTitle } from "../game/logic";
import { sfx } from "../game/sfx";
import { Coin } from "./Ui";
import { Sprite } from "./Sprite";

export type ViewKey = "today" | "quests" | "hero" | "tavern" | "stats" | "journal";

export const NAV: { key: ViewKey; label: string; icon: string }[] = [
  { key: "today", label: "Today", icon: "⚔️" },
  { key: "quests", label: "Quests", icon: "📜" },
  { key: "hero", label: "Hero", icon: "🛡️" },
  { key: "tavern", label: "Tavern", icon: "🍺" },
  { key: "stats", label: "Stats", icon: "📊" },
  { key: "journal", label: "Journal", icon: "📖" },
];

export function Hud({ view, setView, onSettings }: { view: ViewKey; setView: (v: ViewKey) => void; onSettings: () => void }) {
  const { state, pulse } = useGame();
  const p = state.player;
  const color = LEVEL_COLORS[(p.level - 1) % LEVEL_COLORS.length];
  return (
    <header className="hud sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2">
        <button
          key={pulse}
          className={`portrait ${pulse ? "pulse-ring" : ""}`}
          style={{ borderColor: color, boxShadow: `0 0 14px ${color}88` }}
          onClick={() => {
            sfx.nav();
            setView("hero");
          }}
          aria-label="Open hero sheet"
        >
          <Sprite scale={3} style={{ position: "absolute", left: -26, top: -3 }} />
        </button>
        <div className="min-w-0 flex-1 md:flex-none">
          <div className="truncate font-display text-[15px] font-black leading-tight">{p.name}</div>
          <div className="truncate font-display text-[10.5px] font-bold uppercase tracking-[.14em] text-gold">
            Lv {p.level} · {getTitle(p.level)}
          </div>
        </div>
        <nav className="mx-auto hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <button
              key={n.key}
              className={`nav-top-btn ${view === n.key ? "active" : ""}`}
              onClick={() => {
                sfx.nav();
                setView(n.key);
              }}
            >
              <span>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="gold-pill" title="Gold">
            <Coin />
            <span key={p.gold} className="anim-pop inline-block">{p.gold}</span>
          </div>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white/5 text-lg transition hover:border-[var(--gold)] active:scale-90"
            onClick={() => {
              sfx.click();
              onSettings();
            }}
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>
      </div>
      <div className="hud-exp"><div style={{ width: `${(p.exp / p.expToNext) * 100}%` }} /></div>
    </header>
  );
}

export function BottomNav({ view, setView }: { view: ViewKey; setView: (v: ViewKey) => void }) {
  return (
    <nav className="nav-bar fixed inset-x-0 bottom-0 z-40 md:hidden">
      <div className="grid grid-cols-6">
        {NAV.map((n) => (
          <button
            key={n.key}
            className={`nav-btn ${view === n.key ? "active" : ""}`}
            onClick={() => {
              sfx.nav();
              setView(n.key);
            }}
          >
            <span className="ico">{n.icon}</span>
            {n.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
