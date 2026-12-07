import {
  ACHIEVEMENTS,
  CAT_KEYS,
  CATEGORIES,
  DEFAULT_DAILIES,
  DEFAULT_REWARDS,
  LEGACY_KEY,
  STAT_THRESHOLD,
  STORAGE_KEY,
  TITLES,
  TRACKERS,
  TRACKER_KEYS,
} from "./config";
import type {
  CatKey,
  DailyState,
  Emit,
  GameState,
  HistoryEntry,
  Stat,
  Task,
  TrackerKey,
} from "./types";

/* ---------------- dates ---------------- */
export function dateKey(d: Date) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export const todayStr = () => dateKey(new Date());
export function parseKey(k: string) {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function daysBetween(a: string, b: string) {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86400000);
}
export function nowTime() {
  const n = new Date();
  return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
}
export const uid = (p: string) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------------- progression maths ---------------- */
export const expForLevel = (level: number) => 150 + (level - 1) * 60;
export const getTitle = (level: number) => TITLES[Math.min(level - 1, TITLES.length - 1)];
export const statPoints = (s: GameState, k: Stat) => Math.floor((s.player.statExp[k] || 0) / STAT_THRESHOLD);
export const statProgress = (s: GameState, k: Stat) => ((s.player.statExp[k] || 0) % STAT_THRESHOLD) / STAT_THRESHOLD;
/** D&D flavoured: base score 8 + earned points */
export const statScore = (s: GameState, k: Stat) => 8 + statPoints(s, k);
export const statMod = (score: number) => Math.floor((score - 10) / 2);
export const fmtMod = (m: number) => (m >= 0 ? `+${m}` : `${m}`);
export const getTarget = (s: GameState, k: TrackerKey) => s.settings.targets[k] ?? TRACKERS[k].target;

/* ---------------- statuses / buffs ---------------- */
export interface Status {
  id: string;
  icon: string;
  name: string;
  desc: string;
  kind: "buff" | "debuff";
  bonus?: number;
}

export function getStatuses(s: GameState): Status[] {
  const out: Status[] = [];
  if (s.streak.current >= 7)
    out.push({ id: "blaze", icon: "🔥", name: "Blazing Streak", desc: `${s.streak.current}-day streak · +20% EXP`, kind: "buff", bonus: 0.2 });
  else if (s.streak.current >= 3)
    out.push({ id: "hot", icon: "🔥", name: "Hot Streak", desc: `${s.streak.current}-day streak · +10% EXP`, kind: "buff", bonus: 0.1 });
  if (s.daily.fortune === 20)
    out.push({ id: "blessed", icon: "🍀", name: "Blessed by Fortune", desc: "Natural 20 today · +10% EXP", kind: "buff", bonus: 0.1 });
  if (s.daily.trackers.sleep.rewarded)
    out.push({ id: "rested", icon: "🌙", name: "Well Rested", desc: "Slept enough · +5% EXP", kind: "buff", bonus: 0.05 });
  if (s.player.hp / s.player.maxHp < 0.4)
    out.push({ id: "wounded", icon: "🩸", name: "Wounded", desc: "Do Health quests to recover HP", kind: "debuff" });
  if (s.player.hp / s.player.maxHp >= 1)
    out.push({ id: "hale", icon: "💚", name: "Hale & Hearty", desc: "At full health", kind: "buff" });
  return out;
}
export const expMultiplier = (s: GameState) => 1 + getStatuses(s).reduce((a, b) => a + (b.bonus || 0), 0);

/* ---------------- state construction ---------------- */
const emptyCats = (): Record<CatKey, number> => ({ health: 0, work: 0, studies: 0, personal: 0, rel: 0 });

export function newDaily(date = todayStr()): DailyState {
  return {
    date,
    trackers: {
      water: { value: 0, rewarded: false },
      steps: { value: 0, rewarded: false },
      calories: { value: 0, rewarded: false },
      sleep: { value: 0, rewarded: false },
    },
    expEarned: 0,
    goldEarned: 0,
    questsDone: 0,
    catCounts: emptyCats(),
    finalized: false,
    perfectAnnounced: false,
    fortune: null,
  };
}

export function makeTask(p: Partial<Task> & Pick<Task, "title" | "cat" | "stat" | "exp">): Task {
  return {
    id: uid("task"),
    recurring: false,
    completedToday: false,
    rewardedToday: false,
    completedOn: null,
    streak: 0,
    lastCompleted: null,
    ...p,
  };
}

export function defaultState(): GameState {
  return {
    version: 3,
    player: {
      name: "Paladin",
      cls: "Paladin",
      level: 1,
      exp: 0,
      expToNext: expForLevel(1),
      statExp: { STR: 0, INT: 0, WIS: 0, CHA: 0, VIT: 0, DEX: 0 },
      hp: 100,
      maxHp: 100,
      gold: 0,
    },
    tasks: DEFAULT_DAILIES.map((t) => makeTask({ ...t, recurring: true })),
    daily: newDaily(),
    history: [],
    journal: [],
    streak: { current: 0, best: 0 },
    lifetime: { quests: 0, goals: 0, perfectDays: 0, goldEarned: 0, goldSpent: 0, purchases: 0, epics: 0, rolls: 0, nat20: 0 },
    rewards: DEFAULT_REWARDS.map((r) => ({ ...r })),
    inventory: [],
    achievements: {},
    settings: {
      sound: true,
      targets: { water: TRACKERS.water.target, steps: TRACKERS.steps.target, calories: TRACKERS.calories.target, sleep: TRACKERS.sleep.target },
    },
    ui: { dailyOpen: true, oneOffOpen: true },
  };
}

/* ---------------- persistence ---------------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalize(raw: any): GameState {
  const d = defaultState();
  const s: GameState = {
    ...d,
    ...raw,
    version: 3,
    player: { ...d.player, ...raw.player, statExp: { ...d.player.statExp, ...(raw.player?.statExp || {}) } },
    daily: { ...newDaily(raw.daily?.date), ...(raw.daily || {}) },
    streak: { ...d.streak, ...(raw.streak || {}) },
    lifetime: { ...d.lifetime, ...(raw.lifetime || {}) },
    settings: { ...d.settings, ...(raw.settings || {}), targets: { ...d.settings.targets, ...(raw.settings?.targets || {}) } },
    ui: { ...d.ui, ...(raw.ui || {}) },
  };
  s.daily.trackers = { ...newDaily().trackers, ...(raw.daily?.trackers || {}) };
  s.daily.catCounts = { ...emptyCats(), ...(raw.daily?.catCounts || {}) };
  if (!Array.isArray(s.tasks)) s.tasks = d.tasks;
  if (!Array.isArray(s.history)) s.history = [];
  if (!Array.isArray(s.journal)) s.journal = [];
  if (!Array.isArray(s.rewards)) s.rewards = d.rewards;
  if (!Array.isArray(s.inventory)) s.inventory = [];
  if (!s.achievements || typeof s.achievements !== "object") s.achievements = {};
  return s;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function migrateLegacy(old: any): GameState {
  const d = defaultState();
  const p = old.player || {};
  d.player.name = p.name || d.player.name;
  d.player.cls = p.name || d.player.cls;
  d.player.level = p.level || 1;
  d.player.exp = p.exp || 0;
  d.player.expToNext = p.expToNext || expForLevel(d.player.level);
  d.player.statExp = { ...d.player.statExp, ...(p.stat_exp || {}) };
  if (Array.isArray(old.tasks)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    d.tasks = old.tasks.map((t: any) =>
      makeTask({
        ...t,
        completedOn: t.completedToday ? old.daily?.date || todayStr() : null,
      })
    );
  }
  if (old.daily) {
    d.daily.date = old.daily.date || d.daily.date;
    TRACKER_KEYS.forEach((k) => {
      d.daily.trackers[k] = { value: old.daily[k] || 0, rewarded: !!old.daily[k + "Rewarded"] };
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  d.history = (old.history || []).map((h: any) => ({
    date: h.date, exp: h.exp || 0, tasksCompleted: h.tasksCompleted || 0,
    dailiesDone: h.tasksCompleted || 0, dailiesTotal: 0, perfect: false, cats: emptyCats(), mood: null,
  }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  d.journal = (old.journal || []).map((j: any) => ({ id: uid("j"), date: j.date, time: j.time || "", text: j.text || "", mood: null }));
  d.player.gold = Math.round(d.player.exp / 2 + d.player.level * 20);
  return d;
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalize(JSON.parse(raw));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return migrateLegacy(JSON.parse(legacy));
  } catch (e) {
    console.error("Load error", e);
  }
  return defaultState();
}
export function saveState(s: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch (e) {
    console.error("Save error", e);
  }
}

/* ---------------- rewards ---------------- */
function addGold(s: GameState, n: number) {
  s.player.gold += n;
  s.lifetime.goldEarned += n;
  s.daily.goldEarned += n;
}

export function gainExp(
  s: GameState, base: number, stat: Stat | null, emit: Emit,
  opts: { noMult?: boolean; label?: string; gold?: number } = {}
) {
  const mult = opts.noMult ? 1 : expMultiplier(s);
  const amount = Math.max(1, Math.round(base * mult));
  const gold = opts.gold ?? Math.max(1, Math.round(amount / 2));
  const p = s.player;
  p.exp += amount;
  if (stat) p.statExp[stat] = (p.statExp[stat] || 0) + amount;
  s.daily.expEarned += amount;
  addGold(s, gold);
  emit({ type: "exp", amount, gold, stat, label: opts.label, boosted: mult > 1 });
  while (p.exp >= p.expToNext) {
    p.exp -= p.expToNext;
    p.level += 1;
    p.expToNext = expForLevel(p.level);
    p.hp = p.maxHp;
    const goldBonus = 25 + p.level * 5;
    addGold(s, goldBonus);
    emit({ type: "levelup", level: p.level, title: getTitle(p.level), goldBonus });
  }
}

export function heal(s: GameState, amount: number, emit: Emit) {
  const before = s.player.hp;
  s.player.hp = Math.min(s.player.maxHp, s.player.hp + amount);
  const gained = s.player.hp - before;
  if (gained > 0) emit({ type: "heal", amount: gained });
}

/* ---------------- tasks ---------------- */
export const dailies = (s: GameState) => s.tasks.filter((t) => t.recurring);

function checkPerfect(s: GameState, emit: Emit) {
  const ds = dailies(s);
  if (!ds.length || s.daily.perfectAnnounced) return;
  if (ds.every((t) => t.completedToday)) {
    s.daily.perfectAnnounced = true;
    s.lifetime.perfectDays += 1;
    emit({ type: "perfect" });
    gainExp(s, 10, null, emit, { noMult: true, label: "Perfect Day", gold: 15 });
  }
}

export function toggleTask(s: GameState, id: string, emit: Emit) {
  const t = s.tasks.find((x) => x.id === id);
  if (!t) return;
  t.completedToday = !t.completedToday;
  t.completedOn = t.completedToday ? todayStr() : null;
  if (t.completedToday && !t.rewardedToday) {
    t.rewardedToday = true;
    if (t.recurring) t.streak = (t.streak || 0) + 1;
    t.lastCompleted = todayStr();
    s.lifetime.quests += 1;
    if (t.exp >= 40) s.lifetime.epics += 1;
    s.daily.questsDone += 1;
    s.daily.catCounts[t.cat] = (s.daily.catCounts[t.cat] || 0) + 1;
    gainExp(s, t.exp, t.stat, emit);
    if (t.cat === "health") heal(s, 3, emit);
    checkPerfect(s, emit);
  }
}

export function saveTask(s: GameState, data: { id?: string; title: string; cat: CatKey; stat: Stat; exp: number; recurring: boolean }, emit: Emit) {
  if (data.id) {
    const t = s.tasks.find((x) => x.id === data.id);
    if (t) {
      Object.assign(t, { title: data.title, cat: data.cat, stat: data.stat, exp: data.exp });
      if (t.recurring !== data.recurring) {
        t.recurring = data.recurring;
        t.streak = 0;
      }
    }
    emit({ type: "toast", text: "Quest updated", icon: "✒️", kind: "info" });
  } else {
    s.tasks.push(makeTask({ title: data.title, cat: data.cat, stat: data.stat, exp: data.exp, recurring: data.recurring }));
    // a new daily quest means today's perfect-day may no longer be perfect
    emit({ type: "toast", text: "New quest added to the board", icon: "📜", kind: "good" });
  }
}

export function deleteTask(s: GameState, id: string, emit: Emit) {
  s.tasks = s.tasks.filter((t) => t.id !== id);
  emit({ type: "toast", text: "Quest abandoned", icon: "🗑️", kind: "info" });
}

/* ---------------- trackers ---------------- */
export function checkGoal(s: GameState, key: TrackerKey, emit: Emit) {
  const t = TRACKERS[key];
  const tr = s.daily.trackers[key];
  if (tr.rewarded) return;
  const target = getTarget(s, key);
  const reached = t.range
    ? tr.value >= target * (1 - t.range) && tr.value <= target * (1 + t.range)
    : tr.value >= target;
  if (reached) {
    tr.rewarded = true;
    s.lifetime.goals += 1;
    emit({ type: "goal", label: t.label, exp: t.exp });
    gainExp(s, t.exp, t.stat, emit, { label: `${t.label} goal` });
    heal(s, 5, emit);
  }
}

export function setTracker(s: GameState, key: TrackerKey, value: number, emit: Emit) {
  const t = TRACKERS[key];
  let v = Math.max(0, value);
  if (t.max) v = Math.min(t.max, v);
  s.daily.trackers[key].value = Math.round(v * 100) / 100;
  checkGoal(s, key, emit);
}

export function adjustTracker(s: GameState, key: TrackerKey, delta: number, emit: Emit) {
  const t = TRACKERS[key];
  const cur = s.daily.trackers[key].value;
  let next = Math.max(0, cur + delta);
  next = Math.round(next / t.step) * t.step;
  setTracker(s, key, next, emit);
}

/* ---------------- fortune (d20) ---------------- */
export function rollFortune(s: GameState, emit: Emit) {
  if (s.daily.fortune !== null) return;
  const roll = 1 + Math.floor(Math.random() * 20);
  s.daily.fortune = roll;
  s.lifetime.rolls += 1;
  let gold = roll === 1 ? 5 : roll * 2;
  let exp = 0;
  if (roll === 20) {
    s.lifetime.nat20 += 1;
    gold += 50;
    exp = 25;
  }
  addGold(s, gold);
  emit({ type: "dice", roll, gold, exp });
  if (exp) gainExp(s, exp, null, emit, { noMult: true, label: "Natural 20", gold: 0 });
}

/* ---------------- shop ---------------- */
export function buyReward(s: GameState, id: string, emit: Emit): boolean {
  const r = s.rewards.find((x) => x.id === id);
  if (!r) return false;
  if (s.player.gold < r.cost) {
    emit({ type: "toast", text: `Need ${r.cost - s.player.gold} more gold`, icon: "🪙", kind: "bad" });
    return false;
  }
  s.player.gold -= r.cost;
  s.lifetime.goldSpent += r.cost;
  s.lifetime.purchases += 1;
  s.inventory.unshift({ id: uid("buy"), rewardId: r.id, name: r.name, icon: r.icon, cost: r.cost, date: todayStr(), time: nowTime() });
  s.inventory = s.inventory.slice(0, 60);
  emit({ type: "coin", amount: r.cost, spent: true });
  emit({ type: "toast", text: `${r.name} acquired — enjoy!`, icon: r.icon, kind: "good" });
  return true;
}

/* ---------------- day end ---------------- */
export function buildEntry(s: GameState, prevMood: number | null = null): HistoryEntry {
  const ds = dailies(s);
  const done = ds.filter((t) => t.completedToday).length;
  return {
    date: s.daily.date,
    exp: s.daily.expEarned,
    tasksCompleted: s.daily.questsDone,
    dailiesDone: done,
    dailiesTotal: ds.length,
    perfect: ds.length > 0 && done === ds.length,
    cats: { ...s.daily.catCounts },
    mood: prevMood,
  };
}

export function dayRatio(s: GameState) {
  const ds = dailies(s);
  if (!ds.length) return s.daily.questsDone > 0 ? 1 : 0;
  return ds.filter((t) => t.completedToday).length / ds.length;
}

export function finalizeDay(s: GameState, emit: Emit, mood: number | null = null) {
  const existing = s.history.find((h) => h.date === s.daily.date);
  const entry = buildEntry(s, mood ?? existing?.mood ?? null);
  if (existing) Object.assign(existing, entry);
  else s.history.push(entry);
  s.history.sort((a, b) => a.date.localeCompare(b.date));
  s.history = s.history.slice(-400);

  if (s.daily.finalized) return;
  s.daily.finalized = true;
  const ratio = dayRatio(s);
  if (ratio >= 0.6) {
    s.streak.current += 1;
    s.streak.best = Math.max(s.streak.best, s.streak.current);
  } else {
    s.streak.current = 0;
  }
  if (ratio >= 1) {
    heal(s, 15, emit);
  } else if (ratio >= 0.6) {
    heal(s, 5, emit);
  } else if (ratio < 0.4) {
    const dmg = Math.min(15, Math.max(0, s.player.hp - 1));
    s.player.hp -= dmg;
    if (dmg > 0) emit({ type: "damage", amount: dmg });
  }
}

export function rollover(s: GameState, emit: Emit): boolean {
  const today = todayStr();
  if (s.daily.date === today) return false;
  const prev = s.daily.date;
  const wasFinalized = s.daily.finalized;
  finalizeDay(s, emit);
  const gap = daysBetween(prev, today);
  s.tasks.forEach((t) => {
    if (t.recurring) {
      if (!t.completedToday || gap > 1) t.streak = 0;
      t.completedToday = false;
      t.rewardedToday = false;
      t.completedOn = null;
    }
  });
  if (gap > 1) s.streak.current = 0;
  s.daily = newDaily(today);
  emit({
    type: "toast",
    text: wasFinalized ? "A new dawn — your quests have reset" : "A new dawn. Yesterday was recorded in the chronicle.",
    icon: "🌅",
    kind: "info",
  });
  return true;
}

/* ---------------- achievements ---------------- */
export function checkAchievements(s: GameState, emit: Emit) {
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements[a.id] && a.check(s)) {
      s.achievements[a.id] = todayStr();
      addGold(s, 20);
      emit({ type: "achievement", id: a.id });
    }
  }
}

/* ---------------- keeper dialogue ---------------- */
export function keeperLine(ratio: number, name: string) {
  if (ratio >= 1) return `A flawless day, ${name}! The embers burn bright in your honour. Tell me — how does victory feel?`;
  if (ratio >= 0.6) return `A good day's march, ${name}. Not perfect — but heroes are forged by showing up. How are you feeling?`;
  if (ratio > 0) return `The road was rough today, ${name}. Even so, you still stand. Tell me — how are you feeling?`;
  return `The day is done, ${name}. Rest now; tomorrow we try again. Tell me — how are you feeling?`;
}

export { CATEGORIES, CAT_KEYS };
