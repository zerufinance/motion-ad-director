// v3 beat grid. One track, 120 bpm, 4/4: a beat is exactly 12 frames at 24 fps,
// a bar 48. Every cut in SHOTS.json sits on a beat. Use these to put hits,
// landings and cuts on the grid instead of picking frames by eye.
import {FPS} from './curves';

export const BPM = 120;
export const BEAT = (FPS * 60) / BPM; // 12 frames
export const HALF = BEAT / 2; // 6 frames (8th note)
export const BAR = BEAT * 4; // 48 frames

/** Frame of beat n (global, from film frame 0). beatFrame(10) → 120. */
export const beatFrame = (n: number): number => n * BEAT;
/** Beat index of a frame, fractional. beatOf(126) → 10.5. */
export const beatOf = (frame: number): number => frame / BEAT;
/** Nearest grid frame; `grid` defaults to a beat (pass HALF or BAR). snap(130) → 132. */
export const snap = (frame: number, grid: number = BEAT): number => Math.round(frame / grid) * grid;
/** Next grid frame at or after `frame`. nextBeat(121) → 132. */
export const nextBeat = (frame: number, grid: number = BEAT): number => Math.ceil(frame / grid) * grid;
/** True on a grid frame. */
export const onBeat = (frame: number, grid: number = BEAT): boolean => frame % grid === 0;
/** Frames since the last beat, 0..BEAT-1. Drive a pulse with it. */
export const sinceBeat = (frame: number): number => ((frame % BEAT) + BEAT) % BEAT;
/** Beat pulse 1 → 0 over `len` frames after each beat (exponential decay), for subtle
 *  scale / glow pumps on framing elements. pulse(gf) at a beat = 1. */
export const pulse = (frame: number, len = 8): number => {
  const t = sinceBeat(frame);
  return t >= len ? 0 : Math.exp((-5 * t) / len);
};
/** Global frame → local shot frame. Pair with beatFrame: toLocal(beatFrame(42), 492) → 12. */
export const toLocal = (globalFrame: number, shotStart: number): number => globalFrame - shotStart;
