import { Empty, PageHead } from "../components/Ui";
import { MOODS } from "../game/config";
import { useGame } from "../game/GameContext";
import { sfx } from "../game/sfx";

export function JournalView({ onEndDay }: { onEndDay: () => void }) {
  const { state } = useGame();
  const entries = [...state.journal].reverse();
  return (
    <div className="view-in mx-auto max-w-2xl">
      <PageHead
        title="Journal"
        sub="Your nightly check-ins with the Keeper."
        right={<button className="btn-gold !px-4 !py-2.5 !text-[11px]" onClick={() => { sfx.click(); onEndDay(); }}>✒️ Write</button>}
      />
      {entries.length === 0 ? (
        <Empty icon="📖">
          No journal entries yet.
          <br />
          Tap “End Day” tonight to speak with the Keeper.
        </Empty>
      ) : (
        <div className="space-y-3 pb-4 stagger">
          {entries.map((j) => (
            <div key={j.id} className="panel relative overflow-hidden p-4 pl-5">
              <div className="absolute inset-y-0 left-0 w-1 bg-gold" style={{ boxShadow: "0 0 12px var(--gold)" }} />
              <div className="mb-1.5 flex items-center gap-2">
                {j.mood !== null && j.mood !== undefined && MOODS[j.mood] && (
                  <span className="text-xl" title={MOODS[j.mood].label}>{MOODS[j.mood].icon}</span>
                )}
                <span className="font-display text-[10.5px] font-bold uppercase tracking-[.16em] text-gold">
                  {j.date} · {j.time}
                </span>
                {j.mood !== null && j.mood !== undefined && MOODS[j.mood] && (
                  <span className="ml-auto text-[11px] font-semibold text-dim">{MOODS[j.mood].label}</span>
                )}
              </div>
              <p className="whitespace-pre-wrap text-[14px] leading-relaxed">{j.text || <em className="text-dim">No words today — just rest.</em>}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
