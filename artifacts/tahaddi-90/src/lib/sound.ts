import { useSyncExternalStore } from "react";

const KEY = "t90-muted";
let ctx: AudioContext | null = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1";
const listeners = new Set<() => void>();

function audio(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.15, delay = 0, slideTo?: number) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  click: () => tone(880, 0.06, "triangle", 0.08),
  tick: () => tone(1320, 0.05, "square", 0.05),
  correct: () => {
    tone(659, 0.14, "triangle", 0.16);
    tone(988, 0.22, "triangle", 0.16, 0.1);
    tone(1319, 0.35, "sine", 0.12, 0.2);
  },
  wrong: () => {
    tone(160, 0.38, "sawtooth", 0.13, 0, 90);
    tone(120, 0.38, "square", 0.06, 0.02, 70);
  },
  victory: () => {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((n, i) => tone(n, i === notes.length - 1 ? 0.8 : 0.16, "triangle", 0.15, i * 0.12));
    tone(262, 1.2, "sine", 0.08, 0.72);
  },
};

export function setMuted(v: boolean) {
  muted = v;
  localStorage.setItem(KEY, v ? "1" : "0");
  listeners.forEach((l) => l());
}

export function useMuted() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => muted,
  );
}
