// The ground: the flat colour plus a quiet background that listens to the film.
// One 2D canvas, drawn as a pure function of t (no randomness at render), so it is cheap and
// deterministic. Five variants; 'tape' is the default. Rules: styles/launch-kinetic.md section 7.
//
// Budget: the background lifts the ground's luma by GROUND_REST (4 %) at rest and by GROUND_PEAK (7 %)
// at the top of a hit. Nothing draws inside `keepOut` (the type), and the corners fall to 55 %.
// The lab that picked 'tape' over the other four: zaps-video/spawnpad-launch/bg-lab/.
import React, {useLayoutEffect, useRef} from 'react';
import {C2, C3, c4, c6, clamp, ez, sp, type P2} from './curves';

export type GroundVariant = 'tape' | 'pulse' | 'sweep' | 'candles' | 'pixel';
export type Box = {x: number; y: number; w: number; h: number};
/** [ticker, value, change %]. Leave value out to draw the ticker alone (no money, no ▲%). */
export type TapeItem = [ticker: string, value?: string, change?: number];
export type GroundProps = {
  /** film time, s */
  t: number;
  /** the ground colour at t (groundAt(t)); flips stay hard cuts */
  color: string;
  variant?: GroundVariant;
  /** every beat of the grid, s */
  beats?: number[];
  /** the big hits (kicks, slams, the drop), s */
  hits?: number[];
  /** ground flip times, s */
  flips?: number[];
  /** where the eye is, screen px */
  focus?: P2;
  /** screen rects the background stays out of (every line of type on screen), feathered */
  keepOut?: Box[];
  /** tape only: the coins on the wall, [ticker, value?, change?]. Use the film's own coins; pass
   *  [ticker] alone for a tickers-only wall. */
  tickers?: TapeItem[];
  /** scales the whole budget; 1 = the rule. Never above 1 in a film. */
  level?: number;
  width?: number;
  height?: number;
};

export const GROUND_REST = 0.04;
export const GROUND_PEAK = 0.07;

// ---------------------------------------------------------------- tone
const rgbOf = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const luma = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const LILAC = [195, 192, 255];
const WHITE = [255, 255, 255];
const INKRGB = [14, 17, 22];
/** The ink the background draws in on this ground, and the alpha that lifts the ground's luma by
 *  d (0..1 of full scale). Dark grounds take lilac, mid grounds white, light grounds ink. */
export const toneOf = (ground: string) => {
  const g = rgbOf(ground);
  const lg = luma(g);
  const tint = lg > 180 ? INKRGB : lg > 90 ? WHITE : LILAC;
  const span = Math.abs(luma(tint) - lg);
  // the same luma step reads stronger on a dark ground, so a hit rises half as far on INK
  const hitScale = clamp(lg / 110, 0.5, 1);
  return {rgb: tint.join(','), a: (d: number) => clamp((d * 255) / span, 0, 1), hitScale};
};

// ---------------------------------------------------------------- time helpers
/** 0..1 swell after the most recent of `times`: rises on C2, falls e^(-u/decay). */
export const swell = (t: number, times: number[], decay: number) => {
  let v = 0;
  for (const at of times) {
    const u = t - at;
    if (u < 0 || u > decay * 9) continue;
    v = Math.max(v, Math.min(1, sp(t, at, C2)) * Math.exp(-u / decay));
  }
  return v;
};
/** how many of `times` have passed, plus the C-eased progress of the latest (each step `dur` s) */
const steps = (t: number, times: number[], dur: number, fn: (x: number) => number) => {
  let n = 0;
  for (const at of times) if (t >= at) n += ez(t, at, dur, fn);
  return n;
};
const lastOf = (t: number, times: number[]) => {
  let l = -Infinity;
  for (const at of times) if (at <= t) l = Math.max(l, at);
  return l;
};
/** deterministic hash -> 0..1 */
const hash = (i: number, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Ctx = {
  c: CanvasRenderingContext2D;
  t: number;
  W: number;
  H: number;
  tone: ReturnType<typeof toneOf>;
  beats: number[];
  hits: number[];
  flips: number[];
  focus: P2;
  tickers: TapeItem[];
  rest: number;
  peak: number;
};
const fill = (k: Ctx, d: number) => `rgba(${k.tone.rgb},${k.tone.a(d)})`;

// ================================================================ 1. tape: the app's ticker wall
// Rows of LED tape (the launchpad's TickerWall, same 9-dot rows), tone on tone. They drift in turn
// left and right and tick two dots forward on every beat. A hit lights the rows near the focus.
// A flip rolls the wall up one row (C6), like a board turning over.
export const TAPE_ITEMS: TapeItem[] = [
  ['$FROG', '$4.2M', 412], ['$SPAWN', '$880K', 96], ['$GM', '$1.1M', -12], ['$WAGMI', '$310K', 58],
  ['$BASED', '$2.7M', 233], ['$COPE', '$94K', -31], ['$MOON', '$640K', 140], ['$HODL', '$1.9M', 21],
  ['$PUMP', '$5.0M', 870], ['$CHAD', '$420K', 69],
];
type Bits = {w: number; bits: Uint8Array};
const TROWS = 9;
const bitCache = new Map<string, Bits>();
const textBits = (str: string): Bits => {
  const hit = bitCache.get(str);
  if (hit) return hit;
  const S = 4;
  const cv = document.createElement('canvas');
  const x = cv.getContext('2d')!;
  const font = `700 ${TROWS * S * 0.86}px 'Mona VF', system-ui, sans-serif`;
  x.font = font;
  const w = Math.ceil(x.measureText(str).width / S) + 2;
  cv.width = w * S;
  cv.height = TROWS * S;
  x.font = font;
  x.textBaseline = 'middle';
  x.fillStyle = '#fff';
  x.fillText(str, S, (TROWS * S) / 2 + S * 0.4);
  const d = x.getImageData(0, 0, cv.width, cv.height).data;
  const bits = new Uint8Array(w * TROWS);
  for (let r = 0; r < TROWS; r++)
    for (let q = 0; q < w; q++) {
      let s = 0;
      for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) s += d[((r * S + yy) * cv.width + q * S + xx) * 4 + 3];
      bits[r * w + q] = s / (S * S * 255) > 0.42 ? 1 : 0;
    }
  const out = {w, bits};
  bitCache.set(str, out);
  return out;
};
const BOLT_ROWS = ['0000011', '0000110', '0001100', '0011000', '0111111', '0000110', '0001100', '0011000', '0110000'];
const boltBits = (pad: number): Bits => {
  const w = 7 + pad * 2;
  const bits = new Uint8Array(w * TROWS);
  BOLT_ROWS.forEach((row, r) => [...row].forEach((v, c) => v === '1' && (bits[r * w + pad + c] = 1)));
  return {w, bits};
};
type Tape = {cols: Uint8Array[]; w: number}; // cols[q] = the 9 bits of column q
const tapeCache = new Map<string, Tape>();
const tapeFor = (k: number, items: TapeItem[]): Tape => {
  const key = `${k}|${items.join(';')}`;
  const hit = tapeCache.get(key);
  if (hit) return hit;
  const n = items.length;
  const start = (k * 3) % n;
  const segs: Bits[] = [];
  for (let i = 0; i < n; i++) {
    const [label, val, ch] = items[(start + i) % n];
    segs.push(textBits(val === undefined ? label : `${label}  ${val}  ${ch >= 0 ? '▲' : '▼'}${Math.abs(ch)}%`), boltBits(4));
  }
  const cols: Uint8Array[] = [];
  for (const s of segs) for (let q = 0; q < s.w; q++) cols.push(Uint8Array.from({length: TROWS}, (_, r) => s.bits[r * s.w + q]));
  const out = {cols, w: cols.length};
  tapeCache.set(key, out);
  return out;
};
const TP = 6; // dot pitch, px
/** One tape drawn once as a bitmap strip (all its dots at full tone); rows blit it every frame. */
const stripCache = new Map<string, {cv: HTMLCanvasElement; w: number}>();
const stripFor = (k: number, rgb: string, items: TapeItem[]) => {
  const key = `${k}|${rgb}|${items.join(';')}`;
  const hit = stripCache.get(key);
  if (hit) return hit;
  const tp = tapeFor(k, items);
  const cv = document.createElement('canvas');
  cv.width = tp.w * TP;
  cv.height = TROWS * TP;
  const x = cv.getContext('2d')!;
  x.fillStyle = `rgb(${rgb})`;
  x.beginPath();
  const r = TP * 0.4;
  tp.cols.forEach((col, q) => {
    for (let rr = 0; rr < TROWS; rr++) {
      if (!col[rr]) continue;
      x.moveTo(q * TP + TP / 2 + r, rr * TP + TP / 2);
      x.arc(q * TP + TP / 2, rr * TP + TP / 2, r, 0, 6.2832);
    }
  });
  x.fill();
  const out = {cv, w: cv.width};
  stripCache.set(key, out);
  return out;
};
const drawTape = (k: Ctx) => {
  const {c, t, W, H} = k;
  const rowH = TP * 13;
  const tick = steps(t, k.beats, 0.25, c4); // beats passed, eased
  const roll = steps(t, k.flips, 0.3, c6); // rows rolled up
  const lift = swell(t, k.hits, 0.45);
  const y0 = -((roll * rowH) % rowH) + TP * 2 - rowH;
  const base = Math.floor(roll);
  for (let j = 0; y0 + j * rowH < H; j++) {
    const row = j + base;
    const st = stripFor(((row % 12) + 12) % 12, k.tone.rgb, k.tickers);
    const dir = row % 2 ? 1 : -1;
    const speed = 54 + 9 * ((row * 7) % 3); // px/s: 54, 63 or 72, about 1 px a frame
    const off = dir * (speed * t + 2 * TP * tick); // px; each beat ticks the tape 2 dots on C4
    const yy = y0 + j * rowH;
    const depth = 0.82 + (0.18 * ((row * 5) % 4)) / 3;
    const near = Math.exp(-(((yy + 4.5 * TP - k.focus.y) / 240) ** 2));
    c.globalAlpha = k.tone.a(k.rest * depth + (k.peak - k.rest * depth) * lift * near);
    for (let x = -(((off % st.w) + st.w) % st.w); x < W; x += st.w) c.drawImage(st.cv, x, yy);
  }
  c.globalAlpha = 1;
};

// ================================================================ 2. pulse: the ground listens
// A fine LED dot grid drifting up and right. Every beat sends a faint ring out of the focus; a hit
// or a flip sends a full one. Dots swell as the ring passes.
const drawPulse = (k: Ctx) => {
  const {c, t, W, H, focus} = k;
  const G = 20;
  const ox = (t * 42) % G;
  const oy = (-t * 26) % G;
  const ev: {at: number; a: number}[] = [];
  for (const at of k.beats) if (t >= at && t - at < 1.4) ev.push({at, a: 0.4});
  for (const at of [...k.hits, ...k.flips]) if (t >= at && t - at < 1.6) ev.push({at, a: 1});
  const V = 1500; // ring speed px/s
  const BW = 80; // ring half width
  const buckets = new Map<number, Path2D>();
  for (let y = oy - G; y < H + G; y += G)
    for (let x = ox - G; x < W + G; x += G) {
      const dist = Math.hypot(x - focus.x, y - focus.y);
      let lv = 0;
      for (const e of ev) {
        const u = t - e.at;
        const g = (dist - V * u) / BW;
        lv += e.a * Math.exp(-u / 0.5) * Math.exp(-g * g);
      }
      lv = Math.min(1, lv);
      const b = Math.floor(lv * 8); // 9 alpha buckets keep it to 9 fills
      let p = buckets.get(b);
      if (!p) buckets.set(b, (p = new Path2D()));
      const rad = 2 + 1.3 * lv;
      p.moveTo(x + rad, y);
      p.arc(x, y, rad, 0, 6.2832);
    }
  for (const [b, p] of buckets) {
    c.fillStyle = fill(k, k.rest * 0.85 + (k.peak - k.rest * 0.85) * (b / 8));
    c.fill(p);
  }
};

// ================================================================ 3. sweep: a studio light
// One soft key light behind the focus that crosses the frame slowly, and a faint diagonal beam
// that passes every 8 s. A hit swells the key; a flip cuts the light to the other side.
const drawSweep = (k: Ctx) => {
  const {c, t, W, H, focus} = k;
  const lf = lastOf(t, k.flips);
  const since = Number.isFinite(lf) ? t - lf : t + 1;
  const side = (k.flips.filter((f) => f <= t).length % 2 ? -1 : 1);
  const lx = focus.x - side * 520 + side * 160 * since;
  const ly = focus.y + 220;
  const hit = swell(t, k.hits, 0.5);
  const R = 900 * (1 + 0.08 * sp(t, lastOf(t, k.hits), C3) * hit);
  const g = c.createRadialGradient(lx, ly, 0, lx, ly, R);
  const d0 = k.rest * 1.2 + (k.peak - k.rest * 1.2) * hit;
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    g.addColorStop(u, fill(k, d0 * (1 - u) * (1 - u) * (1 + 2 * u)));
  }
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // the beam
  const per = 6;
  const ph = ((t + 2) % per) / per;
  const bx = -700 + ph * (W + 1400);
  c.save();
  c.translate(bx, H / 2);
  c.rotate(-0.33);
  const lg = c.createLinearGradient(-260, 0, 260, 0);
  lg.addColorStop(0, fill(k, 0));
  lg.addColorStop(0.5, fill(k, k.rest * 0.9));
  lg.addColorStop(1, fill(k, 0));
  c.fillStyle = lg;
  c.fillRect(-260, -H, 520, H * 2);
  c.restore();
};

// ================================================================ 4. candles: the chart weather
// A tone-on-tone candle chart across the lower frame. It steps one candle left on every beat
// (a new candle every beat) and drifts between. A hit pumps the bodies (C3). A flip re-centres
// the price. Up candles filled, down candles hollow.
const price = (i: number) => 2.4 * i + 46 * Math.sin(i * 0.31) + 22 * Math.sin(i * 0.113 + 1.7) + 30 * (hash(i, 3) - 0.5);
const drawCandles = (k: Ctx) => {
  const {c, t, W, H} = k;
  const PIT = 34;
  const BWD = 22;
  const scroll = PIT * steps(t, k.beats, 0.22, c4) + 56 * t;
  const i0 = Math.floor(scroll / PIT) - 2;
  const fx = scroll / PIT;
  const centre = price(fx + 28);
  const pump = 1 + 0.35 * swell(t, k.hits, 0.4);
  const flipShift = 60 * (k.flips.filter((f) => f <= t).length % 2);
  const midY = H * 0.68 + flipShift;
  const sc = 2.6;
  const up = new Path2D();
  const dn = new Path2D();
  for (let i = i0; (i - fx) * PIT < W + PIT; i++) {
    const x = (i - fx) * PIT;
    const o = price(i - 1);
    const cl = price(i);
    const hi = Math.max(o, cl) + 10 + 18 * hash(i, 7);
    const lo = Math.min(o, cl) - 10 - 18 * hash(i, 9);
    const yO = midY - (o - centre) * sc;
    const yC = midY - (cl - centre) * sc;
    const mid = (yO + yC) / 2;
    const half = (Math.max(6, Math.abs(yC - yO)) / 2) * pump;
    const p = cl >= o ? up : dn;
    p.rect(x - 1, midY - (hi - centre) * sc, 2, (hi - lo) * sc);
    if (cl >= o) up.rect(x - BWD / 2, mid - half, BWD, half * 2);
    else {
      dn.rect(x - BWD / 2, mid - half, BWD, 2);
      dn.rect(x - BWD / 2, mid + half - 2, BWD, 2);
      dn.rect(x - BWD / 2, mid - half, 2, half * 2);
      dn.rect(x + BWD / 2 - 2, mid - half, 2, half * 2);
    }
  }
  c.fillStyle = fill(k, k.rest);
  c.fill(up);
  c.fillStyle = fill(k, k.rest * 1.15);
  c.fill(dn);
};

// ================================================================ 5. pixel: bolt monogram, glitch
// The share cards' pixel window: a field of big pixel bolts (the ticker wall's bolt, 24 px cells)
// rising slowly, like a launch. A hit tears one band of rows sideways for 6 frames (the share card's
// glitch) and lights the bolts; a flip tears three bands.
const drawPixel = (k: Ctx) => {
  const {c, t, W, H} = k;
  const CELL = 24;
  const SQ = 18;
  const DX = 420;
  const DY = 330;
  const rise = 60 * t + 10 * steps(t, k.beats, 0.25, c4);
  const hit = swell(t, k.hits, 0.4);
  const d = k.rest * 0.8 + (k.peak - k.rest * 0.8) * hit;
  // tears: [yTop, yBottom, dx]
  const tears: [number, number, number][] = [];
  k.hits.forEach((at, i) => {
    const u = t - at;
    if (u >= 0 && u < 0.1) {
      const y = 140 + hash(i, 21) * (H - 280);
      tears.push([y, y + 3 * CELL, (hash(i, 5) > 0.5 ? 1 : -1) * 2 * CELL * (1 - ez(t, at + 0.06, 0.04, c6))]);
    }
  });
  k.flips.forEach((at, i) => {
    const u = t - at;
    if (u >= 0 && u < 0.067) for (let b = 0; b < 3; b++) {
      const y = 100 + hash(i * 3 + b, 41) * (H - 200);
      tears.push([y, y + (2 + b) * CELL, (b % 2 ? 1 : -1) * (1 + b) * CELL]);
    }
  });
  const shift = (y: number) => {
    for (const [a, b, dx] of tears) if (y >= a && y < b) return dx;
    return 0;
  };
  const p = new Path2D();
  const ry = rise % DY;
  for (let j = -1; j * DY - ry < H + DY; j++) {
    const by = j * DY - ry + 60;
    const row = j + Math.floor(rise / DY);
    const sx = (row % 2 ? DX / 2 : 0) - 120;
    for (let bx = sx; bx < W + DX; bx += DX) {
      for (let r = 0; r < 9; r++) {
        const y = by + r * CELL;
        const dx = shift(y);
        for (let q = 0; q < 7; q++) if (BOLT_ROWS[r][q] === '1') p.rect(bx + q * CELL + dx, y, SQ, SQ);
      }
    }
  }
  c.fillStyle = fill(k, d);
  c.fill(p);
};

const DRAW: Record<GroundVariant, (k: Ctx) => void> = {tape: drawTape, pulse: drawPulse, sweep: drawSweep, candles: drawCandles, pixel: drawPixel};

/** Clear a feathered hole: a solid core (the box plus PAD) and FEATHER px of gradient around it. */
const PAD = 24;
const FEATHER = 56;
const cutOut = (c: CanvasRenderingContext2D, b: Box) => {
  const x0 = b.x - PAD, y0 = b.y - PAD, x1 = b.x + b.w + PAD, y1 = b.y + b.h + PAD, F = FEATHER;
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const lin = (ax: number, ay: number, bx: number, by: number) => {
    const g = c.createLinearGradient(ax, ay, bx, by);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    return g;
  };
  c.fillStyle = lin(0, y0, 0, y0 - F);
  c.fillRect(x0, y0 - F, x1 - x0, F);
  c.fillStyle = lin(0, y1, 0, y1 + F);
  c.fillRect(x0, y1, x1 - x0, F);
  c.fillStyle = lin(x0, 0, x0 - F, 0);
  c.fillRect(x0 - F, y0, F, y1 - y0);
  c.fillStyle = lin(x1, 0, x1 + F, 0);
  c.fillRect(x1, y0, F, y1 - y0);
  for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, F);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(cx === x0 ? cx - F : cx, cy === y0 ? cy - F : cy, F, F);
  }
};
// Corners fall to 55 %, so no corner ever lights up. A CSS mask costs nothing per frame.
const VIGNETTE = 'radial-gradient(ellipse 75% 75% at 50% 50%, #000 45%, rgba(0,0,0,0.55) 100%)';

/** Draws the background (not the flat ground) for one frame into a 2D context of the given size.
 *  Pure function of its props; <Ground> calls it every frame. */
export const drawGround = (c: CanvasRenderingContext2D, p: GroundProps) => {
  const {t, color, variant = 'tape', beats = [], hits = [], flips = [], focus = {x: 960, y: 540}, keepOut = [], tickers = TAPE_ITEMS, level = 1, width = 1920, height = 1080} = p;
  c.clearRect(0, 0, width, height);
  const tone = toneOf(color);
  const rest = GROUND_REST * level;
  const peak = rest + (GROUND_PEAK - GROUND_REST) * level * tone.hitScale;
  const k: Ctx = {c, t, W: width, H: height, tone, beats, hits, flips, focus, tickers, rest, peak};
  DRAW[variant](k);
  // the type wins: cut the background out under every line, with feathered edges
  for (const b of keepOut) cutOut(c, b);
  c.globalCompositeOperation = 'source-over';
};

/** The flat ground and its background. Put it first inside the film's AbsoluteFill. */
export const Ground: React.FC<GroundProps> = (props) => {
  const {color, width = 1920, height = 1080} = props;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (c) drawGround(c, props);
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width, height, background: color}}>
      <canvas ref={ref} width={width} height={height} style={{position: 'absolute', left: 0, top: 0, width, height, maskImage: VIGNETTE, WebkitMaskImage: VIGNETTE}} />
    </div>
  );
};
