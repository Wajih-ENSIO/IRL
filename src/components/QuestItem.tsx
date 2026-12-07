import { useState } from "react";
import { CATEGORIES } from "../game/config";
import { useGame } from "../game/GameContext";
import { toggleTask } from "../game/logic";
import { sfx } from "../game/sfx";
import type { Task } from "../game/types";

export function QuestItem({ task, onEdit }: { task: Task; onEdit?: (t: Task) => void }) {
  const { act } = useGame();
  const [flash, setFlash] = useState(false);
  const cat = CATEGORIES[task.cat] || CATEGORIES.personal;
  const done = task.completedToday;

  const click = () => {
    if (!done) {
      setFlash(true);
      setTimeout(() => setFlash(false), 900);
    } else sfx.click();
    act((s, emit) => toggleTask(s, task.id, emit));
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`quest ${done ? "done" : ""} ${flash ? "just-done" : ""}`}
      style={{ ["--c" as string]: cat.color }}
      onClick={click}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), click())}
    >
      <div className="rune"><span>✓</span></div>
      <div className="min-w-0 flex-1">
        <div className="q-title truncate text-[14.5px] font-semibold">{task.title}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-dim">
          <span className="inline-flex items-center gap-1">
            <span>{cat.icon}</span>
            {cat.label}
          </span>
          <span>· {task.stat}</span>
          {task.recurring && <span>· ↻ daily</span>}
          {task.recurring && task.streak > 0 && (
            <span className="font-bold text-[#ff9a3d]">· 🔥 {task.streak}</span>
          )}
        </div>
      </div>
      <div className="exp-tag">+{task.exp}</div>
      {onEdit && (
        <button
          className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-dim hover:bg-white/5 hover:text-parch"
          onClick={(e) => {
            e.stopPropagation();
            sfx.click();
            onEdit(task);
          }}
          aria-label={`Edit ${task.title}`}
        >
          ⋯
        </button>
      )}
    </div>
  );
}
