export type Stat = "STR" | "INT" | "WIS" | "CHA" | "VIT" | "DEX";
export type CatKey = "health" | "work" | "studies" | "personal" | "rel";
export type TrackerKey = "water" | "steps" | "calories" | "sleep";

export interface Task {
  id: string;
  title: string;
  cat: CatKey;
  stat: Stat;
  exp: number;
  recurring: boolean;
  completedToday: boolean;
  rewardedToday: boolean;
  completedOn: string | null;
  streak: number;
  lastCompleted: string | null;
}

export interface TrackerState {
  value: number;
  rewarded: boolean;
}

export interface DailyState {
  date: string;
  trackers: Record<TrackerKey, TrackerState>;
  expEarned: number;
  goldEarned: number;
  questsDone: number;
  catCounts: Record<CatKey, number>;
  finalized: boolean;
  perfectAnnounced: boolean;
  fortune: number | null;
}

export interface HistoryEntry {
  date: string;
  exp: number;
  tasksCompleted: number;
  dailiesDone: number;
  dailiesTotal: number;
  perfect: boolean;
  cats: Record<CatKey, number>;
  mood: number | null;
}

export interface JournalEntry {
  id: string;
  date: string;
  time: string;
  text: string;
  mood: number | null;
}

export interface Reward {
  id: string;
  name: string;
  icon: string;
  cost: number;
  desc: string;
}

export interface Purchase {
  id: string;
  rewardId: string;
  name: string;
  icon: string;
  cost: number;
  date: string;
  time: string;
}

export interface Player {
  name: string;
  cls: string;
  level: number;
  exp: number;
  expToNext: number;
  statExp: Record<Stat, number>;
  hp: number;
  maxHp: number;
  gold: number;
}

export interface Lifetime {
  quests: number;
  goals: number;
  perfectDays: number;
  goldEarned: number;
  goldSpent: number;
  purchases: number;
  epics: number;
  rolls: number;
  nat20: number;
}

export interface GameState {
  version: 3;
  player: Player;
  tasks: Task[];
  daily: DailyState;
  history: HistoryEntry[];
  journal: JournalEntry[];
  streak: { current: number; best: number };
  lifetime: Lifetime;
  rewards: Reward[];
  inventory: Purchase[];
  achievements: Record<string, string>;
  settings: { sound: boolean; targets: Record<TrackerKey, number> };
  ui: { dailyOpen: boolean; oneOffOpen: boolean };
}

export type GameEvent =
  | { type: "exp"; amount: number; gold: number; stat: Stat | null; label?: string; boosted: boolean }
  | { type: "levelup"; level: number; title: string; goldBonus: number }
  | { type: "goal"; label: string; exp: number }
  | { type: "achievement"; id: string }
  | { type: "heal"; amount: number }
  | { type: "damage"; amount: number }
  | { type: "perfect" }
  | { type: "coin"; amount: number; spent: boolean }
  | { type: "dice"; roll: number; gold: number; exp: number }
  | { type: "toast"; text: string; icon?: string; kind?: "good" | "bad" | "info" };

export type Emit = (e: GameEvent) => void;
