import { useEffect, useState } from "react";
import { BottomNav, Hud, type ViewKey } from "./components/Chrome";
import { Ambience, FxLayer, LevelUpOverlay } from "./components/Fx";
import { EndDayModal, SettingsModal } from "./components/Modals";
import { GameProvider } from "./game/GameContext";
import { HeroView } from "./views/HeroView";
import { JournalView } from "./views/JournalView";
import { QuestsView } from "./views/QuestsView";
import { StatsView } from "./views/StatsView";
import { TavernView } from "./views/TavernView";
import { TodayView } from "./views/TodayView";

function Shell() {
  const [view, setView] = useState<ViewKey>("today");
  const [settings, setSettings] = useState(false);
  const [endDay, setEndDay] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  return (
    <div className="relative min-h-dvh">
      <Ambience />
      <Hud view={view} setView={setView} onSettings={() => setSettings(true)} />
      <main className="relative z-[2] mx-auto max-w-6xl px-3.5 pb-32 pt-5 md:px-6 md:pb-12" key={view}>
        {view === "today" && <TodayView onEndDay={() => setEndDay(true)} goQuests={() => setView("quests")} />}
        {view === "quests" && <QuestsView />}
        {view === "hero" && <HeroView onSettings={() => setSettings(true)} />}
        {view === "tavern" && <TavernView />}
        {view === "stats" && <StatsView />}
        {view === "journal" && <JournalView onEndDay={() => setEndDay(true)} />}
      </main>
      <BottomNav view={view} setView={setView} />
      <FxLayer />
      <LevelUpOverlay />
      <EndDayModal open={endDay} onClose={() => setEndDay(false)} />
      <SettingsModal open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
