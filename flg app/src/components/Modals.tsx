import { useEffect, useRef, useState } from "react";
import { CLASSES, MOODS, TRACKERS, TRACKER_KEYS } from "../game/config";
import { useGame } from "../game/GameContext";
import { defaultState, dayRatio, dailies, finalizeDay, gainExp, keeperLine, normalize, nowTime, todayStr, uid } from "../game/logic";
import { sfx } from "../game/sfx";
import { Modal } from "./Ui";

export function EndDayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act } = useGame();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  useEffect(() => {
    if (open) { setText(""); setMood(null); }
  }, [open]);

  const ds = dailies(state);
  const done = ds.filter((t) => t.completedToday).length;
  const ratio = dayRatio(state);
  const already = state.daily.finalized;

  const save = () => {
    if (mood === null && !text.trim()) {
      sfx.error();
      return;
    }
    sfx.click();
    act((s, emit) => {
      s.journal.push({ id: uid("j"), date: todayStr(), time: nowTime(), text: text.trim(), mood });
      const first = !s.daily.finalized;
      finalizeDay(s, emit, mood);
      if (first) gainExp(s, 10, "WIS", emit, { noMult: true, label: "Rest bonus", gold: 10 });
      emit({ type: "toast", text: first ? "Day complete. Rest well, hero." : "Journal entry saved", icon: "🌙", kind: "info" });
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="mb-4 flex gap-3">
        <div className="npc-avatar">🧙</div>
        <div className="npc-speech">
          <strong>Keeper of the Campfire</strong>
          {keeperLine(ratio, state.player.name)}
        </div>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        {[
          { l: "Dailies", v: `${done}/${ds.length}` },
          { l: "EXP", v: state.daily.expEarned },
          { l: "Gold", v: state.daily.goldEarned },
        ].map((x) => (
          <div key={x.l} className="rounded-lg bg-black/30 py-2">
            <div className="font-pixel text-base font-bold text-gold-bright">{x.v}</div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-dim">{x.l}</div>
          </div>
        ))}
      </div>
      <label className="field-label">How are you feeling?</label>
      <div className="mb-4 grid grid-cols-5 gap-1.5">
        {MOODS.map((m, i) => (
          <button key={m.label} className={`pick !px-0 ${mood === i ? "on" : ""}`} onClick={() => { sfx.click(); setMood(i); }}>
            <div className="text-2xl leading-none">{m.icon}</div>
            <div className="mt-1 text-[9.5px]">{m.label}</div>
          </button>
        ))}
      </div>
      <textarea className="input mb-4 min-h-[110px] resize-y leading-relaxed" placeholder="I feel…" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn-gold w-full" onClick={save}>{already ? "Add Entry" : "Complete the Day"}</button>
      {!already && <p className="mt-2 text-center text-[11px] text-dim">Banks your streak & restores HP · +10 EXP rest bonus</p>}
      <button className="mt-1 w-full py-3 text-[13px] font-semibold text-dim" onClick={onClose}>Not Yet</button>
    </Modal>
  );
}

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act, replaceState, toast } = useGame();
  const [name, setName] = useState("");
  const [cls, setCls] = useState("Paladin");
  const [targets, setTargets] = useState<Record<string, string>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName(state.player.name);
    setCls(state.player.cls);
    setTargets(Object.fromEntries(TRACKER_KEYS.map((k) => [k, String(state.settings.targets[k])])));
    setConfirmReset(false);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    sfx.click();
    act((s, emit) => {
      s.player.name = name.trim() || "Paladin";
      s.player.cls = cls;
      TRACKER_KEYS.forEach((k) => {
        const v = parseFloat(targets[k]);
        if (v > 0) s.settings.targets[k] = v;
      });
      emit({ type: "toast", text: "Character sheet updated", icon: "✒️", kind: "good" });
    });
    onClose();
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `questline-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Save file exported", "good", "💾");
  };

  const importData = (f: File) => {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result));
        if (!data.player) throw new Error("bad");
        replaceState(normalize(data));
        toast("Save file loaded", "good", "📂");
        onClose();
      } catch {
        sfx.error();
        toast("That file isn't a valid save", "bad", "⚠️");
      }
    };
    r.readAsText(f);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="font-display text-xl font-black">Hero Settings</h3>
      <p className="mb-4 text-[13px] text-dim">Name your hero and tune your daily goals.</p>

      <div className="mb-4 grid grid-cols-[1fr_auto] gap-3">
        <div>
          <label className="field-label">Hero name</label>
          <input className="input" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="field-label">Class</label>
          <select className="input pr-9" value={cls} onChange={(e) => setCls(e.target.value)}>
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <label className="field-label">Daily tracker goals</label>
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        {TRACKER_KEYS.map((k) => (
          <div key={k} className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-black/20 px-3 py-1.5">
            <span className="text-lg">{TRACKERS[k].icon}</span>
            <input
              className="w-full bg-transparent py-1.5 font-pixel text-base font-bold outline-none"
              type="number" inputMode="decimal" value={targets[k] ?? ""}
              onChange={(e) => setTargets((t) => ({ ...t, [k]: e.target.value }))}
              aria-label={`${TRACKERS[k].label} goal`}
            />
            <span className="text-[11px] font-bold text-dim">{TRACKERS[k].unit}</span>
          </div>
        ))}
      </div>

      <button
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-[var(--line)] bg-black/20 px-4 py-3"
        onClick={() => act((s) => void (s.settings.sound = !s.settings.sound))}
      >
        <span className="text-[14px] font-semibold">🔊 Sound & vibration</span>
        <span className={`rounded-full px-3 py-0.5 font-pixel text-xs font-bold ${state.settings.sound ? "bg-emerald/20 text-emerald" : "bg-white/10 text-dim"}`}>
          {state.settings.sound ? "ON" : "OFF"}
        </span>
      </button>

      <button className="btn-gold w-full" onClick={save}>Save</button>

      <label className="field-label mt-5">Save data</label>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn-ghost" onClick={exportData}>💾 Export</button>
        <button className="btn-ghost" onClick={() => fileRef.current?.click()}>📂 Import</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
      </div>
      {confirmReset ? (
        <button
          className="btn-ghost btn-danger mt-2 w-full"
          onClick={() => { replaceState(defaultState()); toast("A fresh adventure begins", "info", "🌅"); onClose(); }}
        >
          Tap again — erase ALL progress
        </button>
      ) : (
        <button className="btn-ghost mt-2 w-full" onClick={() => setConfirmReset(true)}>⚠️ Reset adventure</button>
      )}
      <p className="mt-4 text-center text-[10.5px] leading-relaxed text-dim2">
        Hero sprite: “Animated Warrior” by Calciumtrice (CC-BY 3.0) via OpenGameArt.org
      </p>
      <button className="mt-1 w-full py-2 text-[13px] font-semibold text-dim" onClick={onClose}>Close</button>
    </Modal>
  );
}
