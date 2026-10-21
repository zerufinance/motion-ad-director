// v3 eye path. Each shot declares where the eye is, beat by beat, as a focal
// track in screen px. The track is the plan: builders place the next element at
// focusAt(f), check it stays in the central third, and hand the last point to
// the next shot so its first point sits where the eye already is.
import React from 'react';
import {CENTER, CurveId, ease, H, W} from './curves';

export type Focal = {x: number; y: number};
/** A focal key: at local frame `at` the eye is at (x, y). The move from the
 *  previous key runs over `dur` frames ending at `at`, on `curve` (default C4). */
export type FocalKey = {at: number; x: number; y: number; dur?: number; curve?: CurveId; label?: string};

/** Minimum font size for anything meant to be read (v3 rule 4), and for a short credit line. */
export const MIN_READ_FONT = 64;
export const MIN_CREDIT_FONT = 40;

/** Central third of the frame: x 640..1280, y 360..720. */
export const CENTRAL = {x0: W / 3, x1: (2 * W) / 3, y0: H / 3, y1: (2 * H) / 3};
export const inCentralThird = (p: Focal): boolean =>
  p.x >= CENTRAL.x0 && p.x <= CENTRAL.x1 && p.y >= CENTRAL.y0 && p.y <= CENTRAL.y1;

/** The focal point at frame f. Holds the first key before it and the last key
 *  after it. Between keys the point travels on the key's curve, so the eye is
 *  carried, never jumped. Default move: 12 frames (one beat) on C4. */
export const focusAt = (f: number, keys: FocalKey[]): Focal => {
  if (keys.length === 0) return CENTER;
  let p: Focal = {x: keys[0].x, y: keys[0].y};
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const dur = k.dur ?? 12;
    const t = ease(f, k.at - dur, dur, k.curve ?? 'C4');
    if (t <= 0) break;
    p = {x: p.x + (k.x - p.x) * t, y: p.y + (k.y - p.y) * t};
  }
  return p;
};

/** Screen speed of the focal point at f, px/frame. Keep it ≤ 83 (FAST_MAX) so the
 *  eye can follow; anything faster is a cut, so the next point must be the same spot. */
export const focusSpeed = (f: number, keys: FocalKey[]): number => {
  const a = focusAt(f - 1, keys);
  const b = focusAt(f, keys);
  return Math.hypot(b.x - a.x, b.y - a.y);
};

/** Distance between two focal points, px. Use at a cut: last point of shot A vs
 *  first point of shot B. Under 120 px reads as continuous. */
export const focusGap = (a: Focal, b: Focal): number => Math.hypot(b.x - a.x, b.y - a.y);
export const CUT_GAP_MAX = 120;

/** Problems in a focal track, as strings (empty = clean). Checks: keys in order,
 *  every key in the central third (unless `allowOutside` lists its label), and
 *  peak speed under `maxSpeed`. Call it in a test or log it while building. */
export const checkFocus = (keys: FocalKey[], opts: {maxSpeed?: number; allowOutside?: string[]} = {}): string[] => {
  const out: string[] = [];
  const max = opts.maxSpeed ?? 83;
  keys.forEach((k, i) => {
    if (i > 0 && k.at < keys[i - 1].at) out.push(`key ${i} at ${k.at} is before key ${i - 1}`);
    if (!inCentralThird(k) && !(k.label && opts.allowOutside?.includes(k.label)))
      out.push(`key ${k.label ?? i} (${k.x}, ${k.y}) is outside the central third`);
  });
  const end = keys.length ? keys[keys.length - 1].at : 0;
  for (let f = 1; f <= end; f++) {
    const v = focusSpeed(f, keys);
    if (v > max) {
      out.push(`focus moves ${v.toFixed(1)} px/frame at f${f} (max ${max})`);
      break;
    }
  }
  return out;
};

/** Review overlay: a ring at the focal point and the central-third box. Off by
 *  default; turn it on with `show` while building or for a review still. Never
 *  ship it on. `<FocusGuide keys={FOCUS} show={SHOW_FOCUS} />` as the last child of ShotFrame. */
export const FocusGuide: React.FC<{keys: FocalKey[]; frame: number; show?: boolean}> = ({keys, frame, show}) => {
  if (!show) return null;
  const p = focusAt(frame, keys);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      <rect x={CENTRAL.x0} y={CENTRAL.y0} width={CENTRAL.x1 - CENTRAL.x0} height={CENTRAL.y1 - CENTRAL.y0} fill="none" stroke="#ff2bd6" strokeWidth={2} strokeDasharray="10 10" />
      <circle cx={p.x} cy={p.y} r={40} fill="none" stroke="#ff2bd6" strokeWidth={4} />
      <circle cx={p.x} cy={p.y} r={5} fill="#ff2bd6" />
    </svg>
  );
};
