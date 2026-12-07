import { useEffect, useState } from "react";
import { TRACKERS } from "../game/config";
import { useGame } from "../game/GameContext";
import { adjustTracker, getTarget, setTracker } from "../game/logic";
import { sfx } from "../game/sfx";
import type { TrackerKey } from "../game/types";

export function TrackerCard({ k }: { k: TrackerKey }) {
  const { state, act } = useGame();
  const t = TRACKERS[k];
  const tr = state.daily.trackers[k];
  const target = getTarget(state, k);
  const fmt = (v: number) => (k === "steps" || k === "calories" ? String(Math.round(v)) : String(Math.round(v * 100) / 100));
  const [draft, setDraft] = useState(fmt(tr.value));
  useEffect(() => setDraft(fmt(tr.value)), [tr.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const pct = Math.min(100, (tr.value / target) * 100);

  const commit = () => {
    const v = parseFloat(draft);
    act((s, emit) => setTracker(s, k, isNaN(v) ? 0 : v, emit));
  };

  return (
    <div className={`tracker ${tr.rewarded ? "done" : ""}`}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <span className="text-base" style={{ filter: tr.rewarded ? "drop-shadow(0 0 6px gold)" : undefined }}>{t.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[10px] font-bold uppercase leading-none tracking-[.12em] text-dim">{t.label}</div>
        </div>
        {tr.rewarded ? (
          <span key="ok" className="anim-pop rounded-md bg-emerald/15 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald">✓ DONE</span>
        ) : (
          <span className="rounded-md bg-gold/10 px-1.5 py-0.5 font-pixel text-[10.5px] font-bold text-gold">+{t.exp}</span>
        )}
      </div>
      <div className="mb-1.5 flex items-baseline gap-1">
        <input
          className="tracker-input"
          type="number"
          inputMode="decimal"
          step={t.step}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          aria-label={`${t.label} value`}
        />
        <span className="shrink-0 font-pixel text-[11px] font-bold text-dim2">/{target}{t.unit}</span>
      </div>
      <div className="mini-bar mb-2.5">
        <div
          className="mini-fill"
          style={{
            width: `${pct}%`,
            background: tr.rewarded ? "linear-gradient(90deg,#22c997,#ffd34d)" : "linear-gradient(90deg,#6d3bd4,#5b8cff,#f2c14e)",
            boxShadow: tr.rewarded ? "0 0 8px rgba(242,193,78,.7)" : undefined,
          }}
        />
      </div>
      <div className="flex gap-1.5">
        {t.buttons.map((b) => (
          <button
            key={b.l}
            className="t-btn"
            onClick={() => {
              sfx.click();
              act((s, emit) => adjustTracker(s, k, b.d, emit));
            }}
          >
            {b.l}
          </button>
        ))}
      </div>
    </div>
  );
}
