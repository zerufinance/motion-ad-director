// Type techniques A1-A20 (motion-language.md section A) that MOTION-PLAN.md uses.
// Every component takes a start frame (local) and a curve id. Text stays a flat
// fill: no texture inside letters, no blur on type being read (A7 roll and the
// A15 units digit blur only while they move faster than reading allows).
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {continueRender, delayRender, Freeze, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C10, CurveId, ease, FPS, lerp, LAND, motionSigma} from './curves';
import {AxisBlur, DirBlur} from './camera';

type CSS = React.CSSProperties;

/** Split text into characters, keeping spaces as non-collapsing spans. */
const chars = (t: string): string[] => Array.from(t);
const NBSP = ' ';

/** Where an animated block sits. Pass as `pos` (e.g. {position:'absolute', left:160, top:300}). */
type Pos = {pos?: CSS};

/** Normalised speed of a curve at frame (|p(f) − p(f−1)|), and its peak over the first n frames. */
const speedOf = (frame: number, start: number, dur: number | undefined, id: CurveId) =>
  Math.abs(ease(frame, start, dur, id) - ease(frame - 1, start, dur, id));
const peakSpeed = (dur: number | undefined, id: CurveId) => {
  let m = 0;
  for (let f = 1; f <= 40; f++) m = Math.max(m, speedOf(f, 0, dur, id));
  return m || 1;
};

/** First frame (relative) a curve is within 1% of rest. */
const landOf = (id: CurveId, dur?: number): number => (id in LAND ? LAND[id as keyof typeof LAND] : dur ?? 36);

// ---------------------------------------------------------------------------
// Font metrics (hhea, read from public/fonts with fontTools; Chrome lays out with these)
// ---------------------------------------------------------------------------
export const FONT_METRICS = {
  zodiak: {asc: 0.99, desc: 0.28, cap: 0.7, x: 0.52},
  mona: {asc: 1.09, desc: 0.32, cap: 0.729, x: 0.517},
  mono: {asc: 0.945, desc: 0.2, cap: 0.73, x: 0.5},
} as const;
export type FontKey = keyof typeof FONT_METRICS;

/** Which metrics a CSS fontFamily string uses (default Zodiak). */
export const fontKeyOf = (family?: string): FontKey =>
  !family ? 'zodiak' : /Monaspace/i.test(family) ? 'mono' : /Mona/i.test(family) ? 'mona' : 'zodiak';

/** Baseline position from the top of a line box, in em: (lh − (asc + desc))/2 + asc.
 *  Zodiak 330px at lh 0.92 → 0.815em = 269px below the line's top. */
export const baselineEm = (font: FontKey, lineHeight: number): number => {
  const m = FONT_METRICS[font];
  return (lineHeight - (m.asc + m.desc)) / 2 + m.asc;
};
/** Cap-top position from the top of a line box, in em. Cap centre = (baseline + capTop)/2. */
export const capTopEm = (font: FontKey, lineHeight: number): number => baselineEm(font, lineHeight) - FONT_METRICS[font].cap;

const hasDescender = (t: unknown): boolean => typeof t !== 'string' || /[gjpqyQ,;()\[\]]/.test(t);
const lhOf = (style?: CSS, fallback = 1.2): number => (typeof style?.lineHeight === 'number' ? style.lineHeight : fallback);

// ---------------------------------------------------------------------------
// A1 · Letter pop
// ---------------------------------------------------------------------------
/** Letters rise `rise` px (default 0.4 cap ≈ 0.28em) from a baseline mask on C3,
 *  overshoot, settle; scaleY stretches to 1.12 while rising.
 *  Stagger default s = min(2, 6/(n−1)). Letters are invisible before their start.
 *  <LetterPop text="EARLY" start={4} stagger={1.5} style={{fontSize: 330, ...}} /> */
export const LetterPop: React.FC<
  Pos & {text: string; start: number; curve?: CurveId; dur?: number; stagger?: number; rise?: number; stretch?: number; mask?: boolean; below?: number; style?: CSS}
> = ({text, start, curve = 'C3', dur, stagger, rise, stretch = 0.12, mask = true, below, style, pos}) => {
  const frame = useCurrentFrame();
  const cs = chars(text);
  const n = cs.filter((c) => c !== ' ').length;
  const s = stagger ?? Math.min(2, 6 / Math.max(1, n - 1));
  const fs = typeof style?.fontSize === 'number' ? style.fontSize : 100;
  const fk = fontKeyOf(style?.fontFamily as string | undefined);
  const lh = lhOf(style);
  const R = rise ?? 0.4 * FONT_METRICS[fk].cap * fs;
  // mask edge: the baseline (+ room for descenders), in em from the letter box's bottom
  const bottomInset = lh - baselineEm(fk, lh) - (below ?? (hasDescender(text) ? FONT_METRICS[fk].desc : 0.01));
  const vmax = peakSpeed(dur, curve);
  let li = -1;
  return (
    <div style={{...pos, ...style, whiteSpace: 'pre'}}>
      {cs.map((c, i) => {
        if (c === ' ') return <span key={i}>{NBSP}</span>;
        li++;
        const st = start + li * s;
        const p = ease(frame, st, dur, curve);
        const v = speedOf(frame, st, dur, curve) / vmax;
        const sy = 1 + stretch * v;
        return (
          <span key={i} style={{display: 'inline-block', clipPath: mask ? `inset(-0.6em -0.3em ${bottomInset}em -0.3em)` : undefined, visibility: frame < st ? 'hidden' : 'visible'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * R}px) scale(${1 / Math.sqrt(sy)}, ${sy})`, transformOrigin: '50% 100%'}}>{c}</span>
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A2 · Width inflate (Mona Sans wdth + wght)
// ---------------------------------------------------------------------------
/** A word inflates in width and weight on C7 (overshoot 25% at f10), optionally
 *  sags back on C5. Centred in a fixed-width box so it never walks.
 *  `scaleX`: also scale horizontally by the curve (S05: from zero width).
 *  <WidthInflate text="VOLUME" start={0} width={1920} scaleX style={{fontSize: 280}} /> */
export const WidthInflate: React.FC<
  Pos & {
    text: string;
    start: number;
    curve?: CurveId;
    dur?: number;
    wdth?: [number, number];
    wght?: [number, number];
    scaleX?: boolean;
    clampAxes?: boolean; // axes stop at the top of their range (default true); scaleX carries the overshoot
    deflate?: {start: number; dur?: number; curve?: CurveId};
    width?: number;
    style?: CSS;
  }
> = ({text, start, curve = 'C7', dur, wdth = [75, 125], wght = [400, 900], scaleX = false, clampAxes = true, deflate, width = 1920, style, pos}) => {
  const frame = useCurrentFrame();
  let p = ease(frame, start, dur, curve);
  if (deflate) p *= 1 - ease(frame, deflate.start, deflate.dur ?? 18, deflate.curve ?? 'C5');
  const a = clampAxes ? Math.min(1, p) : p;
  const w = lerp(wdth[0], wdth[1], a);
  const g = lerp(wght[0], wght[1], a);
  return (
    <div style={{width, textAlign: 'center', whiteSpace: 'pre', ...pos}}>
      <span
        style={{
          display: 'inline-block',
          fontFamily: "'Mona VF', Helvetica, Arial, sans-serif",
          ...style,
          fontVariationSettings: `'wdth' ${w}, 'wght' ${g}`,
          transform: scaleX ? `scaleX(${Math.max(0, p)})` : undefined,
          transformOrigin: '50% 50%',
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Current Mona axes for a width-inflate state (for builders who draw copies). */
export const inflateAxes = (p: number, wdth: [number, number] = [75, 125], wght: [number, number] = [400, 900]) => {
  const a = Math.min(1, Math.max(0, p));
  return `'wdth' ${lerp(wdth[0], wdth[1], a)}, 'wght' ${lerp(wght[0], wght[1], a)}`;
};

// ---------------------------------------------------------------------------
// A3 · Weight breath (Zodiak wght)
// ---------------------------------------------------------------------------
/** Weight from → to on C4 (36f default), optional rise in px on the same curve.
 *  S13: <WeightBreath text="they were earlier." start={44} dur={12} from={100} to={400} rise={27} /> */
export const WeightBreath: React.FC<Pos & {text: string; start: number; curve?: CurveId; dur?: number; from?: number; to?: number; rise?: number; style?: CSS}> = ({
  text,
  start,
  curve = 'C4',
  dur = 36,
  from = 300,
  to = 800,
  rise = 0,
  style,
  pos,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, start, dur, curve);
  return (
    <div style={{...pos, ...style, whiteSpace: 'pre', fontWeight: undefined, fontVariationSettings: `'wght' ${lerp(from, to, p)}`, transform: rise ? `translateY(${(1 - p) * rise}px)` : undefined, visibility: frame < start ? 'hidden' : 'visible'}}>
      {text}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A4 · Outline to fill
// ---------------------------------------------------------------------------
export const OUTLINE_PERIMETER_EM = 6; // dash length in em: about the longest glyph outline, so every glyph is drawn by p = 1

/** The word's outline draws (SVG text stroke-dash; Chrome dashes each glyph
 *  outline from its own start point, so all glyphs draw at once) over `drawDur` on
 *  `curve`. A glyph with outline length L is complete at p = L / (perimeterEm·size);
 *  short glyphs finish first. Then the fill snaps on over `fillDur` (opacity
 *  0 → 1), the outline holds `hold` frames more and goes.
 *  S12: <OutlineToFill text="29 wallets." start={2} drawDur={18} style={{fontSize: 64, ...}} color={OFF} /> */
export const OutlineToFill: React.FC<
  Pos & {text: string; start: number; curve?: CurveId; drawDur?: number; fillDur?: number; hold?: number; strokeWidth?: number; perimeterEm?: number; color: string; width?: number; height?: number; style?: CSS}
> = ({text, start, curve = 'C4', drawDur = 18, fillDur = 2, hold = 6, strokeWidth = 2, perimeterEm = OUTLINE_PERIMETER_EM, color, width = 1600, height, style, pos}) => {
  const frame = useCurrentFrame();
  const fs = typeof style?.fontSize === 'number' ? style.fontSize : 64;
  const h = height ?? fs * 1.3;
  const p = ease(frame, start, drawDur, curve);
  const fillStart = start + drawDur;
  const fill = Math.max(0, Math.min(1, (frame - fillStart) / fillDur));
  const strokeOn = frame >= start && frame < fillStart + fillDur + hold;
  return (
    <svg width={width} height={h} style={{overflow: 'visible', ...pos}}>
      <text
        x={0}
        y={fs * 0.98}
        style={{...style, fontSize: fs}}
        fill={color}
        fillOpacity={fill}
        stroke={strokeOn ? color : 'none'}
        strokeWidth={strokeWidth}
        strokeDasharray={`${perimeterEm * fs} ${perimeterEm * fs}`}
        strokeDashoffset={perimeterEm * fs * (1 - p)}
        strokeLinejoin="round"
      >
        {text}
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// A5 · Echo copies
// ---------------------------------------------------------------------------
export const ECHO_OPACITY = [0.6, 0.45, 0.3, 0.18, 0.08];

/** Renders its children `copies` more times behind themselves, copy i frozen at
 *  frame − lag·i, at the A5 opacities. Children animate from useCurrentFrame().
 *  `offset(i)` can push copy i to its own place.
 *  <Echo lag={2}><Card /></Echo> */
export const Echo: React.FC<{copies?: number; lag?: number; opacities?: number[]; offset?: (i: number) => CSS; children: React.ReactNode}> = ({
  copies = 5,
  lag = 2,
  opacities = ECHO_OPACITY,
  offset,
  children,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({length: copies}, (_, k) => {
        const i = copies - k; // farthest first
        return (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: opacities[i - 1] ?? 0.05, ...offset?.(i)}}>
            <Freeze frame={frame - lag * i}>{children}</Freeze>
          </div>
        );
      })}
      <div style={{position: 'absolute', inset: 0}}>{children}</div>
    </>
  );
};

// ---------------------------------------------------------------------------
// A6 · Replicate grid
// ---------------------------------------------------------------------------
export type ReplicateStep = {at: number; cells: Array<{x: number; y: number}>; w: number};

/** Tiles appear step by step; a new tile is born at its parent's position
 *  (parent = i − previous count) and slides to its cell on `curve` (C2); old tiles
 *  slide to their new cells and resize on the same curve.
 *  `render(i, w)` draws tile i at width w (centred on its position).
 *  S06: <Replicate steps={STEPS} render={(i, w) => <Chip w={w} />} /> */
export const Replicate: React.FC<{steps: ReplicateStep[]; curve?: CurveId; dur?: number; render: (i: number, w: number, frame: number) => React.ReactNode; tileStyle?: (i: number) => CSS}> = ({
  steps,
  curve = 'C2',
  dur,
  render,
  tileStyle,
}) => {
  const frame = useCurrentFrame();
  let k = -1;
  for (let s = 0; s < steps.length; s++) if (frame >= steps[s].at) k = s;
  if (k < 0) return null;
  const cur = steps[k];
  const prev = k > 0 ? steps[k - 1] : null;
  const p = prev ? ease(frame, cur.at, dur, curve) : 1;
  const nPrev = prev ? prev.cells.length : 0;
  return (
    <>
      {cur.cells.map((c, i) => {
        const from = prev ? prev.cells[i < nPrev ? i : Math.max(0, Math.min(nPrev - 1, i - nPrev))] : c;
        const x = lerp(from.x, c.x, p);
        const y = lerp(from.y, c.y, p);
        const w = prev ? lerp(prev.w, cur.w, p) : cur.w;
        // directional blur while sliding fast
        const pp = prev ? ease(frame - 1, cur.at, dur, curve) : 1;
        const vx = (c.x - from.x) * (p - pp);
        const vy = (c.y - from.y) * (p - pp);
        const sg = motionSigma(Math.hypot(vx, vy));
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 0, height: 0, ...tileStyle?.(i)}}>
            <DirBlur sigma={sg} angle={(Math.atan2(vy, vx) * 180) / Math.PI} style={{position: 'absolute', left: -w, top: -w, width: 2 * w, height: 2 * w}}>
              <div style={{position: 'absolute', left: w / 2, top: w / 2, width: w, height: w, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{render(i, w, frame)}</div>
            </DirBlur>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------------------
// A7 · Slot swap
// ---------------------------------------------------------------------------
export const SLOT_ROLL = 4;
export const SLOT_SIGMA = 6;

/** The last word of a fixed line rolls vertically to the next word. `rolls[i]`
 *  starts the roll from words[i] to words[i+1]; each roll has its own curve and
 *  duration (A7: 4f on C6; S14's last roll on C1). Vertical blur only while the
 *  roll moves faster than 12 px/frame: σ 6 fixed (A7) or by speed (`sigma: 'speed'`).
 *  <SlotSwap words={['HIDDEN BAGS.', 'BUNDLES.', 'FAKE VOLUME.']} lineHeight={140}
 *    rolls={[{at: 36, curve: 'C6', dur: 4}, {at: 64, curve: 'C1', sigma: 'speed'}]} /> */
export const SlotSwap: React.FC<
  Pos & {words: string[]; rolls: Array<{at: number; curve?: CurveId; dur?: number; sigma?: number | 'speed'}>; lineHeight: number; width?: number; style?: CSS}
> = ({words, rolls, lineHeight, width, style, pos}) => {
  const frame = useCurrentFrame();
  const posAt = (f: number) => {
    let y = 0;
    rolls.forEach((r) => {
      y += ease(f, r.at, r.dur ?? SLOT_ROLL, r.curve ?? 'C6');
    });
    return y * lineHeight;
  };
  const y = posAt(frame);
  const v = Math.abs(y - posAt(frame - 1));
  const active = rolls.find((r) => frame >= r.at && frame < r.at + landOf(r.curve ?? 'C6', r.dur ?? SLOT_ROLL) + 1);
  let sg = 0;
  if (v > 12 && active) sg = active.sigma === 'speed' ? motionSigma(v) : active.sigma ?? SLOT_SIGMA;
  return (
    <div style={{position: 'relative', height: lineHeight, overflow: 'hidden', width, ...pos}}>
      <AxisBlur sy={sg} style={{position: 'absolute', left: 0, top: -y, ...style, lineHeight: `${lineHeight}px`, whiteSpace: 'pre'}}>
        {words.map((w, i) => (
          <div key={i} style={{height: lineHeight}}>
            {w}
          </div>
        ))}
      </AxisBlur>
    </div>
  );
};

// ---------------------------------------------------------------------------
// A8 · One-letter swap
// ---------------------------------------------------------------------------
/** At frame `at` (hard cut) the letters that differ switch; every other letter
 *  keeps its pixel (the new letter is centred in the old letter's slot).
 *  <LetterSwap from="HOLD" to="SOLD" at={22} style={{...}} /> */
export const LetterSwap: React.FC<Pos & {from: string; to: string; at: number; style?: CSS; swapStyle?: CSS}> = ({from, to, at, style, swapStyle, pos}) => {
  const frame = useCurrentFrame();
  const a = chars(from);
  const b = chars(to);
  const on = frame >= at;
  return (
    <div style={{...pos, ...style, whiteSpace: 'pre'}}>
      {a.map((c, i) => {
        const nc = b[i] ?? '';
        if (!on || nc === c) return <span key={i}>{c === ' ' ? NBSP : c}</span>;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{visibility: 'hidden'}}>{c}</span>
            <span style={{position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', ...swapStyle}}>{nc}</span>
          </span>
        );
      })}
      {on && b.length > a.length ? <span>{b.slice(a.length).join('')}</span> : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A9 · Split and slide
// ---------------------------------------------------------------------------
/** The word is sliced into `bands` horizontal bands that slide in from
 *  alternating sides (`travel` px) on C2, staggered 1f, and lock. Bands are
 *  hidden before their own start (no fade).
 *  <SplitSlide text="4 wallets. 1 bundle." start={6} style={{...}} /> */
export const SplitSlide: React.FC<Pos & {text: React.ReactNode; start: number; curve?: CurveId; dur?: number; bands?: number; travel?: number; stagger?: number; firstFrom?: 'left' | 'right'; style?: CSS}> = ({
  text,
  start,
  curve = 'C2',
  dur,
  bands = 3,
  travel = 240,
  stagger = 1,
  firstFrom = 'left',
  style,
  pos,
}) => {
  const frame = useCurrentFrame();
  const sign0 = firstFrom === 'left' ? -1 : 1;
  return (
    <div style={{position: 'relative', ...pos}}>
      <div style={{...style, visibility: 'hidden', whiteSpace: 'pre'}}>{text}</div>
      {Array.from({length: bands}, (_, b) => {
        const st = start + b * stagger;
        const p = ease(frame, st, dur, curve);
        const sign = b % 2 === 0 ? sign0 : -sign0;
        const top = (100 * b) / bands;
        const bottom = 100 - (100 * (b + 1)) / bands;
        const v = travel * speedOf(frame, st, dur, curve);
        return (
          <div key={b} style={{position: 'absolute', inset: 0, clipPath: `inset(${top}% -50% ${bottom}% -50%)`, visibility: frame < st ? 'hidden' : 'visible'}}>
            <DirBlur sigma={motionSigma(v)} angle={0} style={{position: 'absolute', inset: 0}}>
              <div style={{...style, whiteSpace: 'pre', transform: `translateX(${sign * travel * (1 - p)}px)`}}>{text}</div>
            </DirBlur>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A10 · Baseline mask rise
// ---------------------------------------------------------------------------
/** Each line rises out of a slot under its baseline (clip at the baseline, plus
 *  the descender when the line has one). Travel defaults to max(1.1 cap, cap +
 *  below + 0.05em) so the line starts fully hidden; C1, lines staggered 3f.
 *  `progressShift` starts the curve that many frames in (S01: 3 → f0 already 60% up).
 *  Layout is exactly the plain text's: the clip moves nothing.
 *  <MaskRise lines={['minute one.']} start={30} style={{fontFamily: FONT.display, fontSize: 150, lineHeight: 1}} /> */
export const MaskRise: React.FC<
  Pos & {lines: React.ReactNode[]; start: number; curve?: CurveId; dur?: number; stagger?: number; travel?: number; progressShift?: number; below?: number; style?: CSS; lineStyle?: (i: number) => CSS}
> = ({lines, start, curve = 'C1', dur, stagger = 3, travel, progressShift = 0, below, style, lineStyle, pos}) => {
  const frame = useCurrentFrame();
  const fs = typeof style?.fontSize === 'number' ? style.fontSize : 100;
  const fk = fontKeyOf(style?.fontFamily as string | undefined);
  const m = FONT_METRICS[fk];
  const lh = lhOf(style);
  return (
    <div style={{...pos, ...style}}>
      {lines.map((l, i) => {
        const b = below ?? (hasDescender(l) ? m.desc : 0.01);
        const T = travel ?? Math.max(1.1 * m.cap, m.cap + b + 0.05) * fs;
        const bottomInset = lh - baselineEm(fk, lh) - b;
        const p = ease(frame + progressShift, start + i * stagger, dur, curve);
        return (
          <div key={i} style={{clipPath: `inset(-0.6em -0.5em ${bottomInset}em -0.5em)`, ...lineStyle?.(i)}}>
            <div style={{transform: `translateY(${(1 - p) * T}px)`, whiteSpace: 'pre'}}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A11 · Stretch and snap
// ---------------------------------------------------------------------------
export const STRETCH_PEAK = {y: 1.18, x: 0.92};
export const SQUASH_LAND = {y: 0.9, x: 1.06};
export const SQUASH_FRAMES = 4;

/** Children travel from (dx, dy) to rest on `curve` (C2), stretching along the
 *  travel at peak speed (1.18 / 0.92), squashing on the land frame (0.9 / 1.06)
 *  and back to 1 by land + 4 (C4). Directional blur by speed on entry frames.
 *  <StretchSnap start={30} dy={-114}><div style={...}>minute one.</div></StretchSnap> */
export const StretchSnap: React.FC<Pos & {start: number; dx?: number; dy?: number; curve?: CurveId; dur?: number; blur?: boolean; children: React.ReactNode}> = ({
  start,
  dx = 0,
  dy = -114,
  curve = 'C2',
  dur,
  blur = true,
  children,
  pos,
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, start, dur, curve);
  const v = speedOf(frame, start, dur, curve);
  const vmax = peakSpeed(dur, curve);
  const land = start + Math.max(1, landOf(curve, dur) - 2); // C2: f+3 (99.6%)
  const k = v / vmax;
  let sy = lerp(1, STRETCH_PEAK.y, k);
  let sx = lerp(1, STRETCH_PEAK.x, k);
  if (frame >= land && frame <= land + SQUASH_FRAMES) {
    const q = ease(frame, land, SQUASH_FRAMES, 'C4');
    sy = lerp(SQUASH_LAND.y, 1, q);
    sx = lerp(SQUASH_LAND.x, 1, q);
  }
  const vertical = Math.abs(dy) >= Math.abs(dx);
  const [scx, scy] = vertical ? [sx, sy] : [sy, sx];
  const pxSpeed = v * Math.hypot(dx, dy);
  const ang = (Math.atan2(-dy, -dx) * 180) / Math.PI;
  return (
    <div style={{...pos, visibility: frame < start ? 'hidden' : 'visible'}}>
      <DirBlur sigma={blur && frame < land ? motionSigma(pxSpeed) : 0} angle={ang} style={{position: 'relative'}}>
        <div style={{transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${scx}, ${scy})`, transformOrigin: dy < 0 ? '50% 100%' : '50% 0%'}}>{children}</div>
      </DirBlur>
    </div>
  );
};

// ---------------------------------------------------------------------------
// A14 · Mono typewriter
// ---------------------------------------------------------------------------
/** Types `rate` chars per frame from `start`; optional block cursor blinking 12 on / 12 off.
 *  <Typewriter text="someone got there first." start={36} rate={2} style={{...}} /> */
export const Typewriter: React.FC<Pos & {text: string; start: number; rate?: number; cursor?: boolean; style?: CSS}> = ({text, start, rate = 1, cursor = false, style, pos}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor((frame - start + 1) * rate));
  const shown = frame >= start ? text.slice(0, n) : '';
  const blinkOn = Math.floor(frame / 12) % 2 === 0;
  return (
    <div style={{...pos, ...style, whiteSpace: 'pre'}}>
      {shown}
      {/* keep the full width reserved so centred lines never walk */}
      <span style={{visibility: 'hidden'}}>{text.slice(shown.length)}</span>
      {cursor && frame >= start ? <span style={{opacity: blinkOn ? 1 : 0, position: 'relative', left: `-${text.length - shown.length}ch`}}>█</span> : null}
    </div>
  );
};
/** Frame (relative to start) at which a typewriter line has finished. */
export const typeEnd = (text: string, rate = 1) => Math.ceil(text.length / rate) - 1;

// ---------------------------------------------------------------------------
// A15 · Counter roll
// ---------------------------------------------------------------------------
export const COUNTER_UNITS_SIGMA = 4;

/** A number climbs on `curve` (C4, 36f) in Monaspace; the units digit carries a
 *  vertical blur σ 4 while it changes faster than 1 per frame.
 *  <CounterRoll from={0} to={79} start={24} dur={12} suffix="%" style={{fontSize: 150}} /> */
export const CounterRoll: React.FC<
  Pos & {from: number; to: number; start: number; dur?: number; curve?: CurveId; prefix?: string; suffix?: string; format?: (n: number) => string; style?: CSS}
> = ({from, to, start, dur = 36, curve = 'C4', prefix = '', suffix = '', format = (n) => n.toLocaleString('en-US'), style, pos}) => {
  const frame = useCurrentFrame();
  const val = (f: number) => Math.round(lerp(from, to, ease(f, start, dur, curve)));
  const v = val(frame);
  const fast = Math.abs(v - val(frame - 1)) > 1;
  const s = format(v);
  const body = s.slice(0, -1);
  const last = s.slice(-1);
  return (
    <div style={{fontFamily: "'Monaspace Neon', Menlo, monospace", fontVariantNumeric: 'tabular-nums', whiteSpace: 'pre', ...pos, ...style}}>
      {prefix}
      {body}
      <AxisBlur inline sy={fast ? COUNTER_UNITS_SIGMA : 0}>
        {last}
      </AxisBlur>
      {suffix}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A16 · Particle dissolve
// ---------------------------------------------------------------------------
export type DissolveFont = {family: string; size: number; weight?: number | string; style?: 'normal' | 'italic'; letterSpacingEm?: number; variation?: string};

const sampleCache = new Map<string, {pts: Array<{x: number; y: number}>; width: number}>();

/** Sample a text line on a grid (CSS layout maths: half-leading baseline), in px
 *  relative to the line box's top-left, aligned like `align` within `boxWidth`. */
const sampleText = (text: string, f: DissolveFont, lineHeight: number, boxWidth: number, align: 'left' | 'center', grid: number) => {
  const key = JSON.stringify([text, f, lineHeight, boxWidth, align, grid]);
  const hit = sampleCache.get(key);
  if (hit) return hit;
  const lhPx = lineHeight * f.size;
  const c = document.createElement('canvas');
  c.width = Math.ceil(boxWidth + f.size);
  c.height = Math.ceil(lhPx + f.size);
  const ctx = c.getContext('2d')!;
  ctx.font = `${f.style ?? 'normal'} ${f.weight ?? 400} ${f.size}px ${f.family}`;
  // @ts-ignore letterSpacing is in Chrome's canvas
  ctx.letterSpacing = `${(f.letterSpacingEm ?? 0) * f.size}px`;
  const m = ctx.measureText(text);
  const asc = m.fontBoundingBoxAscent;
  const desc = m.fontBoundingBoxDescent;
  const baseline = (lhPx - (asc + desc)) / 2 + asc;
  const w = m.width;
  const x0 = align === 'center' ? (boxWidth - w) / 2 : 0;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x0, baseline);
  const img = ctx.getImageData(0, 0, c.width, c.height).data;
  const pts: Array<{x: number; y: number}> = [];
  for (let y = 0; y < c.height; y += grid)
    for (let x = 0; x < c.width; x += grid) {
      const a = img[(Math.floor(y + grid / 2) * c.width + Math.floor(x + grid / 2)) * 4 + 3];
      if (a > 128) pts.push({x: x + grid / 2, y: y + grid / 2});
    }
  const out = {pts, width: w};
  sampleCache.set(key, out);
  return out;
};

/** The word breaks into dots from its left edge: the front crosses the word in
 *  `dur` frames on `curve` (C5); each dot, once released, drifts `drift` px right
 *  on C5 with noise2D wander and fades over `fade` frames. The unreleased part is
 *  the real DOM text (clipped), so the word is pixel-exact until the front reaches it.
 *  `font.family` is a CSS family string ("'Zodiak'"); the line box is
 *  boxWidth × lineHeight·size, and the text is laid out inside it like CSS does.
 *  <ParticleDissolve text="YOU" start={74} dur={12} drift={300} color={OFF}
 *    font={{family: "'Zodiak'", size: 400, weight: 700, letterSpacingEm: -0.03}}
 *    lineHeight={1} boxWidth={1920} align="center" pos={{position:'absolute', left:0, top:380}} /> */
export const ParticleDissolve: React.FC<
  Pos & {
    text: string;
    start: number;
    dur?: number;
    curve?: CurveId;
    drift?: number;
    driftDur?: number;
    driftCurve?: CurveId;
    fade?: number;
    wander?: number;
    grid?: number;
    dotR?: number;
    color: string;
    font: DissolveFont;
    lineHeight?: number;
    boxWidth: number;
    align?: 'left' | 'center';
    seed?: string;
    textStyle?: CSS;
  }
> = ({text, start, dur = 18, curve = 'C5', drift = 120, driftDur = 12, driftCurve = 'C5', fade = 12, wander = 24, grid = 6, dotR = 2.4, color, font, lineHeight = 1, boxWidth, align = 'center', seed = 'pd', textStyle, pos}) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('particle dissolve: font + sampling'));
  const [data, setData] = useState<{pts: Array<{x: number; y: number}>; width: number} | null>(null);
  useEffect(() => {
    let alive = true;
    const spec = `${font.style ?? 'normal'} ${font.weight ?? 400} ${font.size}px ${font.family}`;
    document.fonts
      .load(spec, text)
      .then(() => {
        if (!alive) return;
        setData(sampleText(text, font, lineHeight, boxWidth, align, grid));
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const lhPx = lineHeight * font.size;
  const textW = data?.width ?? boxWidth;
  const x0 = align === 'center' ? (boxWidth - textW) / 2 : 0;
  const front = x0 + (textW + grid) * ease(frame, start, dur, curve); // px within the box
  const ref = useRef<HTMLCanvasElement>(null);
  const PAD = drift + wander * 2 + 40;
  const cw = Math.ceil(boxWidth + PAD * 2);
  const ch = Math.ceil(lhPx + PAD * 2);
  // release frame per dot: first frame the front has passed it
  const releaseOf = useMemo(() => {
    if (!data) return [] as number[];
    const fr: number[] = [];
    const fronts: number[] = [];
    for (let f = 0; f <= dur + 1; f++) fronts.push(x0 + (textW + grid) * ease(start + f, start, dur, curve));
    for (const p of data.pts) {
      let r = dur + 1;
      for (let f = 0; f <= dur + 1; f++)
        if (fronts[f] >= p.x) {
          r = f;
          break;
        }
      fr.push(start + r);
    }
    return fr;
  }, [data, start, dur, curve, x0, textW, grid]);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c || !data) return;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    if (frame < start) return;
    ctx.fillStyle = color;
    data.pts.forEach((p, i) => {
      const rel = releaseOf[i];
      const age = frame - rel;
      if (age < 0 || age > fade) return;
      const q = ease(age, 0, driftDur, driftCurve);
      const nx = noise2D(seed + 'x', i * 0.37, age * 0.08) * wander;
      const ny = noise2D(seed + 'y', i * 0.37, age * 0.08) * wander;
      const x = p.x + drift * q + nx * q + PAD;
      const y = p.y + ny * q + PAD;
      ctx.globalAlpha = Math.max(0, 1 - age / fade);
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }, [frame, data, releaseOf, color, start, fade, drift, driftDur, driftCurve, wander, seed, dotR, PAD]);
  const clipLeft = frame < start ? 0 : Math.max(0, front);
  return (
    <div style={{position: 'relative', width: boxWidth, height: lhPx, ...pos}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          width: boxWidth,
          textAlign: align,
          whiteSpace: 'pre',
          fontFamily: font.family,
          fontSize: font.size,
          fontWeight: font.weight,
          fontStyle: font.style,
          letterSpacing: font.letterSpacingEm ? `${font.letterSpacingEm}em` : undefined,
          fontVariationSettings: font.variation,
          lineHeight,
          color,
          clipPath: clipLeft > 0 ? `inset(-20% -20% -20% ${clipLeft}px)` : undefined,
          ...textStyle,
        }}
      >
        {text}
      </div>
      <canvas ref={ref} width={cw} height={ch} style={{position: 'absolute', left: -PAD, top: -PAD, width: cw, height: ch, pointerEvents: 'none'}} />
    </div>
  );
};

// ---------------------------------------------------------------------------
// A18 · Tracking collapse
// ---------------------------------------------------------------------------
/** Two words far apart close the gap from `gapFrom` to `gapTo` px on C4 (20f), centred.
 *  S15: <TrackingCollapse left="AN" right="ALTERNATIVE" gapFrom={417} gapTo={37} start={4} dur={36} /> */
export const TrackingCollapse: React.FC<Pos & {left: React.ReactNode; right: React.ReactNode; gapFrom: number; gapTo: number; start: number; dur?: number; curve?: CurveId; width?: number; style?: CSS}> = ({
  left,
  right,
  gapFrom,
  gapTo,
  start,
  dur = 20,
  curve = 'C4',
  width = 1920,
  style,
  pos,
}) => {
  const frame = useCurrentFrame();
  const g = lerp(gapFrom, gapTo, ease(frame, start, dur, curve));
  return (
    <div style={{width, display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'pre', gap: g, ...pos, ...style}}>
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// A19 · Nervous baseline
// ---------------------------------------------------------------------------
/** Each letter jitters on its baseline by C10 (5.7/3.1/1.3 Hz, all under the 6 Hz
 *  cap), amplitude `amp` px, letter phase i·1.7 rad. Only on words already read.
 *  <NervousBaseline text="YOU" start={40} end={74} amp={2} style={{...}} /> */
export const NervousBaseline: React.FC<Pos & {text: string; start: number; end?: number; amp?: number; phaseStep?: number; style?: CSS}> = ({text, start, end = Infinity, amp = 2, phaseStep = 1.7, style, pos}) => {
  const frame = useCurrentFrame();
  const on = frame >= start && frame < end;
  // C10 peaks at 0.5, so scale by 2 to make `amp` the peak displacement
  return (
    <div style={{...pos, ...style, whiteSpace: 'pre'}}>
      {chars(text).map((c, i) => (
        <span key={i} style={{display: 'inline-block', transform: on ? `translateY(${2 * amp * C10((frame - start) / FPS, i * phaseStep)}px)` : undefined}}>
          {c === ' ' ? NBSP : c}
        </span>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// A20 · Redaction bar
// ---------------------------------------------------------------------------
/** A solid bar wipes from the left on C2 (lands f5) and stays.
 *  S01: <Redaction start={30} left={146} top={…} width={…} height={…} color={OFF} /> */
export const Redaction: React.FC<{start: number; left: number; top: number; width: number; height: number; color: string; curve?: CurveId; dur?: number; from?: 'left' | 'right'}> = ({
  start,
  left,
  top,
  width,
  height,
  color,
  curve = 'C2',
  dur,
  from = 'left',
}) => {
  const frame = useCurrentFrame();
  const p = ease(frame, start, dur, curve);
  if (frame < start) return null;
  return <div style={{position: 'absolute', left, top, width, height, background: color, transformOrigin: from === 'left' ? '0 50%' : '100% 50%', transform: `scaleX(${p})`}} />;
};

// ---------------------------------------------------------------------------
// Chyrons (MOTION-PLAN 1.6)
// ---------------------------------------------------------------------------
/** Chyron colour by ground: MUTED #5B6474 on OFF, #9AA3B2 on INK, INK on IND/BLUE
 *  (#9AA3B2 on IND is ~1.8:1; INK on IND ~4.1:1). */
export const chyronColor = (ground: string): string => {
  const g = ground.toUpperCase();
  if (g === '#EEF0F4') return '#5B6474';
  if (g === '#6961FF' || g === '#352EFF') return '#0E1116';
  return '#9AA3B2';
};
/** Chyron type: Monaspace Neon 500, 24px (S05: 36px). Enter it with
 *  <Typewriter rate={2} /> (A14, no cursor); keep it on for the shot's last 24 frames. */
export const chyronStyle = (ground: string, size = 24): CSS => ({fontFamily: "'Monaspace Neon', Menlo, monospace", fontWeight: 500, fontSize: size, color: chyronColor(ground), whiteSpace: 'pre'});
