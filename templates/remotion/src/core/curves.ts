// Starter for src/core/curves.ts: the C1-C12 curve library with the measured numbers
// from references/motion-language.md section C. The foundation engineer extends it.
// Every move in the film names one of these. Never use spring() with its default config.
import {Easing, interpolate, spring} from 'remotion';

export type SpringCfg = {stiffness: number; damping: number; mass: number};

export const SPRINGS = {
  C1: {stiffness: 220, damping: 26, mass: 1}, // confident land: 0.3% over, settles f8
  C2: {stiffness: 600, damping: 30, mass: 0.6}, // impact slam: 1.7% over, settles f5
  C3: {stiffness: 300, damping: 20, mass: 1}, // letter pop: 10.5% over at f5, settles f12
  C7: {stiffness: 140, damping: 14, mass: 2.2}, // pump and dump: 25.4% over at f10, settles f35
} satisfies Record<string, SpringCfg>;

export const BEZIERS = {
  C4: {pts: [0.4, 0.14, 0.3, 1], dur: 36}, // calm glide
  C5: {pts: [0.7, 0, 0.84, 0], dur: 18}, // tense pull, ends at full speed: exits and hand-offs only
  C6: {pts: [0.85, 0, 0.15, 1], dur: 10}, // whip, cut at the middle frame
  RACK: {pts: [0.4, 0, 0.2, 1], dur: 10}, // rack focus, at least 8 frames
} as const;

export type CurveId = keyof typeof SPRINGS | keyof typeof BEZIERS | 'C12';

/** 0..1 progress of a move that starts at `start`. Springs may overshoot past 1. */
export const ease = (frame: number, start: number, id: CurveId, fps = 24, dur?: number): number => {
  const f = frame - start;
  if (id === 'C12') return ease(Math.floor(frame / 2) * 2, start, 'C4', fps, dur ?? 16); // C4 on twos
  if (id in SPRINGS) return spring({frame: f, fps, config: SPRINGS[id as keyof typeof SPRINGS]});
  const b = BEZIERS[id as keyof typeof BEZIERS];
  const d = dur ?? b.dur;
  const [x1, y1, x2, y2] = b.pts;
  return interpolate(f, [0, d], [0, 1], {easing: Easing.bezier(x1, y1, x2, y2), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

/** Map progress to a range. */
export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Zooms interpolate log(scale) so they read at constant speed. */
export const logZoom = (t: number, from: number, to: number) => Math.exp(lerp(t, Math.log(from), Math.log(to)));

/** C8 wobble after a hit: 3 Hz, decay 5 (Ebberts defaults). Returns a multiplier around 1. */
export const wobble = (frame: number, start: number, amp = 0.35, fps = 24) => {
  const t = Math.max(0, frame - start) / fps;
  return 1 + amp * Math.sin(2 * Math.PI * 3 * t) * Math.exp(-5 * t);
};

/** C9 weightless hover: 0.25 Hz, loops every 96 frames at 24fps. Returns -1..1. Phase by golden angle: i * 2.4. */
export const hover = (frame: number, phase = 0, hz = 0.25, fps = 24) => Math.sin(2 * Math.PI * hz * (frame / fps) + phase);

/** C10 nervous jitter: three sines under the 6 Hz cap, never repeats. Returns roughly -0.5..0.5. */
export const jitter = (frame: number, phase = 0, fps = 24) => {
  const t = frame / fps + phase;
  return 0.25 * Math.sin(2 * Math.PI * 5.7 * t) + 0.15 * Math.sin(2 * Math.PI * 3.1 * t + 1.3) + 0.1 * Math.sin(2 * Math.PI * 1.3 * t + 0.4);
};

/** C11 tension chirp: frequency 1.5 -> 6 Hz over T seconds, amplitude 30% -> 100%. Returns -1..1. */
export const chirp = (frame: number, start: number, T = 3, fps = 24) => {
  const t = Math.min(T, Math.max(0, frame - start) / fps);
  const ph = 2 * Math.PI * (1.5 * t + ((6 - 1.5) * t * t) / (2 * T));
  return (0.3 + (0.7 * t) / T) * Math.sin(ph);
};

/** Shutter blur from speed: sigma = 0.144 * px/frame, capped at 12. Zero below 12 px/frame (sharp limit). */
export const shutterBlur = (pxPerFrame: number) => (Math.abs(pxPerFrame) <= 12 ? 0 : Math.min(12, 0.144 * Math.abs(pxPerFrame)));

/** Speed of any value function between this frame and the last, for motion blur. */
export const speed = (fn: (f: number) => number, frame: number) => fn(frame) - fn(frame - 1);
