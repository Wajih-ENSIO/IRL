import { useEffect, useState } from "react";
import { QuestItem } from "../components/QuestItem";
import { Empty, Modal, PageHead } from "../components/Ui";
import { CAT_KEYS, CATEGORIES, DIFFICULTIES, STATS } from "../game/config";
import { useGame } from "../game/GameContext";
import { deleteTask, saveTask } from "../game/logic";
import { sfx } from "../game/sfx";
import type { CatKey, Stat, Task } from "../game/types";

function QuestForm({ open, task, onClose }: { open: boolean; task: Task | null; onClose: () => void }) {
  const { act } = useGame();
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState<CatKey>("personal");
  const [stat, setStat] = useState<Stat>("WIS");
  const [exp, setExp] = useState(15);
  const [recurring, setRecurring] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (!open) return;
    setConfirmDel(false);
    if (task) {
      setTitle(task.title); setCat(task.cat); setStat(task.stat); setExp(task.exp); setRecurring(task.recurring);
    } else {
      setTitle(""); setCat("personal"); setStat("WIS"); setExp(15); setRecurring(false);
    }
  }, [open, task]);

  const save = () => {
    if (!title.trim()) {
      sfx.error();
      setShake((s) => s + 1);
      return;
    }
    sfx.click();
    act((s, emit) => saveTask(s, { id: task?.id, title: title.trim(), cat, stat, exp, recurring }, emit));
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="font-display text-xl font-black">{task ? "Edit Quest" : "New Quest"}</h3>
      <p className="mb-4 text-[13px] text-dim">{task ? "Reforge this quest." : "What needs doing, adventurer?"}</p>

      <div className="mb-4" key={shake} style={shake ? { animation: "shake .3s" } : undefined}>
        <label className="field-label">Title</label>
        <input
          className="input" autoFocus value={title} maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder="e.g. Read chapter 3"
        />
      </div>

      <div className="mb-4">
        <label className="field-label">Type</label>
        <div className="grid grid-cols-2 gap-2">
          <button className={`pick ${!recurring ? "on" : ""}`} onClick={() => setRecurring(false)}>⚡ One-Off</button>
          <button className={`pick ${recurring ? "on" : ""}`} onClick={() => setRecurring(true)}>↻ Daily</button>
        </div>
      </div>

      <div className="mb-4">
        <label className="field-label">Category</label>
        <div className="grid grid-cols-5 gap-1.5">
          {CAT_KEYS.map((k) => (
            <button
              key={k}
              className={`pick !px-1 ${cat === k ? "on" : ""}`}
              onClick={() => { setCat(k); setStat(CATEGORIES[k].stat); }}
            >
              <div className="text-lg leading-none">{CATEGORIES[k].icon}</div>
              <div className="mt-1 text-[10px]">{CATEGORIES[k].label}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="field-label">Trains ability</label>
        <div className="grid grid-cols-6 gap-1.5">
          {STATS.map((s) => (
            <button
              key={s.key}
              className={`pick !px-0 !py-2 font-pixel ${stat === s.key ? "on" : ""}`}
              style={stat === s.key ? { color: s.color, borderColor: s.color, background: s.color + "22", boxShadow: `0 0 12px ${s.color}44` } : undefined}
              onClick={() => setStat(s.key)}
              title={s.name}
            >
              {s.key}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5">
        <label className="field-label">Difficulty</label>
        <div className="grid grid-cols-4 gap-1.5">
          {DIFFICULTIES.map((d) => (
            <button key={d.exp} className={`pick !px-1 ${exp === d.exp ? "on" : ""}`} onClick={() => setExp(d.exp)}>
              <div className="text-lg leading-none">{d.icon}</div>
              <div className="mt-1 text-[10px]">{d.label}</div>
              <div className="font-pixel text-[11px] opacity-80">{d.die} · {d.exp}</div>
            </button>
          ))}
        </div>
      </div>

      <button className="btn-gold w-full" onClick={save}>{task ? "Save Changes" : "Add Quest"}</button>
      {task &&
        (confirmDel ? (
          <button
            className="btn-ghost btn-danger mt-2 w-full"
            onClick={() => { sfx.error(); act((s, emit) => deleteTask(s, task.id, emit)); onClose(); }}
          >
            Really abandon this quest?
          </button>
        ) : (
          <button className="btn-ghost mt-2 w-full" onClick={() => setConfirmDel(true)}>🗑️ Delete quest</button>
        ))}
      <button className="mt-1 w-full py-3 text-[13px] font-semibold text-dim" onClick={onClose}>Cancel</button>
    </Modal>
  );
}

type Filter = "all" | "daily" | "oneoff" | "done";

export function QuestsView() {
  const { state } = useGame();
  const [filter, setFilter] = useState<Filter>("all");
  const [cat, setCat] = useState<CatKey | "all">("all");
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const list = state.tasks
    .filter((t) => (cat === "all" ? true : t.cat === cat))
    .filter((t) =>
      filter === "all" ? true : filter === "daily" ? t.recurring : filter === "oneoff" ? !t.recurring && !t.completedToday : t.completedToday
    )
    .sort((a, b) => Number(a.completedToday) - Number(b.completedToday));

  const open = (t: Task | null) => { setEditing(t); setFormOpen(true); };
  const filters: [Filter, string][] = [["all", "All"], ["daily", "Daily"], ["oneoff", "One-Off"], ["done", "Done"]];

  return (
    <div className="view-in mx-auto max-w-3xl">
      <PageHead title="Quest Board" sub="Everything you're working on. Tap a quest to complete it." />

      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {filters.map(([k, l]) => (
          <button key={k} className={`pick font-display uppercase tracking-wider ${filter === k ? "on" : ""}`} onClick={() => { sfx.click(); setFilter(k); }}>
            {l}
          </button>
        ))}
      </div>
      <div className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1" style={{ scrollbarWidth: "none" }}>
        <button className={`pick shrink-0 ${cat === "all" ? "on" : ""}`} onClick={() => setCat("all")}>All</button>
        {CAT_KEYS.map((k) => (
          <button key={k} className={`pick shrink-0 ${cat === k ? "on" : ""}`} onClick={() => setCat(k)}>
            {CATEGORIES[k].icon} {CATEGORIES[k].label}
          </button>
        ))}
      </div>

      <div className="space-y-2 pb-20 stagger" key={filter + cat}>
        {list.length === 0 ? (
          <Empty icon="📜">No quests here. Tap the + button to forge a new one.</Empty>
        ) : (
          list.map((t) => <QuestItem key={t.id} task={t} onEdit={open} />)
        )}
      </div>

      <button className="fab right-5 md:right-10" style={{ bottom: "calc(86px + env(safe-area-inset-bottom, 0px))" }} onClick={() => { sfx.click(); open(null); }} aria-label="Add quest">
        +
      </button>
      <QuestForm open={formOpen} task={editing} onClose={() => setFormOpen(false)} />
    </div>
  );
}
