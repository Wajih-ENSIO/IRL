import { useEffect, useState } from "react";
import { Coin, Empty, Modal, PageHead, SectionTitle } from "../components/Ui";
import { REWARD_ICONS } from "../game/config";
import { useGame } from "../game/GameContext";
import { buyReward, uid } from "../game/logic";
import { sfx } from "../game/sfx";
import type { Reward } from "../game/types";

function RewardForm({ open, reward, onClose }: { open: boolean; reward: Reward | null; onClose: () => void }) {
  const { act } = useGame();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("🎁");
  const [cost, setCost] = useState(50);
  const [desc, setDesc] = useState("");
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (!open) return;
    setConfirm(false);
    setName(reward?.name ?? ""); setIcon(reward?.icon ?? "🎁"); setCost(reward?.cost ?? 50); setDesc(reward?.desc ?? "");
  }, [open, reward]);

  const save = () => {
    if (!name.trim()) return sfx.error();
    sfx.click();
    act((s, emit) => {
      const c = Math.max(5, Math.round(cost || 5));
      if (reward) {
        const r = s.rewards.find((x) => x.id === reward.id);
        if (r) Object.assign(r, { name: name.trim(), icon, cost: c, desc: desc.trim() });
      } else {
        s.rewards.push({ id: uid("rw"), name: name.trim(), icon, cost: c, desc: desc.trim() });
      }
      emit({ type: "toast", text: reward ? "Reward updated" : "New reward stocked in the tavern", icon: "🍺", kind: "good" });
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="font-display text-xl font-black">{reward ? "Edit Reward" : "Stock a Reward"}</h3>
      <p className="mb-4 text-[13px] text-dim">Real-life treats you can buy with gold.</p>
      <div className="mb-4">
        <label className="field-label">Name</label>
        <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ice cream run" autoFocus />
      </div>
      <div className="mb-4">
        <label className="field-label">Icon</label>
        <div className="grid grid-cols-8 gap-1.5">
          {REWARD_ICONS.map((i) => (
            <button key={i} className={`pick !px-0 !py-1.5 text-xl ${icon === i ? "on" : ""}`} onClick={() => setIcon(i)}>{i}</button>
          ))}
        </div>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">Cost (gold)</label>
          <input className="input font-pixel" type="number" inputMode="numeric" min={5} value={cost} onChange={(e) => setCost(parseInt(e.target.value) || 0)} />
        </div>
        <div>
          <label className="field-label">Note</label>
          <input className="input" value={desc} maxLength={50} onChange={(e) => setDesc(e.target.value)} placeholder="optional" />
        </div>
      </div>
      <button className="btn-gold w-full" onClick={save}>{reward ? "Save" : "Stock It"}</button>
      {reward &&
        (confirm ? (
          <button className="btn-ghost btn-danger mt-2 w-full" onClick={() => { act((s) => void (s.rewards = s.rewards.filter((r) => r.id !== reward.id))); onClose(); }}>
            Really remove?
          </button>
        ) : (
          <button className="btn-ghost mt-2 w-full" onClick={() => setConfirm(true)}>🗑️ Remove reward</button>
        ))}
      <button className="mt-1 w-full py-3 text-[13px] font-semibold text-dim" onClick={onClose}>Cancel</button>
    </Modal>
  );
}

export function TavernView() {
  const { state, act, burst } = useGame();
  const [editing, setEditing] = useState<Reward | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [bought, setBought] = useState<string | null>(null);
  const gold = state.player.gold;

  const buy = (r: Reward) => {
    if (gold < r.cost) {
      sfx.error();
    }
    act((s, emit) => {
      if (buyReward(s, r.id, emit)) {
        setBought(r.id);
        setTimeout(() => setBought(null), 900);
      }
    });
  };

  return (
    <div className="view-in mx-auto max-w-4xl">
      <PageHead
        title="The Gilded Tavern"
        sub="Spend your hard-earned gold on real rewards."
        right={
          <div className="gold-pill !text-lg !px-4 !py-2"><Coin /><span key={gold} className="anim-pop inline-block">{gold}</span></div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 stagger">
        {state.rewards.map((r) => {
          const can = gold >= r.cost;
          return (
            <div key={r.id} className={`shop-card ${can ? "can" : ""} ${bought === r.id ? "anim-pop" : ""}`}>
              <div className="flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--line-hi)] bg-black/30 text-3xl" style={{ animation: can ? "bob 3s ease-in-out infinite" : undefined, filter: can ? undefined : "grayscale(.7)" }}>
                  {r.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-[15px] font-bold">{r.name}</div>
                  <div className="text-[12px] text-dim">{r.desc || "A well-earned treat."}</div>
                </div>
                <button className="-mr-1 -mt-1 h-8 w-8 rounded-lg text-dim hover:bg-white/5 hover:text-parch" onClick={() => { sfx.click(); setEditing(r); setFormOpen(true); }} aria-label={`Edit ${r.name}`}>⋯</button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center gap-1.5 font-pixel text-base font-bold text-gold-bright"><Coin />{r.cost}</div>
                <div className="mini-bar flex-1"><div className="mini-fill" style={{ width: `${Math.min(100, (gold / r.cost) * 100)}%`, background: can ? "linear-gradient(90deg,#22c997,#ffd34d)" : "#5a4896" }} /></div>
                <button
                  className="btn-gold !px-4 !py-2 !text-[12px]"
                  disabled={!can}
                  onClick={(e) => {
                    burst(e.clientX, e.clientY);
                    buy(r);
                  }}
                >
                  Buy
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn-ghost mt-3 w-full border-dashed" onClick={() => { sfx.click(); setEditing(null); setFormOpen(true); }}>
        ＋ Stock a new reward
      </button>

      <SectionTitle>Satchel · Recent Purchases</SectionTitle>
      {state.inventory.length === 0 ? (
        <Empty icon="🎒">Your satchel is empty. Complete quests, earn gold, treat yourself.</Empty>
      ) : (
        <div className="space-y-2 pb-4">
          {state.inventory.slice(0, 12).map((i) => (
            <div key={i.id} className="panel flex items-center gap-3 px-3 py-2.5">
              <span className="text-2xl">{i.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13.5px] font-semibold">{i.name}</div>
                <div className="text-[11px] text-dim">{i.date} · {i.time}</div>
              </div>
              <div className="font-pixel text-sm text-dim">−{i.cost}🪙</div>
            </div>
          ))}
        </div>
      )}
      <RewardForm open={formOpen} reward={editing} onClose={() => setFormOpen(false)} />
    </div>
  );
}
