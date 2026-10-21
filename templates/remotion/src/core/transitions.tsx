// The B-transitions MOTION-PLAN.md uses. Plan section 18.1: no transition needs
// an overlap, so each one lives inside the shot that owns it.
//   B1 hard cut / A13 colour flip  → ShotFrame bg table (shot.tsx groundAt)
//   B2 dot match                    → handoff.ts constants
//   B5 push through the 0 (S03)     → camTrack key with `about` + logZoom (camera.tsx)
//   B6 whip (S06 out, S07 in)       → whipOut / whipIn + Camera blurOn
//   B7 odd-shape wipe (S04 pill)    → ShapeWipe
//   B8 morph (S16 dot → bolt)       → morphPath, BOLT_D, boltPath
//   B10 riso ink band (S12 out)     → RisoBand
//   cut to black (S13 f104-107)     → ShotFrame bg table with '#000000'
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {interpolatePath} from '@remotion/paths';
import {CurveId, ease, H, logZoom, motionSigma, W} from './curves';
import {DirBlur, useCam} from './camera';
import {kickOffset, pillPath} from './elements';
import {BLUE, IND} from '../lib';

// ---------------------------------------------------------------------------
// B6 · Whip
// ---------------------------------------------------------------------------
export const WHIP_DIST = 1400;

/** Whip out: content offset on C5 (ends at full speed into the cut).
 *  S06: x offset = whipOut(f, 70, 10, -1400) → speeds 0,1,4,11,23,45,88,175,361,692. */
export const whipOut = (frame: number, start: number, dur = 10, dist = -WHIP_DIST): number => dist * ease(frame, start, dur, 'C5');

/** Whip in: content arrives from `dist` and lands on C1 (fast first frames, settles f8).
 *  S07: x offset = whipIn(f, 0, 1400) → 1400·(1 − C1). At f0 C1 is 0, so pass start −1
 *  if the first frame must already be moving (plan: f0 enters at ~186-337 px/frame). */
export const whipIn = (frame: number, start: number, dist = WHIP_DIST): number => dist * (1 - ease(frame, start, undefined, 'C1'));

// ---------------------------------------------------------------------------
// B7 · Odd-shape wipe (S04 pill)
// ---------------------------------------------------------------------------
/** A soft shape enters on an F1 arc (X on C4, Y on C1, `enterDur`), then grows
 *  about its centre on `growCurve` (C3) to `growTo` until it is the frame.
 *  Edge: second ink only (BLUE at +3, −3), no grain on the fill (it becomes the
 *  next ground). Directional blur by speed on its fast frames (it is a wipe).
 *  S04: <ShapeWipe from={{x:2120,y:1180}} to={{x:1620,y:930}} enterStart={78} enterDur={6}
 *         growStart={84} growTo={16.5} w={280} h={150} color={OFF} /> */
export const ShapeWipe: React.FC<{
  from: {x: number; y: number};
  to: {x: number; y: number};
  enterStart: number;
  enterDur: number;
  growStart: number;
  growTo: number;
  growCurve?: CurveId;
  w: number;
  h: number;
  d?: string;
  color: string;
  edge?: string;
  kicks?: number[];
}> = ({from, to, enterStart, enterDur, growStart, growTo, growCurve = 'C3', w, h, d, color, edge = BLUE, kicks}) => {
  const frame = useCurrentFrame();
  const cam = useCam();
  if (frame < enterStart) return null;
  const at = (f: number) => {
    const px = ease(f, enterStart, enterDur, 'C4');
    const py = ease(f, enterStart, enterDur, 'C1');
    const s = logZoom(Math.max(0, ease(f, growStart, undefined, growCurve)), 1, growTo);
    return {x: from.x + (to.x - from.x) * px, y: from.y + (to.y - from.y) * py, s: f < growStart ? 1 : Math.max(0.01, s)};
  };
  const a = at(frame);
  const b = at(frame - 1);
  const v = Math.hypot(a.x - b.x, a.y - b.y) * cam.s;
  // growth speed of the shape's edge, the other half of "σ by speed on its growth frames"
  const vg = (Math.abs(a.s - b.s) * Math.max(w, h)) / 2;
  const sg = Math.max(motionSigma(v), motionSigma(vg));
  const path = d ?? pillPath(w, h);
  const off = kickOffset(frame, kicks);
  return (
    <DirBlur sigma={sg} angle={vg > v ? 0 : (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI} cross={vg > v ? sg : 0}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g transform={`translate(${a.x} ${a.y}) scale(${a.s})`}>
          <path d={path} fill={edge} transform={`translate(${off} ${-off})`} />
          <path d={path} fill={color} />
        </g>
      </svg>
    </DirBlur>
  );
};

// ---------------------------------------------------------------------------
// B8 · Morph (dot → bolt)
// ---------------------------------------------------------------------------
/** The ZAPS bolt, v1 path (viewBox 32×48, from zaps-video/remotion/src/sets/SetJ.tsx). */
export const BOLT_D = 'M19 2 L6 27 h9 l-3 19 L27 20 h-9 z';
export const BOLT_VIEW = {w: 32, h: 48};

/** The bolt's corners in viewBox units (the same polygon as BOLT_D, absolute). */
export const BOLT_PTS: Array<[number, number]> = [[19, 2], [6, 27], [15, 27], [12, 46], [27, 20], [18, 20]];

/** Bolt path at height `height` (of the 48-unit viewBox), centred on the viewBox
 *  centre (cx, cy). The drawn glyph spans x 6-27 and y 2-46 inside the viewBox. */
export const boltPath = (cx: number, cy: number, height: number): string => {
  const k = height / BOLT_VIEW.h;
  const pts = BOLT_PTS.map(([x, y]) => `${(cx + (x - BOLT_VIEW.w / 2) * k).toFixed(2)},${(cy + (y - BOLT_VIEW.h / 2) * k).toFixed(2)}`);
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`;
};

/** A circle as a path (for morph sources). */
export const circleD = (cx: number, cy: number, r: number): string => `M${cx - r},${cy} A${r},${r} 0 1 0 ${cx + r},${cy} A${r},${r} 0 1 0 ${cx - r},${cy} z`;

/** interpolatePath between two silhouettes (never readable text). t on the curve you pick (B8: C4, 14f). */
export const morphPath = (t: number, fromD: string, toD: string): string => interpolatePath(Math.max(0, Math.min(1, t)), fromD, toD);

// ---------------------------------------------------------------------------
// B10 · Riso ink band (S12 → S09)
// ---------------------------------------------------------------------------
export const BAND = {
  dur: 10,
  slantDeg: 12,
  width: 280,
  edgeStart: -300, // leading edge x at the frame's bottom, f0 of the band
  travel: 2760, // leading edge = edgeStart + travel·C6(t)
  secondOffset: 3,
};

/** A slanted textured band crosses left → right on C6; everything left of its
 *  trailing edge is flat `behind` (no grain). The grain lives on the band only.
 *  Edges lean so the top is `1080·tan(12°)` ≈ 230px left of the bottom.
 *  S12: <RisoBand start={150} behind={IND} /> → S12 f159 is a flat IND field. */
export const RisoBand: React.FC<{start: number; dur?: number; behind?: string; color?: string; second?: string; width?: number; slantDeg?: number}> = ({
  start,
  dur = BAND.dur,
  behind = IND,
  color = IND,
  second = BLUE,
  width = BAND.width,
  slantDeg = BAND.slantDeg,
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const lead = (f: number) => BAND.edgeStart + BAND.travel * ease(f, start, dur, 'C6');
  const L = lead(frame);
  const v = Math.abs(L - lead(frame - 1));
  const slant = H * Math.tan((slantDeg * Math.PI) / 180);
  const T = L - width; // trailing edge at the bottom
  // polygons: x at bottom (y=H) and x − slant at top (y=0)
  // the flat ground runs on under the band's trailing half, so the blurred
  // trailing edge never shows the old ground through a seam
  const B = T + width / 2;
  const behindPts = `-4000,0 ${B - slant},0 ${B},${H} -4000,${H}`;
  const bandPts = `${T - slant},0 ${L - slant},0 ${L},${H} ${T},${H}`;
  const o = BAND.secondOffset;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <polygon points={behindPts} fill={behind} />
      </svg>
      <DirBlur sigma={motionSigma(v)} angle={0}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <polygon points={bandPts} fill={second} transform={`translate(${o} ${-o})`} />
          <polygon points={bandPts} fill={color} filter="url(#riso)" />
        </svg>
      </DirBlur>
    </>
  );
};
