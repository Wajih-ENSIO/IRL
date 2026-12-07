import { useMemo } from "react";
import { useGame } from "../game/GameContext";
import { LEVEL_COLORS } from "../game/config";
import { sfx } from "../game/sfx";
import { Sprite } from "./Sprite";
import { useSpriteScale } from "./HeroScene";

export function Ambience() {
  const flies = useMemo(
    () =>
      Array.from({ length: 8 }, () => ({
        l: 8 + Math.random() * 84,
        b: 4 + Math.random() * 40,
        d: Math.random() * 8,
        t: 6 + Math.random() * 5,
      })),
    []
  );
  return (
    <>
      <div className="bg-stars" />
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {flies.map((f, i) => (
          <span key={i} className="firefly" style={{ left: `${f.l}%`, bottom: `${f.b}%`, animationDelay: `${f.d}s`, animationDuration: `${f.t}s` }} />
        ))}
      </div>
    </>
  );
}

export function FxLayer() {
  const { toasts, bursts } = useGame();
  return (
    <>
      <div
        className="pointer-events-none fixed left-0 right-0 z-[200] flex flex-col items-center gap-2 px-4"
        style={{ top: "calc(76px + env(safe-area-inset-top, 0px))" }}
      >
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.icon && <span className="text-lg">{t.icon}</span>}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
      {bursts.map((b) =>
        b.pieces.map((p, i) => (
          <span
            key={b.id + "-" + i}
            className="spark"
            style={{
              left: b.x, top: b.y, width: p.size, height: p.size, background: p.color, boxShadow: `0 0 6px ${p.color}`,
              animationDelay: `${p.delay}s`,
              ["--dx" as string]: `${p.dx}px`, ["--dy" as string]: `${p.dy}px`, ["--rot" as string]: `${p.rot}deg`,
            }}
          />
        ))
      )}
    </>
  );
}

export function LevelUpOverlay() {
  const { levelUp, dismissLevelUp, state } = useGame();
  const scale = Math.min(useSpriteScale() + 1, 9);
  if (!levelUp) return null;
  const color = LEVEL_COLORS[(levelUp.level - 1) % LEVEL_COLORS.length];
  return (
    <div
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center gap-3 overflow-hidden p-6"
      style={{ background: "radial-gradient(circle at 50% 40%, rgba(60,30,110,.85), rgba(3,2,10,.96) 70%)", animation: "fadeIn .35s" }}
    >
      <div className="levelup-rays" />
      <div className="relative z-10 flex flex-col items-center gap-2">
        <div className="font-display text-xs font-bold uppercase tracking-[.4em] text-gold-bright">Your legend grows</div>
        <div className="levelup-title">LEVEL UP!</div>
        <div className="relative mt-2">
          <div className="rune-ring" style={{ inset: -18, borderColor: color }} />
          <div className="rune-ring" style={{ inset: -34, animationDirection: "reverse", opacity: 0.6 }} />
          <Sprite anim="gesture" scale={scale} style={{ filter: `drop-shadow(0 0 18px ${color})` }} />
        </div>
        <div className="font-pixel text-5xl font-bold text-white" style={{ textShadow: `0 0 24px ${color}` }}>
          {levelUp.level}
        </div>
        <div className="font-display text-lg font-bold tracking-wide text-gold">“{levelUp.title}”</div>
        <div className="mt-1 flex flex-wrap justify-center gap-2 text-sm">
          <span className="status-chip buff">💚 HP fully restored</span>
          <span className="status-chip buff">🪙 +{levelUp.goldBonus} gold</span>
        </div>
        <button
          className="btn-gold mt-4 min-w-[200px]"
          onClick={() => {
            sfx.click();
            dismissLevelUp();
          }}
        >
          Onward!
        </button>
        <div className="text-xs text-dim">HP {state.player.hp}/{state.player.maxHp}</div>
      </div>
    </div>
  );
}
