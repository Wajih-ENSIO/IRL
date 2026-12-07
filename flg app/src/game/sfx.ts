// Tiny chiptune-style sound effects synthesised with WebAudio (no assets needed)
let ctx: AudioContext | null = null;
let enabled = true;

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.05, delay = 0, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function vibrate(ms: number | number[]) {
  try {
    if (enabled && navigator.vibrate) navigator.vibrate(ms);
  } catch {
    /* ignore */
  }
}

export const sfx = {
  setEnabled(v: boolean) {
    enabled = v;
  },
  click() {
    tone(520, 0.05, "square", 0.025);
  },
  nav() {
    tone(380, 0.04, "triangle", 0.03);
    tone(520, 0.05, "triangle", 0.03, 0.04);
  },
  exp() {
    tone(660, 0.08, "square", 0.04);
    tone(880, 0.1, "square", 0.04, 0.07);
    tone(1320, 0.14, "square", 0.035, 0.14);
    vibrate(15);
  },
  coin() {
    tone(988, 0.07, "square", 0.04);
    tone(1319, 0.2, "square", 0.04, 0.07);
  },
  spend() {
    tone(1319, 0.07, "square", 0.04);
    tone(988, 0.07, "square", 0.04, 0.07);
    tone(660, 0.16, "square", 0.04, 0.14);
  },
  slash() {
    tone(900, 0.14, "sawtooth", 0.03, 0, 140);
  },
  levelup() {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, "square", 0.045, i * 0.09));
    tone(1047, 0.7, "triangle", 0.05, 0.55);
    vibrate([30, 40, 30, 40, 80]);
  },
  achievement() {
    [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.18, "triangle", 0.06, i * 0.08));
    vibrate([20, 30, 40]);
  },
  perfect() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "square", 0.04, i * 0.07));
    tone(1568, 0.5, "triangle", 0.05, 0.3);
  },
  dice() {
    for (let i = 0; i < 9; i++) tone(200 + Math.random() * 300, 0.04, "square", 0.03, i * 0.11);
    vibrate(40);
  },
  heal() {
    tone(587, 0.12, "sine", 0.05);
    tone(880, 0.2, "sine", 0.05, 0.1);
  },
  damage() {
    tone(220, 0.25, "sawtooth", 0.05, 0, 70);
    vibrate(80);
  },
  error() {
    tone(180, 0.12, "square", 0.04);
    tone(140, 0.16, "square", 0.04, 0.1);
  },
  fanfare() {
    sfx.perfect();
  },
};
