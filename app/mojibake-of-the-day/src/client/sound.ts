export type Sfx = 'purge' | 'hit' | 'hurt' | 'shield' | 'power' | 'chain' | 'level' | 'boss' | 'win' | 'lose';

let ctx: AudioContext | null = null;
let muted = false;

export const isMuted = (): boolean => muted;

export const setMuted = (value: boolean): void => {
  muted = value;
};

/** Must be called from a user gesture (the Start button) so browsers allow audio. */
export const unlockAudio = (): void => {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    ctx = null;
  }
};

const tone = (freq: number, start: number, dur: number, type: OscillatorType, gain: number, slideTo?: number): void => {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
};

/** Short vibration on phones; ignored where unsupported. */
export const buzz = (ms: number): void => {
  if (!muted && 'vibrate' in navigator) navigator.vibrate(ms);
};

/** Synthesised sound effects, no audio files. `step` raises the pitch with the combo. */
export const sfx = (kind: Sfx, step = 0): void => {
  if (muted || !ctx) return;
  switch (kind) {
    case 'purge': {
      const f = 440 * 2 ** (Math.min(step, 12) / 12);
      tone(f, 0, 0.12, 'triangle', 0.18, f * 1.5);
      tone(f * 2, 0.04, 0.1, 'sine', 0.08);
      return;
    }
    case 'hit':
      tone(180, 0, 0.08, 'square', 0.1, 120);
      return;
    case 'hurt':
      tone(220, 0, 0.3, 'sawtooth', 0.2, 55);
      return;
    case 'shield':
      tone(660, 0, 0.1, 'sine', 0.15);
      tone(990, 0.08, 0.2, 'sine', 0.12);
      return;
    case 'power':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.06, 0.14, 'square', 0.09));
      return;
    case 'chain':
      tone(300, 0, 0.35, 'sawtooth', 0.14, 1200);
      return;
    case 'level':
      tone(392, 0, 0.12, 'triangle', 0.14);
      tone(587, 0.1, 0.2, 'triangle', 0.14);
      return;
    case 'boss':
      tone(110, 0, 0.5, 'sawtooth', 0.22, 70);
      tone(112, 0.25, 0.5, 'sawtooth', 0.22, 70);
      return;
    case 'win':
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.25, 'triangle', 0.16));
      return;
    case 'lose':
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sawtooth', 0.14));
  }
};
