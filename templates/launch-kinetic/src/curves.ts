// The series' curve core, copied unchanged from the Base v2 / Discover films (C1..C11).
export const FPS = 60;
// ---------------------------------------------------------------- basics
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const logLerp = (a: number, b: number, t: number) => Math.exp(lerp(Math.log(a), Math.log(b), t));
export type P2 = {x: number; y: number};
export const P = (x: number, y: number): P2 => ({x, y});
export const mixP = (a: P2, b: P2, t: number): P2 => P(lerp(a.x, b.x, t), lerp(a.y, b.y, t));
export const quadP = (a: P2, c: P2, b: P2, u: number): P2 =>
  P((1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y);
export const quadTan = (a: P2, c: P2, b: P2, u: number): P2 =>
  P(2 * (1 - u) * (c.x - a.x) + 2 * u * (b.x - c.x), 2 * (1 - u) * (c.y - a.y) + 2 * u * (b.y - c.y));

// ---------------------------------------------------------------- springs (C1 C2 C3)
export type Spring = {k: number; c: number; m: number};
/** C1 confident land: 220/26/1, zeta 0.88, 0.3% over, settles 0.33 s. */
export const C1: Spring = {k: 220, c: 26, m: 1};
/** C2 impact slam: 600/30/0.6, zeta 0.79, 1.7% over, 99.6% at 0.125 s. */
export const C2: Spring = {k: 600, c: 30, m: 0.6};
/** C3 letter pop: 300/20/1, zeta 0.58, +10.5% at 0.21 s, settles 0.5 s. */
export const C3: Spring = {k: 300, c: 20, m: 1};

/** Damped oscillator 0 -> 1, t in seconds (exact solution, smooth at any sample). */
export const spring = (t: number, s: Spring): number => {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(s.k / s.m);
  const z = s.c / (2 * Math.sqrt(s.k * s.m));
  if (z < 1) {
    const w1 = w0 * Math.sqrt(1 - z * z);
    const env = Math.exp(-z * w0 * t);
    // settled: return exactly 1. A residual under 1e-6 would print in CSS as "1e-7", which is invalid,
    // so the browser drops the whole transform for that frame and the layer snaps by a pixel.
    if (env < 1e-6) return 1;
    return 1 - env * (Math.cos(w1 * t) + ((z * w0) / w1) * Math.sin(w1 * t));
  }
  if (Math.exp(-w0 * t) * (1 + w0 * t) < 1e-6) return 1;
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
};
/** d/dt of spring(), per second. */
export const springVel = (t: number, s: Spring): number => {
  if (t <= 0) return 0;
  const h = 1e-4;
  return (spring(t + h, s) - spring(t - h > 0 ? t - h : 0, s)) / (t - h > 0 ? 2 * h : t + h);
};
export const sp = (t: number, start: number, s: Spring) => spring(t - start, s);

// ---------------------------------------------------------------- beziers (C4 C5 C6)
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(u) - x;
      const d = dx(u);
      if (Math.abs(e) < 1e-7) break;
      if (Math.abs(d) < 1e-6) break;
      u -= e / d;
    }
    let lo = 0, hi = 1;
    if (Math.abs(sx(u) - x) > 1e-6) {
      u = x;
      for (let i = 0; i < 40; i++) {
        if (sx(u) < x) lo = u; else hi = u;
        u = (lo + hi) / 2;
      }
    }
    return sy(u);
  };
};
/** C4 calm glide (0.4, 0.14, 0.3, 1): Carbon expressive standard. */
export const c4 = bezier(0.4, 0.14, 0.3, 1);
/** C5 tense pull (0.7, 0, 0.84, 0): ease-in that leaves at full speed. */
export const c5 = bezier(0.7, 0, 0.84, 0);
/** C4 camera form (0.4, 0, 0.3, 1): C4 with the start handle flat, so a camera move leaves
 *  its drift with zero added speed (C4 itself starts at 0.35x average speed: a visible kick). */
export const c4c = bezier(0.4, 0, 0.3, 1);
/** C6 whip (0.85, 0, 0.15, 1): symmetric expo in-out. */
export const c6 = bezier(0.85, 0, 0.15, 1);
export const ez = (t: number, start: number, dur: number, fn: (x: number) => number) => {
  const v = fn(clamp((t - start) / dur));
  return v < 1e-7 ? 0 : v > 1 - 1e-7 ? 1 : v; // keep 1 - v and v out of CSS exponent form
};

// ---------------------------------------------------------------- functions of time
/** C8 ring around rest: A * sin(2 pi f t + ph) * e^(-d t). 0 before start. */
/** |x| < 1e-6 -> 0, so no value reaches CSS in exponent form ("3e-7" is not a valid CSS number). */
export const tiny0 = (x: number) => (Math.abs(x) < 1e-6 ? 0 : x);
export const ring = (t: number, start: number, A: number, f: number, d: number, ph = 0) => {
  const u = t - start;
  return u < 0 ? 0 : tiny0(A * Math.sin(2 * Math.PI * f * u + ph) * Math.exp(-d * u));
};
/** C9 hover: amp * sin(2 pi hz t + ph). Rounded, no decay. */
export const hover = (t: number, amp: number, hz: number, ph = 0) => tiny0(amp * Math.sin(2 * Math.PI * hz * t + ph));
/** C11 tension chirp: frequency f0 -> f1 and amplitude a0 -> a1 over T seconds, from start. */
export const chirp = (t: number, start: number, T: number, f0 = 1.5, f1 = 6, a0 = 0.3, a1 = 1) => {
  const u = t - start;
  if (u < 0) return 0;
  const uu = Math.min(u, T);
  const ph = 2 * Math.PI * (f0 * uu + ((f1 - f0) * uu * uu) / (2 * T) + f1 * Math.max(0, u - T));
  return lerp(a0, a1, clamp(u / T)) * Math.sin(ph);
};
/** Fringe offset (px) for display type: 6 px on landing, gone in 0.42 s (quadratic). */
export const fringe = (t: number, land: number, px = 6) => {
  const k = clamp(1 - (t - land) / 0.42);
  return t < land ? px : px * k * k;
};


