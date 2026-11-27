// Curve library C1-C12, exactly as motion-language.md section C.
// Every motion in the film reads one of these. Nothing is linear except
// `linearDrift` (A12 crop scroll, the only place the plan asks for constant speed).
import {Easing, spring} from 'remotion';

export const FPS = 24;
export const W = 1920;
export const H = 1080;
export const CENTER = {x: W / 2, y: H / 2};

// ---------------------------------------------------------------------------
// Springs (own clock; never stretch a spring, pick a different curve)
// ---------------------------------------------------------------------------
export type SpringCfg = {stiffness: number; damping: number; mass: number};

/** C1 confident land: lands f8, 0.3% over. */
export const C1: SpringCfg = {stiffness: 220, damping: 26, mass: 1};
/** C2 impact slam: 99.6% at f3, settles f5, 1.7% over. */
export const C2: SpringCfg = {stiffness: 600, damping: 30, mass: 0.6};
/** C3 letter pop: +10.5% at f5, settles f12. */
export const C3: SpringCfg = {stiffness: 300, damping: 20, mass: 1};
/** C7 pump and dump: +25.4% at f10, settles f35. */
export const C7: SpringCfg = {stiffness: 140, damping: 14, mass: 2.2};

export const SPRINGS = {C1, C2, C3, C7} as const;

/** Closed-form damped oscillator from 0 to 1, t in seconds. Identical to Remotion's
 *  frame-stepped spring() at integer frames (each step is the exact solution), and
 *  smooth between frames, which spring() is not (it steps). */
const springClosed = (t: number, c: SpringCfg): number => {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const z = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
  if (z < 1) {
    const w1 = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(w1 * t) + ((z * w0) / w1) * Math.sin(w1 * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
};

/** Spring value at local frame f (0 before f=0). Integer frames call Remotion
 *  spring(); fractional frames (sub-frame camera blur samples) use the identical
 *  closed form so the shutter sees a smooth path. */
export const springAt = (f: number, c: SpringCfg): number => {
  if (f <= 0) return 0;
  if (Number.isInteger(f)) return spring({frame: f, fps: FPS, config: c});
  return springClosed(f / FPS, c);
};

// ---------------------------------------------------------------------------
// Beziers (shapes; each use states its duration)
// ---------------------------------------------------------------------------
/** C4 calm glide, Carbon expressive standard. Default 36f. */
export const C4_BEZ = [0.4, 0.14, 0.3, 1] as const;
/** C5 tense pull: ease-in, ends at full speed. Default 18f. */
export const C5_BEZ = [0.7, 0, 0.84, 0] as const;
/** C6 whip: symmetric expo in-out. Default 10f. */
export const C6_BEZ = [0.85, 0, 0.15, 1] as const;
/** v1 RACK focus curve (motion-language D, rack focus). Default 10f. */
export const RACK_BEZ = [0.4, 0, 0.2, 1] as const;

const bez = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);
export const c4 = bez(C4_BEZ);
export const c5 = bez(C5_BEZ);
export const c6 = bez(C6_BEZ);
export const rack = bez(RACK_BEZ);

export const DEFAULT_DUR = {C4: 36, C5: 18, C6: 10, C12: 16, RACK: 10} as const;

// ---------------------------------------------------------------------------
// C8-C11: functions of time (t in seconds)
// ---------------------------------------------------------------------------
/** C8 wobble after hit: 1 + A·sin(2π·freq·t + phase)·e^(−decay·t). Library
 *  defaults A 0.35, freq 3, decay 5. For a 6 Hz shake carrier pass freq 6 and
 *  phase π/4 (so no frame of a 4-frame cycle sits at zero). t < 0 gives 1. */
export const C8 = (t: number, A = 0.35, freq = 3, decay = 5, phase = 0): number =>
  t < 0 ? 1 : 1 + A * Math.sin(2 * Math.PI * freq * t + phase) * Math.exp(-decay * t);

/** C8 as an offset (C8 − 1): the ring around a rest value. */
export const ring = (t: number, A = 0.35, freq = 3, decay = 5, phase = 0): number => C8(t, A, freq, decay, phase) - 1;

/** C9 weightless hover, 0..1: 0.5 + 0.5·sin(2π·0.25·t + φ). Loops every 96f. */
export const C9 = (t: number, phase = 0): number => 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t + phase);
/** C9 as a signed bob, −1..1 (what F2 hover uses). */
export const bob = (t: number, phase = 0, hz = 0.25): number => Math.sin(2 * Math.PI * hz * t + phase);

/** C10 nervous jitter: 5.7 + 3.1 + 1.3 Hz, peak sum 0.5. `phase` shifts every term (A19 uses i·1.7 rad). */
export const C10 = (t: number, phase = 0): number =>
  0.25 * Math.sin(2 * Math.PI * 5.7 * t + phase) +
  0.15 * Math.sin(2 * Math.PI * 3.1 * t + 1.3 + phase) +
  0.1 * Math.sin(2 * Math.PI * 1.3 * t + 0.4 + phase);

/** C11 tension chirp phase (radians): frequency rises linearly f0 → f1 over T seconds. */
export const chirpPhase = (t: number, T = 3, f0 = 1.5, f1 = 6): number => {
  const tt = Math.max(0, Math.min(t, T));
  const over = Math.max(0, t - T);
  return 2 * Math.PI * (f0 * tt + ((f1 - f0) * tt * tt) / (2 * T) + f1 * over);
};
/** C11 tension chirp, −1..1: sin with frequency 1.5 → 6 Hz and amplitude 30% → 100% over T seconds. */
export const C11 = (t: number, T = 3, f0 = 1.5, f1 = 6, a0 = 0.3, a1 = 1): number => {
  const k = Math.max(0, Math.min(1, t / T));
  return (a0 + (a1 - a0) * k) * Math.sin(chirpPhase(t, T, f0, f1));
};

/** Hold the frame on twos (C12 and the riso grain reseed). */
export const twos = (frame: number): number => Math.floor(frame / 2) * 2;

// ---------------------------------------------------------------------------
// ease(): one entry point for builders
// ---------------------------------------------------------------------------
export type CurveId = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C12' | 'RACK';

/** Progress of curve `id` at `frame`, for a move that starts at `start`.
 *  Béziers (C4, C5, C6, RACK, C12) run over `dur` frames (default per curve) and
 *  clamp to 0..1. Springs (C1, C2, C3, C7) ignore `dur` and run on their own
 *  clock; C3 and C7 overshoot past 1 on purpose. Before `start` → 0. */
export const ease = (frame: number, start: number, dur: number | undefined, id: CurveId): number => {
  const f = frame - start;
  if (f <= 0) return 0;
  switch (id) {
    case 'C1':
    case 'C2':
    case 'C3':
    case 'C7':
      return springAt(f, SPRINGS[id]);
    case 'C12': {
      const d = dur ?? DEFAULT_DUR.C12;
      return c4(Math.min(1, twos(f) / d));
    }
    default: {
      const d = dur ?? DEFAULT_DUR[id];
      if (f >= d) return 1;
      const fn = id === 'C4' ? c4 : id === 'C5' ? c5 : id === 'C6' ? c6 : rack;
      return fn(f / d);
    }
  }
};

/** Frame (relative to start) at which a curve has landed: springs within 1% and
 *  staying there; Béziers at `dur`. C1 8, C2 5, C3 12, C7 35. */
export const LAND = {C1: 8, C2: 5, C3: 12, C7: 35} as const;

/** Linear interpolation. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Map eased progress onto a value range: tween(frame, 30, 12, 'C4', 0, 100). */
export const tween = (frame: number, start: number, dur: number | undefined, id: CurveId, from: number, to: number): number =>
  lerp(from, to, ease(frame, start, dur, id));

/** Log-scale zoom: s(t) = exp(lerp(ln from, ln to, t)), so a zoom reads at constant speed. */
export const logZoom = (t: number, from: number, to: number): number => Math.exp(lerp(Math.log(from), Math.log(to), t));

/** The only linear motion allowed: constant-speed drift (A12 at ≤ 12 px/frame). */
export const linearDrift = (frame: number, start: number, pxPerFrame: number): number => Math.max(0, frame - start) * pxPerFrame;

// ---------------------------------------------------------------------------
// track(): chained keyframes, each segment on its own curve
// ---------------------------------------------------------------------------
export type Key = {at: number; v: number; curve?: CurveId; dur?: number};

/** Piecewise value from keys sorted by `at`. Segment k runs from key k−1 to key k,
 *  starting at key k−1's frame, on key k's curve (default C4) over key k's `dur`
 *  (default: the gap to key k's `at`; springs ignore it). `log` interpolates in
 *  log space (use it for every scale). Overlapping segments chain: a segment
 *  starts from where the previous one actually is at its start frame. */
export const track = (frame: number, keys: Key[], log = false): number => {
  if (!keys.length) return 0;
  const mix = (a: number, b: number, t: number) => (log ? logZoom(t, a, b) : lerp(a, b, t));
  let from = keys[0].v;
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1];
    const b = keys[k];
    if (frame <= a.at) return from;
    const id = b.curve ?? 'C4';
    const dur = b.dur ?? b.at - a.at;
    if (frame < b.at || k === keys.length - 1) return mix(from, b.v, ease(frame, a.at, dur, id));
    // past this key: the next segment starts where this one actually is at b.at
    from = mix(from, b.v, ease(b.at, a.at, dur, id));
  }
  return from;
};

// ---------------------------------------------------------------------------
// Velocity, shakes, reading time
// ---------------------------------------------------------------------------
/** Per-frame velocity of a position function: p(f) − p(f−1). */
export const velocity = (fn: (f: number) => {x: number; y: number}, frame: number) => {
  const a = fn(frame - 1);
  const b = fn(frame);
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  return {vx, vy, v: Math.hypot(vx, vy), angle: (Math.atan2(vy, vx) * 180) / Math.PI};
};

/** 6 Hz camera shake carrier with C8's e^(−5t) envelope: amp·e^(−5t)·sin(2π·6t + phase).
 *  Peak speed for amp 8 is 12.6 px/frame (the sharp limit). 0 before `start`. */
export const shake6 = (frame: number, start: number, amp: number, phase = Math.PI / 4, end = Infinity): number => {
  if (frame < start || frame > end) return 0;
  const t = (frame - start) / FPS;
  return amp * Math.exp(-5 * t) * Math.sin(2 * Math.PI * 6 * t + phase);
};

/** Reading time for a first-time viewer: still for 1.2 s + 0.3 s per word after it settles. */
export const readFrames = (words: number, fps: number = FPS): number =>
  Math.round(fps * (1.2 + 0.3 * words));

// Speed and blur limits (motion-language 2, MOTION-PLAN 1.3)
export const SHARP_MAX = 12; // px/frame: above this an element gets motion blur
export const READ_MAX = 4; // px/frame: max speed of anything under text being read
export const BLUR_K = 0.144; // σ = 0.144·v
export const BLUR_CAP = 12; // σ cap
export const FAST_MAX = 83; // px/frame: above only on content entering/leaving, ≤ 4 frames
export const JITTER_HZ_CAP = 6;

/** Shutter blur σ for a screen speed v (px/frame): 0 at or under 12, else min(12, 0.144·v). */
export const motionSigma = (v: number): number => (v > SHARP_MAX ? Math.min(BLUR_CAP, BLUR_K * v) : 0);

/** Golden-angle phase for element i (F2): φ = i × 2.4 rad. */
export const goldenPhase = (i: number): number => i * 2.4;
