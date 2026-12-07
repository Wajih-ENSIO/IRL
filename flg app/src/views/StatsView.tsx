import { useMemo } from "react";
import { PageHead, SectionTitle } from "../components/Ui";
import { CAT_KEYS, CATEGORIES, STATS } from "../game/config";
import { useGame } from "../game/GameContext";
import { dateKey, statPoints } from "../game/logic";
import type { CatKey } from "../game/types";

function WeekChart() {
  const { state } = useGame();
  const days = useMemo(() => {
    const byDate = new Map(state.history.map((h) => [h.date, h]));
    const out: { key: string; label: string; exp: number; today: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dateKey(d);
      const exp = key === state.daily.date ? Math.max(byDate.get(key)?.exp || 0, state.daily.expEarned) : byDate.get(key)?.exp || 0;
      out.push({ key, label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3), exp, today: i === 0 });
    }
    return out;
  }, [state.history, state.daily]);
  const max = Math.max(50, ...days.map((d) => d.exp));
  return (
    <div className="panel p-4">
      <div className="flex h-40 items-end gap-2">
        {days.map((d, i) => (
          <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <div className="font-pixel text-[11px] font-bold text-gold-bright">{d.exp || ""}</div>
            <div
              className="w-full rounded-t-md"
              style={{
                height: `${Math.max(4, (d.exp / max) * 100)}%`,
                minHeight: 4,
                transformOrigin: "bottom",
                animation: `growY .8s ${i * 80}ms cubic-bezier(.22,1,.36,1) both`,
                background: d.today ? "linear-gradient(180deg,#ffe08a,#c48a22)" : d.exp ? "linear-gradient(180deg,#8a6bff,#3d2a87)" : "#1f1a3b",
                boxShadow: d.today ? "0 0 14px rgba(242,193,78,.5)" : undefined,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {days.map((d) => (
          <div key={d.key} className={`flex-1 text-center text-[10px] font-bold uppercase tracking-wider ${d.today ? "text-gold" : "text-dim"}`}>
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function Radar() {
  const { state } = useGame();
  const pts = STATS.map((s) => statPoints(state, s.key));
  const max = Math.max(10, ...pts);
  const C = 120, R = 82;
  const ang = (i: number) => -Math.PI / 2 + (i * Math.PI * 2) / STATS.length;
  const pos = (i: number, r: number) => [C + Math.cos(ang(i)) * r, C + Math.sin(ang(i)) * r];
  const poly = pts.map((p, i) => pos(i, (R * Math.max(0.06, p / max))).join(",")).join(" ");
  return (
    <div className="panel flex justify-center p-3">
      <svg viewBox="0 0 240 240" className="w-full max-w-[300px]">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={STATS.map((_, i) => pos(i, R * f).join(",")).join(" ")} fill="none" stroke="#3b2f66" strokeWidth="1" />
        ))}
        {STATS.map((s, i) => (
          <line key={s.key} x1={C} y1={C} x2={pos(i, R)[0]} y2={pos(i, R)[1]} stroke="#3b2f66" strokeWidth="1" />
        ))}
        <g style={{ transformOrigin: `${C}px ${C}px`, animation: "radarIn .9s cubic-bezier(.34,1.56,.64,1) both" }}>
          <polygon points={poly} fill="rgba(242,193,78,.22)" stroke="#f2c14e" strokeWidth="2" strokeLinejoin="round" />
          {pts.map((p, i) => {
            const [x, y] = pos(i, R * Math.max(0.06, p / max));
            return <circle key={i} cx={x} cy={y} r="3.5" fill={STATS[i].color} stroke="#fff" strokeWidth="1" />;
          })}
        </g>
        {STATS.map((s, i) => {
          const [x, y] = pos(i, R + 20);
          return (
            <g key={s.key}>
              <text x={x} y={y - 1} textAnchor="middle" fontFamily="'Pixelify Sans', monospace" fontWeight="700" fontSize="12" fill={s.color}>{s.key}</text>
              <text x={x} y={y + 11} textAnchor="middle" fontFamily="'Pixelify Sans', monospace" fontSize="10" fill="#9b8fb5">{8 + pts[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function StatsView() {
  const { state } = useGame();
  const last = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 29);
    const ck = dateKey(cutoff);
    const entries = state.history.filter((h) => h.date >= ck && h.date !== state.daily.date);
    const cats: Record<CatKey, number> = { health: 0, work: 0, studies: 0, personal: 0, rel: 0 };
    entries.forEach((h) => CAT_KEYS.forEach((k) => (cats[k] += h.cats?.[k] || 0)));
    CAT_KEYS.forEach((k) => (cats[k] += state.daily.catCounts[k] || 0));
    const week = state.history.filter((h) => h.date !== state.daily.date).slice(-6);
    const days = week.length + 1;
    const exp = week.reduce((a, h) => a + h.exp, 0) + state.daily.expEarned;
    const quests = week.reduce((a, h) => a + h.tasksCompleted, 0) + state.daily.questsDone;
    const perfect = state.history.filter((h) => h.perfect).length;
    const best = state.history.reduce((a, h) => Math.max(a, h.exp), state.daily.expEarned);
    return { cats, exp, quests, days, perfect, best };
  }, [state.history, state.daily]);

  const totalCats = Math.max(1, CAT_KEYS.reduce((a, k) => a + last.cats[k], 0));
  const summary = [
    { l: "Days tracked", v: `${state.history.length}`, c: "#ffe08a" },
    { l: "Week EXP", v: last.exp, c: "#b36bff" },
    { l: "Week quests", v: last.quests, c: "#22c997" },
    { l: "Best day EXP", v: last.best, c: "#ff9a3d" },
    { l: "Flawless days", v: last.perfect || state.lifetime.perfectDays, c: "#f43f7e" },
    { l: "Gold earned", v: state.lifetime.goldEarned, c: "#ffd34d" },
  ];

  return (
    <div className="view-in mx-auto max-w-4xl">
      <PageHead title="Campaign Log" sub="Tangible evidence of your consistency." />
      <div className="mb-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3 stagger">
        {summary.map((s) => (
          <div key={s.l} className="panel flex items-center justify-between px-4 py-3">
            <span className="text-[12px] font-medium text-dim">{s.l}</span>
            <span className="font-pixel text-xl font-bold" style={{ color: s.c }}>{s.v}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-x-5 md:grid-cols-2">
        <div>
          <SectionTitle>EXP · Last 7 Days</SectionTitle>
          <WeekChart />
        </div>
        <div>
          <SectionTitle>Ability Radar</SectionTitle>
          <Radar />
        </div>
      </div>

      <SectionTitle>Quest Focus · Last 30 Days</SectionTitle>
      <div className="panel space-y-3 p-4">
        {CAT_KEYS.map((k, i) => (
          <div key={k}>
            <div className="mb-1 flex items-center justify-between text-[12px] font-semibold">
              <span>{CATEGORIES[k].icon} {CATEGORIES[k].label}</span>
              <span className="font-pixel text-dim">{last.cats[k]}</span>
            </div>
            <div className="mini-bar !h-2.5">
              <div className="mini-fill" style={{ width: `${(last.cats[k] / totalCats) * 100}%`, background: CATEGORIES[k].color, boxShadow: `0 0 8px ${CATEGORIES[k].color}`, transitionDelay: `${i * 60}ms` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
