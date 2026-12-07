import { useEffect, useMemo, useRef, useState } from "react";
import { LEVEL_COLORS } from "../game/config";
import { useGame, type Anim } from "../game/GameContext";
import { getStatuses, getTitle } from "../game/logic";
import { sfx } from "../game/sfx";
import { Bar } from "./Ui";
import { CELL, Sprite } from "./Sprite";

export function useSpriteScale() {
  const calc = () => {
    const w = window.innerWidth;
    if (w < 380) return 6;
    if (w < 1024) return 7;
    return 8;
  };
  const [s, setS] = useState(calc);
  useEffect(() => {
    const h = () => setS(calc());
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return s;
}

/** The hero sprite, reacts to game cues (attack on EXP, gesture on level-up…) */
export function HeroSprite({ scale, walkIn = true }: { scale: number; walkIn?: boolean }) {
  const { heroCue, state } = useGame();
  const [anim, setAnim] = useState<Anim>(walkIn ? "walk" : "idle");
  const [loops, setLoops] = useState<number | undefined>(walkIn ? 1 : undefined);
  const [restart, setRestart] = useState(0);
  const seen = useRef(heroCue?.id);

  useEffect(() => {
    if (!heroCue || heroCue.id === seen.current) return;
    seen.current = heroCue.id;
    setAnim(heroCue.anim);
    setLoops(heroCue.anim === "idle" ? undefined : 1);
    setRestart(heroCue.id);
  }, [heroCue]);

  const color = LEVEL_COLORS[(state.player.level - 1) % LEVEL_COLORS.length];
  const hurt = state.player.hp / state.player.maxHp < 0.3;
  return (
    <div style={walkIn ? { animation: `walkIn ${(10 / 14).toFixed(2)}s linear both` } : undefined}>
      <Sprite
        anim={anim}
        scale={scale}
        loops={loops}
        restartKey={restart}
        onEnd={() => {
          setAnim("idle");
          setLoops(undefined);
        }}
        style={{
          filter: hurt
            ? "saturate(.6) drop-shadow(0 0 6px rgba(224,72,90,.9))"
            : `drop-shadow(0 0 7px ${color}aa) drop-shadow(0 4px 0 rgba(0,0,0,.35))`,
        }}
      />
    </div>
  );
}

function skyFor(hour: number) {
  if (hour >= 6 && hour < 17)
    return { sky: "linear-gradient(180deg,#3a5f9c 0%,#7fa7d6 55%,#f4c98a 100%)", body: "sun", stars: false, mount: ["#4a5f86", "#33466b"] };
  if (hour >= 17 && hour < 20)
    return { sky: "linear-gradient(180deg,#2a1f55 0%,#8a3f78 50%,#ff9a5a 100%)", body: "sun", stars: true, mount: ["#3b2552", "#25173b"] };
  return { sky: "linear-gradient(180deg,#05061a 0%,#141043 55%,#3a1f5e 100%)", body: "moon", stars: true, mount: ["#1d1a45", "#120f2e"] };
}

export function Campfire({ size = 1 }: { size?: number }) {
  return (
    <svg width={30 * size} height={34 * size} viewBox="0 0 15 17" shapeRendering="crispEdges" style={{ imageRendering: "pixelated" }}>
      <g style={{ transformOrigin: "7.5px 12px", animation: "flame .5s ease-in-out infinite" }}>
        <rect x="6" y="3" width="3" height="2" fill="#ffd34d" />
        <rect x="5" y="5" width="5" height="3" fill="#ff9a3d" />
        <rect x="4" y="8" width="7" height="3" fill="#ff6a2a" />
        <rect x="6" y="6" width="3" height="4" fill="#ffe9a8" />
      </g>
      <rect x="2" y="12" width="11" height="2" fill="#6b4423" />
      <rect x="3" y="11" width="3" height="2" fill="#8a5a2e" />
      <rect x="9" y="11" width="3" height="2" fill="#8a5a2e" />
      <rect x="1" y="14" width="3" height="2" fill="#5b5870" />
      <rect x="5" y="14" width="2" height="2" fill="#7a7792" />
      <rect x="9" y="14" width="3" height="2" fill="#5b5870" />
      <rect x="12" y="14" width="2" height="2" fill="#7a7792" />
    </svg>
  );
}

function Pine({ h, x, shade }: { h: number; x: string; shade: string }) {
  return (
    <svg
      width={h * 0.6}
      height={h}
      viewBox="0 0 12 20"
      shapeRendering="crispEdges"
      style={{ position: "absolute", bottom: 52, left: x, imageRendering: "pixelated" }}
    >
      <rect x="5" y="16" width="2" height="4" fill="#3a2a1e" />
      <polygon points="6,0 10,6 8,6 11,11 8,11 12,16 0,16 4,11 1,11 4,6 2,6" fill={shade} />
    </svg>
  );
}

export function HeroScene() {
  const { state, floaters, cue, pulse } = useGame();
  const scale = useSpriteScale();
  const p = state.player;
  const statuses = getStatuses(state);
  const pal = useMemo(() => skyFor(new Date().getHours()), []);
  const cell = CELL * scale;
  const height = cell + 38 + 40;
  const embers = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ l: 4 + i * 2.2, d: i * 0.45, x: (i % 2 ? 1 : -1) * (4 + i * 2) })),
    []
  );

  return (
    <div>
      <div
        className="scene panel-ornate relative"
        style={{ height }}
        onClick={() => {
          sfx.slash();
          cue("attack");
        }}
      >
        <div className="absolute inset-0" style={{ background: pal.sky }} />
        {pal.stars && <div className="scene-stars" />}
        {/* celestial body */}
        {pal.body === "moon" ? (
          <div
            className="absolute rounded-full"
            style={{
              top: 38, right: "14%", width: 38, height: 38,
              background: "radial-gradient(circle at 35% 35%, #fffbe8, #e7e0b8 60%, #b8b08a)",
              boxShadow: "0 0 30px rgba(255,248,210,.6), 0 0 80px rgba(255,248,210,.25)",
            }}
          >
            <span className="absolute rounded-full" style={{ left: 22, top: 9, width: 7, height: 7, background: "rgba(150,140,100,.35)" }} />
            <span className="absolute rounded-full" style={{ left: 9, top: 22, width: 5, height: 5, background: "rgba(150,140,100,.3)" }} />
          </div>
        ) : (
          <div
            className="absolute rounded-full"
            style={{
              top: 42, right: "14%", width: 36, height: 36,
              background: "radial-gradient(circle, #fff6c4, #ffcf5a 70%)",
              boxShadow: "0 0 40px rgba(255,210,100,.8), 0 0 90px rgba(255,170,60,.4)",
            }}
          />
        )}
        {/* mountains */}
        <svg className="absolute bottom-[50px] left-0 w-full" viewBox="0 0 400 90" preserveAspectRatio="none" height="90" shapeRendering="crispEdges">
          <polygon points="0,90 0,50 40,20 70,48 110,10 160,52 200,28 250,60 300,16 350,50 400,30 400,90" fill={pal.mount[0]} />
          <polygon points="0,90 0,70 50,48 90,66 140,40 190,70 240,52 290,72 340,46 400,68 400,90" fill={pal.mount[1]} />
        </svg>
        <Pine h={70} x="4%" shade="#173528" />
        <Pine h={52} x="14%" shade="#1d4030" />
        <Pine h={64} x="86%" shade="#173528" />
        <Pine h={46} x="78%" shade="#1d4030" />
        <div className="ground" style={{ height: 56 }} />

        {/* campfire */}
        <div className="absolute" style={{ right: "9%", bottom: 40 }}>
          <div className="fire-glow" style={{ width: 150, height: 150, left: -60, top: -80 }} />
          <div className="relative" style={{ zIndex: 3 }}>
            <Campfire size={1.5} />
          </div>
          {embers.map((e, i) => (
            <span key={i} className="ember" style={{ left: e.l * 2 + 2, bottom: 26, animationDelay: `${e.d}s`, ["--ex" as string]: `${e.x}px` }} />
          ))}
        </div>

        {/* hero */}
        <div className="absolute left-1/2" style={{ bottom: 38, marginLeft: -cell / 2 - 14 }}>
          <div
            className="absolute left-1/2 rounded-[50%]"
            style={{ bottom: scale * 1.5, width: cell * 0.55, height: scale * 3, marginLeft: -cell * 0.27, background: "rgba(0,0,0,.45)", filter: "blur(3px)" }}
          />
          <HeroSprite scale={scale} />
          {floaters.map((f, i) => (
            <div key={f.id} className={`floater ${f.kind}`} style={{ top: `${14 + (i % 3) * 9}%` }}>
              {f.text}
            </div>
          ))}
        </div>

        {/* nameplate */}
        <div className="absolute left-3 top-3 z-10 max-w-[60%]">
          <div className="font-display text-[17px] font-black leading-tight tracking-wide text-white" style={{ textShadow: "0 2px 6px #000" }}>
            {p.name}
          </div>
          <div className="font-display text-[10.5px] font-bold uppercase tracking-[.16em] text-gold" style={{ textShadow: "0 1px 4px #000" }}>
            {p.cls} · {getTitle(p.level)}
          </div>
        </div>
        <div
          key={p.level}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 flex-col items-center justify-center rounded-full anim-pop"
          style={{ background: "radial-gradient(circle at 35% 30%, #3a2f6e, #0a0818)", border: "2px solid var(--gold)", boxShadow: "0 0 16px rgba(242,193,78,.55)" }}
        >
          <span className="font-display text-[7px] font-bold uppercase leading-none tracking-widest text-gold">LVL</span>
          <span key={pulse} className="font-pixel text-[18px] font-bold leading-none text-white">{p.level}</span>
        </div>
        <div className="absolute bottom-[3px] left-0 right-0 z-10 text-center text-[9px] font-bold uppercase tracking-[.2em] text-white/35">
          tap your hero
        </div>
      </div>

      {/* vitals plaque */}
      <div className="panel mt-3 space-y-2.5 p-3">
        <div className="flex items-center gap-2">
          <span className="w-7 font-display text-[11px] font-black tracking-wider text-blood">HP</span>
          <div className="flex-1"><Bar kind="hp" pct={(p.hp / p.maxHp) * 100} label={`${p.hp} / ${p.maxHp}`} /></div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-7 font-display text-[11px] font-black tracking-wider text-gold">XP</span>
          <div className="flex-1"><Bar kind="exp" pct={(p.exp / p.expToNext) * 100} label={`${p.exp} / ${p.expToNext}`} /></div>
        </div>
        {statuses.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {statuses.map((s) => (
              <span key={s.id} className={`status-chip ${s.kind}`} title={s.desc}>
                <span>{s.icon}</span>
                <span>{s.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
