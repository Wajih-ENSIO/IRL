import { useEffect, useRef, useState, type CSSProperties } from "react";
import spriteUrl from "../assets/warrior.png";
import type { Anim } from "../game/GameContext";

/**
 * "Animated Warrior" sprite sheet by Calciumtrice (CC-BY 3.0) — https://opengameart.org/content/animated-warrior
 * 320x320 sheet, 32x32 cells, 10 frames per row.
 * rows: 0 idle · 1 gesture · 2 walk · 3 attack · 4 death
 */
export const CELL = 32;
export const SHEET = 320;
const ROW: Record<Anim, number> = { idle: 0, gesture: 1, walk: 2, attack: 3, death: 4 };
const FRAMES = 10;
const FPS: Record<Anim, number> = { idle: 8, gesture: 10, walk: 14, attack: 18, death: 8 };

interface Props {
  anim?: Anim;
  scale?: number;
  /** number of times to play before calling onEnd (default: loop forever) */
  loops?: number;
  onEnd?: () => void;
  restartKey?: number;
  className?: string;
  style?: CSSProperties;
}

export function Sprite({ anim = "idle", scale = 6, loops, onEnd, restartKey, className, style }: Props) {
  const [frame, setFrame] = useState(0);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  useEffect(() => {
    let f = 0;
    let l = 0;
    setFrame(0);
    const id = window.setInterval(() => {
      f += 1;
      if (f >= FRAMES) {
        f = 0;
        l += 1;
        if (loops !== undefined && l >= loops) {
          window.clearInterval(id);
          endRef.current?.();
          return;
        }
      }
      setFrame(f);
    }, 1000 / FPS[anim]);
    return () => window.clearInterval(id);
  }, [anim, loops, restartKey]);

  const size = CELL * scale;
  return (
    <div
      className={"sprite " + (className || "")}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${spriteUrl})`,
        backgroundSize: `${SHEET * scale}px ${SHEET * scale}px`,
        backgroundPosition: `-${frame * size}px -${ROW[anim] * size}px`,
        ...style,
      }}
      role="img"
      aria-label="Pixel warrior"
    />
  );
}
