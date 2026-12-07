import { HeroScene } from "../components/HeroScene";
import { FortuneCard } from "../components/Fortune";
import { QuestItem } from "../components/QuestItem";
import { TrackerCard } from "../components/TrackerCard";
import { SectionTitle } from "../components/Ui";
import { TRACKER_KEYS } from "../game/config";
import { useGame } from "../game/GameContext";
import { dailies, dayRatio } from "../game/logic";
import { sfx } from "../game/sfx";

function greeting(name: string) {
  const h = new Date().getHours();
  const g = h < 5 ? "Still awake" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return `${g}, ${name}.`;
}

function Collapse({
  label, count, open, onToggle, children,
}: { label: string; count: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <button
        className="panel flex w-full items-center gap-3 px-4 py-3 text-left transition active:scale-[.99]"
        onClick={() => {
          sfx.click();
          onToggle();
        }}
        aria-expanded={open}
      >
        <span className={`font-display text-[12px] font-bold uppercase tracking-[.16em] ${open ? "text-gold-bright" : "text-dim"}`}>{label}</span>
        <span className="ml-auto rounded-full bg-gold/10 px-2.5 py-0.5 font-pixel text-xs font-bold text-gold">{count}</span>
        <span className="text-dim transition-transform duration-300" style={{ transform: open ? "rotate(180deg)" : "none" }}>▾</span>
      </button>
      <div className="grid transition-[grid-template-rows] duration-300 ease-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden">
          <div className="space-y-2 pb-1 pt-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function TodayView({ onEndDay, goQuests }: { onEndDay: () => void; goQuests: () => void }) {
  const { state, act } = useGame();
  const ds = dailies(state);
  const doneCount = ds.filter((t) => t.completedToday).length;
  const oneOff = state.tasks.filter((t) => !t.recurring && (!t.completedToday || t.completedOn === state.daily.date));
  const pendingOne = oneOff.filter((t) => !t.completedToday).length;
  const pct = Math.round(dayRatio(state) * 100);
  const toggle = (k: "dailyOpen" | "oneOffOpen") => act((s) => void (s.ui[k] = !s.ui[k]));

  return (
    <div className="view-in grid gap-6 lg:grid-cols-[minmax(340px,430px)_1fr]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <HeroScene />
        <div className="mt-4"><FortuneCard /></div>
      </div>

      <div>
        <div className="mb-4">
          <h1 className="page-title">{greeting(state.player.name)}</h1>
          <p className="page-sub">Your quest log for today · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>

        <div className="mb-1 grid grid-cols-3 gap-2 stagger">
          {[
            { l: "EXP today", v: state.daily.expEarned, i: "✨", c: "#ffe08a" },
            { l: "Quests", v: state.daily.questsDone, i: "📜", c: "#aaf3d9" },
            { l: "Streak", v: `${state.streak.current}d`, i: "🔥", c: "#ff9a3d" },
          ].map((x) => (
            <div key={x.l} className="panel px-3 py-2.5 text-center">
              <div className="font-pixel text-xl font-bold leading-none" style={{ color: x.c }}>
                <span className="mr-1 text-base">{x.i}</span>
                <span key={String(x.v)} className="anim-pop inline-block">{x.v}</span>
              </div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[.12em] text-dim">{x.l}</div>
            </div>
          ))}
        </div>

        <SectionTitle>Daily Trackers</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5 stagger">
          {TRACKER_KEYS.map((k) => (
            <TrackerCard key={k} k={k} />
          ))}
        </div>

        <Collapse label="Daily Quests" count={`${doneCount}/${ds.length}`} open={state.ui.dailyOpen} onToggle={() => toggle("dailyOpen")}>
          {ds.length === 0 && <div className="py-3 text-center text-sm text-dim">No daily quests. Forge some on the Quest Board.</div>}
          <div className="mb-2 flex items-center gap-2">
            <div className="mini-bar flex-1"><div className="mini-fill" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#22c997,#ffd34d)" }} /></div>
            <span className="font-pixel text-xs text-dim">{pct}%</span>
          </div>
          {ds.map((t) => <QuestItem key={t.id} task={t} />)}
        </Collapse>

        <Collapse label="One-Off Quests" count={String(pendingOne)} open={state.ui.oneOffOpen} onToggle={() => toggle("oneOffOpen")}>
          {oneOff.length === 0 && (
            <div className="py-3 text-center text-sm text-dim">
              No one-off quests.{" "}
              <button className="font-bold text-gold underline" onClick={goQuests}>Add one</button>
            </div>
          )}
          {oneOff.map((t) => <QuestItem key={t.id} task={t} />)}
        </Collapse>

        <button className="btn-gold mt-6 w-full !py-4" onClick={() => { sfx.click(); onEndDay(); }}>
          🌙 Make Camp · End Day
        </button>
        <p className="mt-2 text-center text-[11px] text-dim2">Record your journal, bank your streak, and rest.</p>
      </div>
    </div>
  );
}
