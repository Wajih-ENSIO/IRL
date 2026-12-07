import { useMemo } from "react";
import { HeroSprite, useSpriteScale } from "../components/HeroScene";
import { Bar, PageHead, SectionTitle } from "../components/Ui";
import { ACHIEVEMENTS, LEVEL_COLORS, STATS } from "../game/config";
import { useGame } from "../game/GameContext";
import { dateKey, fmtMod, getStatuses, getTitle, statMod, statPoints, statProgress, statScore } from "../game/logic";
import { sfx } from "../game/sfx";

const HEAT = ["#1a1536", "#4a3a1c", "#7c5a1f", "#c9962e", "#ffd34d"];

export function Heatmap() {
  const { state } = useGame();
  const cells = useMemo(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - (14 * 7 + today.getDay()));
    const byDate = new Map(state.history.map((h) => [h.date, h.exp]));
    byDate.set(state.daily.date, Math.max(byDate.get(state.daily.date) || 0, state.daily.expEarned));
    const out: { key: string; exp: number; future: boolean }[] = [];
    for (let i = 0; i < 15 * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = dateKey(d);
      out.push({ key, exp: byDate.get(key) || 0, future: d > today });
    }
    return out;
  }, [state.history, state.daily.date, state.daily.expEarned]);
  const lvl = (e: number) => (e <= 0 ? 0 : e < 30 ? 1 : e < 70 ? 2 : e < 120 ? 3 : 4);
  return (
    <div className="panel p-4">
      <div className="grid gap-[3px]" style={{ gridTemplateRows: "repeat(7, auto)", gridAutoFlow: "column", gridAutoColumns: "1fr" }}>
        {cells.map((c, i) => (
          <div
            key={c.key}
            className="heat"
            title={`${c.key}: ${c.exp} EXP`}
            style={{
              background: c.future ? "transparent" : HEAT[lvl(c.exp)],
              boxShadow: lvl(c.exp) === 4 ? "0 0 6px rgba(255,211,77,.6)" : undefined,
              animation: `pop .4s ${i * 6}ms both`,
              outline: c.key === state.daily.date ? "1px solid #fff" : undefined,
            }}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] font-bold uppercase tracking-wider text-dim2">
        Less {HEAT.map((h) => <span key={h} className="heat inline-block !w-3" style={{ background: h }} />)} More
      </div>
    </div>
  );
}

export function HeroView({ onSettings }: { onSettings: () => void }) {
  const { state, cue } = useGame();
  const p = state.player;
  const scale = Math.min(useSpriteScale(), 7);
  const color = LEVEL_COLORS[(p.level - 1) % LEVEL_COLORS.length];
  const statuses = getStatuses(state);
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  const habits = state.tasks.filter((t) => t.recurring).sort((a, b) => b.streak - a.streak);
  const totalExp = (() => {
    let t = p.exp;
    for (let l = 1; l < p.level; l++) t += 150 + (l - 1) * 60;
    return t;
  })();

  return (
    <div className="view-in mx-auto max-w-4xl">
      <PageHead title="Character Sheet" sub="The hero behind the quests." right={<button className="btn-ghost" onClick={onSettings}>✒️ Edit</button>} />

      <div className="grid gap-5 md:grid-cols-[minmax(260px,320px)_1fr]">
        <div className="panel-ornate flex flex-col items-center px-4 pb-5 pt-6">
          <div
            className="relative flex cursor-pointer items-end justify-center"
            style={{ width: 32 * scale + 20, height: 32 * scale + 6 }}
            onClick={() => { sfx.slash(); cue("attack"); }}
          >
            <div className="rune-ring" style={{ inset: 6, borderColor: color + "88" }} />
            <div className="rune-ring" style={{ inset: -6, animationDirection: "reverse", borderStyle: "dotted", borderColor: color + "55" }} />
            <div className="absolute inset-4 rounded-full" style={{ background: `radial-gradient(circle, ${color}33, transparent 70%)` }} />
            <HeroSprite scale={scale} walkIn={false} />
          </div>
          <div className="mt-2 font-display text-xl font-black">{p.name}</div>
          <div className="font-display text-[11px] font-bold uppercase tracking-[.18em] text-gold">
            Level {p.level} {p.cls}
          </div>
          <div className="text-[13px] italic text-dim">“{getTitle(p.level)}”</div>
          <div className="mt-4 w-full space-y-2">
            <Bar kind="hp" pct={(p.hp / p.maxHp) * 100} label={`HP ${p.hp}/${p.maxHp}`} />
            <Bar kind="exp" pct={(p.exp / p.expToNext) * 100} label={`${p.exp}/${p.expToNext} EXP`} />
          </div>
          <div className="mt-4 grid w-full grid-cols-3 gap-2 text-center">
            {[
              { l: "Total EXP", v: totalExp },
              { l: "Gold", v: p.gold },
              { l: "Best streak", v: `${state.streak.best}d` },
            ].map((x) => (
              <div key={x.l} className="rounded-lg bg-black/25 py-2">
                <div className="font-pixel text-base font-bold text-gold-bright">{x.v}</div>
                <div className="text-[9px] font-bold uppercase tracking-wider text-dim">{x.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle>Ability Scores</SectionTitle>
          <div className="grid grid-cols-3 gap-2.5 stagger">
            {STATS.map((s) => {
              const score = statScore(state, s.key);
              return (
                <div key={s.key} className="ability" style={{ ["--c" as string]: s.color }} title={s.desc}>
                  <div className="font-display text-[10px] font-bold uppercase tracking-[.14em]" style={{ color: s.color }}>
                    {s.name}
                  </div>
                  <div className="my-0.5 font-pixel text-[34px] font-bold leading-none">{score}</div>
                  <div className="ability-mod">{fmtMod(statMod(score))}</div>
                  <div className="mini-bar mx-2 mt-2.5">
                    <div className="mini-fill" style={{ width: `${statProgress(state, s.key) * 100}%`, background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
                  </div>
                  <div className="mt-1 text-[9.5px] font-semibold text-dim2">+{statPoints(state, s.key)} earned · {s.key}</div>
                </div>
              );
            })}
          </div>

          <SectionTitle>Status Effects</SectionTitle>
          <div className="panel space-y-2 p-3">
            {statuses.length === 0 && <div className="py-1 text-center text-sm text-dim">No active effects. Build a streak for buffs!</div>}
            {statuses.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <span className={`status-chip ${s.kind} !text-base`}>{s.icon}</span>
                <div>
                  <div className="text-[13px] font-bold">{s.name}</div>
                  <div className="text-[11.5px] text-dim">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SectionTitle right={<span className="font-pixel text-gold">🔥 {state.streak.current}d</span>}>Habit Streaks</SectionTitle>
      <Heatmap />
      {habits.length > 0 && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {habits.map((h) => (
            <div key={h.id} className="panel flex items-center gap-3 px-3 py-2.5">
              <span className={h.streak > 0 ? "text-lg" : "text-lg opacity-30 grayscale"}>🔥</span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{h.title}</span>
              <span className="font-pixel text-sm font-bold text-gold">{h.streak}d</span>
            </div>
          ))}
        </div>
      )}

      <SectionTitle right={<span className="font-pixel text-gold">{unlocked}/{ACHIEVEMENTS.length}</span>}>Achievements</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5 pb-4 sm:grid-cols-4 md:grid-cols-5">
        {ACHIEVEMENTS.map((a) => {
          const on = !!state.achievements[a.id];
          return (
            <div key={a.id} className={`badge ${on ? "unlocked" : "locked"}`} title={a.desc}>
              <div className="b-ico text-3xl">{on ? a.icon : "🔒"}</div>
              <div className="mt-1 font-display text-[10.5px] font-bold leading-tight">{a.name}</div>
              <div className="mt-0.5 text-[9.5px] leading-tight text-dim">{a.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

