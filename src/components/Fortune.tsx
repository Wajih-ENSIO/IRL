import { useEffect, useRef, useState } from "react";
import { useGame } from "../game/GameContext";
import { rollFortune } from "../game/logic";
import { sfx } from "../game/sfx";

export function D20({ value, state }: { value: number | string; state: "idle" | "rolling" | "landed" | "crit" }) {
  return (
    <div className={`dice ${state === "rolling" ? "rolling" : ""} ${state === "landed" || state === "crit" ? "landed" : ""} ${state === "crit" ? "crit" : ""}`}>
      <svg width="86" height="86" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={state === "crit" ? "#ffe08a" : "#7b5bd6"} />
            <stop offset="1" stopColor={state === "crit" ? "#c48a22" : "#2a1d63"} />
          </linearGradient>
        </defs>
        <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="url(#dg)" stroke={state === "crit" ? "#fff3b0" : "#c9b5ff"} strokeWidth="3" strokeLinejoin="round" />
        <path d="M50 4 L50 30 L8 28 M50 30 L92 28 M50 30 L28 62 L72 62 L50 30 M28 62 L8 72 M72 62 L92 72 M28 62 L50 96 L72 62" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.6" strokeLinejoin="round" />
        <text x="50" y="58" textAnchor="middle" fontFamily="'Pixelify Sans', monospace" fontWeight="700" fontSize={String(value).length > 1 ? 26 : 30} fill="#fff" stroke="#000" strokeWidth="0.8" paintOrder="stroke">
          {value}
        </text>
      </svg>
    </div>
  );
}

const flavor = (r: number) =>
  r === 20 ? "NATURAL 20! The gods smile upon you." : r >= 15 ? "A mighty roll — fortune favours the bold." : r >= 8 ? "A fair roll. The road is kind." : r > 1 ? "A modest roll. Every coin counts." : "Critical fumble… but even failure pays a little.";

export function FortuneCard() {
  const { state, act } = useGame();
  const rolled = state.daily.fortune;
  const [rolling, setRolling] = useState(false);
  const [shown, setShown] = useState<number | string>(rolled ?? "20");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!rolling && rolled !== null) setShown(rolled);
  }, [rolled, rolling]);
  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const roll = () => {
    if (rolling || rolled !== null) return;
    setRolling(true);
    sfx.dice();
    timer.current = window.setInterval(() => setShown(1 + Math.floor(Math.random() * 20)), 70);
    window.setTimeout(() => {
      if (timer.current) clearInterval(timer.current);
      act((s, emit) => rollFortune(s, emit));
      setRolling(false);
    }, 1100);
  };

  const gold = rolled === null ? 0 : rolled === 1 ? 5 : rolled * 2 + (rolled === 20 ? 50 : 0);
  const st = rolling ? "rolling" : rolled === null ? "idle" : rolled === 20 ? "crit" : "landed";

  return (
    <div className="panel flex items-center gap-4 p-4">
      <button onClick={roll} disabled={rolled !== null || rolling} className="shrink-0 transition active:scale-90" aria-label="Roll the dice">
        <D20 value={shown} state={st} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[11px] font-bold uppercase tracking-[.16em] text-gold">Daily Fortune</div>
        {rolled === null ? (
          <>
            <div className="mt-0.5 text-[13px] text-dim">Roll the d20 once a day for bonus gold. Roll a 20 for a blessing!</div>
            <button className="btn-gold mt-2.5 !px-4 !py-2.5 !text-[12px]" onClick={roll} disabled={rolling}>
              {rolling ? "Rolling…" : "🎲 Roll d20"}
            </button>
          </>
        ) : (
          <div className="anim-pop">
            <div className="mt-0.5 text-[13.5px] font-semibold">{flavor(rolled)}</div>
            <div className="mt-1 font-pixel text-sm text-gold-bright">
              +{gold} gold{rolled === 20 ? " · +25 EXP · +10% EXP buff" : ""}
            </div>
            <div className="mt-0.5 text-[11px] text-dim2">Return tomorrow for another roll.</div>
          </div>
        )}
      </div>
    </div>
  );
}
