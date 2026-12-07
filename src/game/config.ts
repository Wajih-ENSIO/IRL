import type { CatKey, GameState, Reward, Stat, TrackerKey } from "./types";

export const STORAGE_KEY = "questline_v3";
export const LEGACY_KEY = "questline_v2";
export const STAT_THRESHOLD = 50;

export const STATS: { key: Stat; name: string; color: string; icon: string; desc: string }[] = [
  { key: "STR", name: "Strength", color: "#ef4444", icon: "💪", desc: "Workouts & physical feats" },
  { key: "INT", name: "Intellect", color: "#4f8cff", icon: "📘", desc: "Work & studies" },
  { key: "WIS", name: "Wisdom", color: "#b36bff", icon: "🔮", desc: "Mindfulness & reflection" },
  { key: "CHA", name: "Charisma", color: "#f43f7e", icon: "🗣️", desc: "Bonds & relationships" },
  { key: "VIT", name: "Vitality", color: "#22c997", icon: "🌿", desc: "Health & recovery" },
  { key: "DEX", name: "Dexterity", color: "#f5a524", icon: "🏹", desc: "Agility & craft" },
];

export const STAT_COLOR: Record<Stat, string> = Object.fromEntries(
  STATS.map((s) => [s.key, s.color])
) as Record<Stat, string>;

export const CATEGORIES: Record<CatKey, { label: string; color: string; stat: Stat; icon: string }> = {
  health: { label: "Health", color: "#22c997", stat: "VIT", icon: "❤️" },
  work: { label: "Work", color: "#f5a524", stat: "INT", icon: "⚒️" },
  studies: { label: "Studies", color: "#4f8cff", stat: "INT", icon: "📚" },
  personal: { label: "Personal", color: "#b36bff", stat: "WIS", icon: "🕯️" },
  rel: { label: "Bonds", color: "#f43f7e", stat: "CHA", icon: "🤝" },
};
export const CAT_KEYS = Object.keys(CATEGORIES) as CatKey[];

export const DIFFICULTIES = [
  { exp: 8, label: "Trivial", die: "d4", icon: "🪶" },
  { exp: 15, label: "Normal", die: "d6", icon: "🗡️" },
  { exp: 25, label: "Challenging", die: "d12", icon: "⚔️" },
  { exp: 40, label: "Epic", die: "d20", icon: "🐉" },
];

export const CLASSES = ["Paladin", "Fighter", "Ranger", "Monk", "Cleric", "Barbarian", "Rogue", "Wizard"];

export const TITLES = [
  "The Awakened",
  "The Steady",
  "The Determined",
  "The Consistent",
  "The Disciplined",
  "The Resilient",
  "The Unbroken",
  "The Radiant",
  "The Ascendant",
  "The Legend",
];

export const LEVEL_COLORS = ["#b36bff", "#4f8cff", "#22c997", "#f5a524", "#f43f7e", "#ffd34d"];

export interface TrackerDef {
  label: string;
  flavor: string;
  icon: string;
  unit: string;
  step: number;
  exp: number;
  stat: Stat;
  target: number;
  range?: number;
  max?: number;
  buttons: { d: number; l: string }[];
}

export const TRACKERS: Record<TrackerKey, TrackerDef> = {
  water: {
    label: "Water", flavor: "Potion of Hydration", icon: "💧", unit: "L", step: 0.25, exp: 20, stat: "VIT",
    target: 3, max: 10, buttons: [{ d: 0.25, l: "+250" }, { d: 0.5, l: "+500" }],
  },
  steps: {
    label: "Steps", flavor: "Leagues Walked", icon: "👟", unit: "", step: 500, exp: 20, stat: "STR",
    target: 7000, buttons: [{ d: 500, l: "+500" }, { d: 1000, l: "+1k" }],
  },
  calories: {
    label: "Calories", flavor: "Hearty Rations", icon: "🍖", unit: "", step: 100, exp: 15, stat: "VIT",
    target: 2100, range: 0.1, buttons: [{ d: 100, l: "+100" }, { d: 500, l: "+500" }],
  },
  sleep: {
    label: "Sleep", flavor: "Long Rest", icon: "🌙", unit: "h", step: 0.5, exp: 20, stat: "VIT",
    target: 7, max: 16, buttons: [{ d: 0.5, l: "+0.5" }, { d: -0.5, l: "−" }],
  },
};
export const TRACKER_KEYS = Object.keys(TRACKERS) as TrackerKey[];

export const DEFAULT_DAILIES = [
  { id: "med-adhd", title: "ADHD Meds", cat: "health", stat: "VIT", exp: 6 },
  { id: "med-minox", title: "Minoxidil", cat: "health", stat: "VIT", exp: 6 },
  { id: "med-hives", title: "Hives Meds", cat: "health", stat: "VIT", exp: 6 },
  { id: "workout", title: "Calisthenics / Home Workout", cat: "health", stat: "STR", exp: 20 },
  { id: "stretch", title: "Morning Stretch", cat: "health", stat: "DEX", exp: 8 },
  { id: "disconnect", title: "Disconnect Activity", cat: "personal", stat: "WIS", exp: 12 },
] as const;

export const DEFAULT_REWARDS: Reward[] = [
  { id: "rw-treat", name: "Sweet Treat", icon: "🍦", cost: 40, desc: "Ice cream, chocolate — you earned it." },
  { id: "rw-game", name: "Hour of Gaming", icon: "🎮", cost: 80, desc: "One guilt-free hour." },
  { id: "rw-meal", name: "Feast Night", icon: "🍔", cost: 120, desc: "Order the good food." },
  { id: "rw-movie", name: "Movie Night", icon: "🎬", cost: 150, desc: "Popcorn included." },
  { id: "rw-nap", name: "Tavern Nap", icon: "🛏️", cost: 60, desc: "A proper afternoon nap." },
  { id: "rw-gear", name: "Legendary Gear", icon: "🎁", cost: 500, desc: "Buy something you've been eyeing." },
];

export const REWARD_ICONS = ["🍦", "🎮", "🍔", "🎬", "🛏️", "🎁", "☕", "🍕", "📚", "🎧", "🛍️", "🍺", "🧴", "🎟️", "🏖️", "🍰"];

export const MOODS = [
  { icon: "😄", label: "Glorious" },
  { icon: "🙂", label: "Good" },
  { icon: "😐", label: "Steady" },
  { icon: "😔", label: "Low" },
  { icon: "😣", label: "Rough" },
];

export interface AchievementDef {
  id: string;
  name: string;
  icon: string;
  desc: string;
  check: (s: GameState) => boolean;
}

const maxStatPoints = (s: GameState) =>
  Math.max(...Object.values(s.player.statExp).map((v) => Math.floor(v / STAT_THRESHOLD)));

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-blood", name: "First Blood", icon: "🗡️", desc: "Complete your first quest", check: (s) => s.lifetime.quests >= 1 },
  { id: "hunter", name: "Quest Hunter", icon: "🏹", desc: "Complete 25 quests", check: (s) => s.lifetime.quests >= 25 },
  { id: "veteran", name: "Veteran", icon: "🛡️", desc: "Complete 100 quests", check: (s) => s.lifetime.quests >= 100 },
  { id: "epic", name: "Dragonslayer", icon: "🐉", desc: "Complete an Epic quest", check: (s) => s.lifetime.epics >= 1 },
  { id: "level5", name: "Seasoned", icon: "⭐", desc: "Reach level 5", check: (s) => s.player.level >= 5 },
  { id: "level10", name: "Champion", icon: "👑", desc: "Reach level 10", check: (s) => s.player.level >= 10 },
  { id: "goal", name: "Well Watered", icon: "💧", desc: "Hit a tracker goal", check: (s) => s.lifetime.goals >= 1 },
  { id: "goals20", name: "Goal Getter", icon: "🎯", desc: "Hit 20 tracker goals", check: (s) => s.lifetime.goals >= 20 },
  { id: "perfect", name: "Flawless Day", icon: "✨", desc: "Finish every daily quest in a day", check: (s) => s.lifetime.perfectDays >= 1 },
  { id: "streak3", name: "Kindling", icon: "🔥", desc: "Reach a 3-day streak", check: (s) => s.streak.best >= 3 },
  { id: "streak7", name: "Bonfire", icon: "🏕️", desc: "Reach a 7-day streak", check: (s) => s.streak.best >= 7 },
  { id: "streak30", name: "Eternal Flame", icon: "☄️", desc: "Reach a 30-day streak", check: (s) => s.streak.best >= 30 },
  { id: "honed", name: "Honed", icon: "💪", desc: "Raise any ability by 5", check: (s) => maxStatPoints(s) >= 5 },
  { id: "scribe", name: "Scribe", icon: "📖", desc: "Write 5 journal entries", check: (s) => s.journal.length >= 5 },
  { id: "spender", name: "Big Spender", icon: "💰", desc: "Buy 3 rewards", check: (s) => s.lifetime.purchases >= 3 },
  { id: "nat20", name: "Natural 20", icon: "🎲", desc: "Roll a natural 20", check: (s) => s.lifetime.nat20 >= 1 },
  { id: "hoard", name: "Dragon Hoard", icon: "🪙", desc: "Earn 1000 gold", check: (s) => s.lifetime.goldEarned >= 1000 },
];
