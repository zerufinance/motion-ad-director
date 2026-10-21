// Generated PNG elements (E01-E16) and code shapes, with the F-section motion:
// F1 arc entrance, F2 hover (golden-angle phase), F3 path motion with the rotation
// following the tangent, F4 riso (code shapes only; PNGs carry their own grain),
// print kicks on hits. NO default blur: an element is sharp unless it moves faster
// than 12 px/frame on screen, and then the blur runs along its travel.
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {getLength, getPointAtLength, getTangentAtLength} from '@remotion/paths';
import {bob, C8, CurveId, ease, FPS, goldenPhase, lerp} from './curves';
import {DirBlur, sigmaFor, useCam} from './camera';
import {useShotStart} from './shot';
import {BLUE, IND, INK, OFF} from '../lib';

// ---------------------------------------------------------------------------
// Element sizes (natural PNG px) and anchor points
// ---------------------------------------------------------------------------
export const EL_SIZE: Record<string, {w: number; h: number}> = {
  E01: {w: 1091, h: 1079}, // sniper scope
  E02: {w: 871, h: 1099}, // stopwatch
  'E02-nohand': {w: 871, h: 1099}, // stopwatch, baked hand painted out (v2/_tools/e02_nohand.py)
  E03: {w: 878, h: 1391}, // grabbing hand
  E04: {w: 1200, h: 848}, // banknotes
  E05: {w: 742, h: 1300}, // rocket
  E06: {w: 745, h: 1264}, // balloon
  E07: {w: 466, h: 1032}, // deflated balloon
  E08: {w: 555, h: 1388}, // cardboard cutout person
  E09: {w: 1271, h: 872}, // megaphone
  E10: {w: 900, h: 1281}, // phone in hand
  E11: {w: 1054, h: 1043}, // money bag
  E12: {w: 608, h: 1428}, // fishing hook
  E13: {w: 1294, h: 733}, // vacuum nozzle
  E14: {w: 1027, h: 1027}, // coin
  E15: {w: 1424, h: 663}, // anvil
  E16: {w: 376, h: 1334}, // small lone figure
};

/** Aspect-correct height for element `id` at width w. */
export const elHeight = (id: string, w: number): number => (w * EL_SIZE[id].h) / EL_SIZE[id].w;

/** Stopwatch hub and dial radius in E02 / E02-nohand PNG px (measured on the PNG:
 *  hub cap centre, outer end of the 12 o'clock tick). At w 620 the dial radius is 226. */
export const E02_HUB = {x: 432.5, y: 670};
export const E02_DIAL_R = 318;

/** Screen (or world) point of a PNG pixel (px, py) for an element placed with
 *  centre (x, y), width w, rotation rot (deg), optional mirror. */
export const pngPoint = (id: string, place: {x: number; y: number; w: number; rot?: number; flip?: boolean}, px: number, py: number) => {
  const {w: nw, h: nh} = EL_SIZE[id];
  const k = place.w / nw;
  let dx = (px - nw / 2) * k;
  const dy = (py - nh / 2) * k;
  if (place.flip) dx = -dx;
  const r = ((place.rot ?? 0) * Math.PI) / 180;
  return {x: place.x + dx * Math.cos(r) - dy * Math.sin(r), y: place.y + dx * Math.sin(r) + dy * Math.cos(r)};
};

// ---------------------------------------------------------------------------
// Motion spec (shared by Element, RisoBlob, RisoShape, Mover)
// ---------------------------------------------------------------------------
/** F1 entrance: X on xCurve (default C4, `dur` frames), Y on yCurve (default C1).
 *  The object leans into its travel (rotation follows the path tangent) and
 *  arrives upright. Give `from` (absolute start centre) or `dx/dy` (offset). */
export type Enter = {
  start: number;
  dur?: number; // default 24 (600px in 24f, F1)
  from?: {x: number; y: number};
  dx?: number;
  dy?: number;
  xCurve?: CurveId;
  yCurve?: CurveId;
  rotFrom?: number; // starting rotation, eases to the rest rot on xCurve
  scaleFrom?: number; // starting scale, eases to 1 on xCurve (log)
  lean?: boolean; // default true
};

/** F2 hover. y = amp·sin(2π·0.25·t + φ), rot = rotAmp·sin(2π·0.125·t + φ), φ = i·2.4.
 *  t from the GLOBAL frame so a hover carried across a cut keeps its phase. */
export type Hover = {i: number; amp?: number; rotAmp?: number; hz?: number; phase?: number; from?: number; local?: boolean};

/** F3 path: an SVG `d` in the same space as x/y (absolute coords); progress on
 *  `curve` over `dur`. `orient` turns the element to the tangent (+ rotOffset). */
export type PathMove = {d: string; start: number; dur: number; curve?: CurveId; orient?: boolean; rotOffset?: number};

export type Pose = {x: number; y: number; rot: number; scale: number; op: number};
/** Extra per-frame motion a shot adds on top (any curve). All optional. */
export type Offset = (frame: number) => Partial<{dx: number; dy: number; drot: number; scale: number; op: number}>;

export type MotionProps = {
  x: number;
  y: number;
  rot?: number;
  scale?: number;
  op?: number;
  enter?: Enter;
  hover?: Hover;
  path?: PathMove;
  offset?: Offset;
  /** auto motion blur from screen speed (default true) */
  blur?: boolean;
};

export const F1_DUR = 24;
export const F2_AMP = 12;
export const F2_ROT = 1.5;
export const F2_HZ = 0.25;
export const LEAN_DEG_PER_PX = 0.12; // deg of lean per px/frame of horizontal speed
export const LEAN_MAX_DEG = 12;

const posePath = (p: PathMove, frame: number) => {
  const len = getLength(p.d);
  const t = ease(frame, p.start, p.dur, p.curve ?? 'C4');
  const L = Math.max(0, Math.min(len, len * t));
  const pt = getPointAtLength(p.d, L);
  const tan = getTangentAtLength(p.d, Math.min(len - 0.01, Math.max(0.01, L)));
  return {x: pt.x, y: pt.y, tangent: (Math.atan2(tan.y, tan.x) * 180) / Math.PI, nx: -tan.y, ny: tan.x};
};

/** Pose of a moving thing at `frame` (local) given the shot's global start. Pure. */
export const poseAt = (m: MotionProps, frame: number, shotStart = 0): Pose => {
  let x = m.x;
  let y = m.y;
  let rot = m.rot ?? 0;
  let scale = m.scale ?? 1;
  let op = m.op ?? 1;
  let nx = 0;
  let ny = 1; // bob direction (perpendicular to a path's tangent; default vertical)

  if (m.path) {
    const p = posePath(m.path, frame);
    x = p.x;
    y = p.y;
    nx = p.nx;
    ny = p.ny;
    if (m.path.orient) rot = p.tangent + (m.path.rotOffset ?? 0);
  }

  if (m.enter) {
    const e = m.enter;
    const fromX = e.from?.x ?? x + (e.dx ?? 0);
    const fromY = e.from?.y ?? y + (e.dy ?? 0);
    const dur = e.dur ?? F1_DUR;
    const px = ease(frame, e.start, dur, e.xCurve ?? 'C4');
    const py = ease(frame, e.start, dur, e.yCurve ?? 'C1');
    const ex = lerp(fromX, x, px);
    const ey = lerp(fromY, y, py);
    if (e.rotFrom !== undefined) rot = lerp(e.rotFrom, rot, px);
    if (e.scaleFrom !== undefined) scale *= Math.exp(lerp(Math.log(e.scaleFrom), 0, px));
    if (e.lean !== false && frame > e.start) {
      const qx = ease(frame - 1, e.start, dur, e.xCurve ?? 'C4');
      const vx = (px - qx) * (x - fromX);
      rot += Math.max(-LEAN_MAX_DEG, Math.min(LEAN_MAX_DEG, vx * LEAN_DEG_PER_PX));
    }
    x = ex;
    y = ey;
  }

  if (m.hover && (m.hover.from === undefined || frame >= m.hover.from)) {
    const h = m.hover;
    const f = h.local ? frame : frame + shotStart;
    const t = f / FPS;
    const ph = h.phase ?? goldenPhase(h.i);
    const hz = h.hz ?? F2_HZ;
    const b = (h.amp ?? F2_AMP) * bob(t, ph, hz);
    x += b * nx;
    y += b * ny;
    rot += (h.rotAmp ?? F2_ROT) * bob(t, ph, hz / 2);
  }

  if (m.offset) {
    const o = m.offset(frame);
    x += o.dx ?? 0;
    y += o.dy ?? 0;
    rot += o.drot ?? 0;
    scale *= o.scale ?? 1;
    op *= o.op ?? 1;
  }
  return {x, y, rot, scale, op};
};

/** Hook form: pose now and one frame ago, plus the blur it earns on screen. */
export const useMotion = (m: MotionProps) => {
  const frame = useCurrentFrame();
  const start = useShotStart();
  const cam = useCam();
  const now = poseAt(m, frame, start);
  const prev = poseAt(m, frame - 1, start);
  const b = sigmaFor(prev, now, cam.s);
  return {pose: now, prev, sigma: m.blur === false ? 0 : b.sigma / cam.s, angle: b.angle, speed: b.v};
};

// ---------------------------------------------------------------------------
// Print kick (MOTION-PLAN 1.4)
// ---------------------------------------------------------------------------
export const KICK_REST = 3;
export const KICK_PEAK = 6;
export const KICK_FRAMES = 8;

/** Extra kick amount 0..1 at `frame` for hits at `kicks`: jumps to 1 on the hit
 *  frame, rings on C8's 3 Hz with its e^(−5t) decay, and is exactly 0 by +8f. */
export const kickAmount = (frame: number, kicks?: number[]): number => {
  if (!kicks) return 0;
  let a = 0;
  for (const k of kicks) {
    const f = frame - k;
    if (f < 0 || f >= KICK_FRAMES) continue;
    const t = f / FPS;
    a = Math.max(a, Math.exp(-5 * t) * (1 - f / KICK_FRAMES) * C8(t));
  }
  return a;
};
/** Second-ink offset in px for a code shape: 3 at rest, 6 on a hit, back to 3 by +8f. */
export const kickOffset = (frame: number, kicks?: number[]): number => KICK_REST + (KICK_PEAK - KICK_REST) * kickAmount(frame, kicks);

/** flat BLUE at 0.6 (PNG second ink for kicks) */
const KICK_MATRIX = '0 0 0 0 0.208  0 0 0 0 0.180  0 0 0 0 1  0 0 0 0.6 0';

// ---------------------------------------------------------------------------
// Mover: any children in a w×h box, centred at the pose, with motion blur
// ---------------------------------------------------------------------------
export const Mover: React.FC<MotionProps & {w: number; h: number; flip?: boolean; z?: number; children: React.ReactNode; style?: React.CSSProperties}> = (p) => {
  const {pose, sigma, angle} = useMotion(p);
  return (
    <div
      style={{
        position: 'absolute',
        left: pose.x - p.w / 2,
        top: pose.y - p.h / 2,
        width: p.w,
        height: p.h,
        opacity: pose.op,
        zIndex: p.z,
        ...p.style,
      }}
    >
      <DirBlur sigma={sigma} angle={angle} style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${pose.rot}deg) scale(${pose.scale}) scaleX(${p.flip ? -1 : 1})`}}>{p.children}</div>
      </DirBlur>
    </div>
  );
};

// ---------------------------------------------------------------------------
// <Element>: a PNG
// ---------------------------------------------------------------------------
/** A generated PNG element placed by its centre. Sharp at rest.
 *  <Element id="E02" x={1700} y={900} w={240} rot={-9} hover={{i: 1}} /> */
export const Element: React.FC<MotionProps & {id: string; w: number; flip?: boolean; kicks?: number[]; z?: number; style?: React.CSSProperties}> = (p) => {
  const frame = useCurrentFrame();
  const h = elHeight(p.id, p.w);
  const src = staticFile(`el/${p.id}.png`);
  const kick = kickAmount(frame, p.kicks);
  const kid = `kick${p.id.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Mover {...p} w={p.w} h={h}>
      {kick > 0.01 ? (
        <>
          <svg width="0" height="0" style={{position: 'absolute'}}>
            <defs>
              <filter id={kid} colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values={KICK_MATRIX} />
              </filter>
            </defs>
          </svg>
          <Img
            src={src}
            style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: `url(#${kid})`, opacity: kick, transform: `translate(${KICK_PEAK * kick}px, ${-KICK_PEAK * kick}px)`}}
          />
        </>
      ) : null}
      <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    </Mover>
  );
};

// ---------------------------------------------------------------------------
// Riso code shapes (F4): grain inside the shape + second ink at (+3, −3)
// ---------------------------------------------------------------------------
/** Every blob outline blobPath() has made, by its `d`, so RisoShape knows a
 *  blob when a shot draws one by hand and puts it under the ambient rule. */
const BLOB_R = new Map<string, number>();
/** The style-frame blob outline, radius r, centred on 0,0 (2r wide, 1.5r tall). */
export const blobPath = (r: number): string => {
  const d = `M${-r},0 C${-r},${-r * 0.9} ${r * 0.8},${-r * 1.1} ${r},${-r * 0.1} C${r * 1.1},${r * 0.9} ${-r * 0.7},${r * 1.1} ${-r},0 z`;
  BLOB_R.set(d, r);
  return d;
};
export const pillPath = (w: number, h: number): string => {
  const r = Math.min(w, h) / 2;
  const x = -w / 2;
  const y = -h / 2;
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x + r},${y} z`;
};
export const roundRectPath = (w: number, h: number, r: number): string => {
  const x = -w / 2;
  const y = -h / 2;
  return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} z`;
};
export const circlePath = (r: number): string => `M${-r},0 A${r},${r} 0 1 0 ${r},0 A${r},${r} 0 1 0 ${-r},0 z`;

/** Ink pairs (MOTION-PLAN 1.4): IND + BLUE on OFF and INK grounds; BLUE + INK on IND. */
export const INK_PAIRS = {onOff: [IND, BLUE], onInk: [IND, BLUE], onInd: [BLUE, INK]} as const;

/** A riso-printed code shape: `d` centred on 0,0 inside a w×h box. Grain from the
 *  shot's "riso" filter (ShotFrame), second ink offset (+3, −3), kicks to 6px.
 *  `secondOnly`: draw just the second-ink edge (S04 pill: OFF fill, BLUE edge). */
// ---------------------------------------------------------------------------
// The ambient rule (polish r2, v3 eye path: "elements in corners are framing,
// not information"). Every blob, whether a shot draws it with <RisoBlob> or with
// <RisoShape d={blobPath(r)}>, goes through ambientProps(), so no shot can make
// framing loud by passing its own numbers:
// - size: r ≤ 60 (the outline is 2r wide, so ≤ 120 px), w/h scaled with it
// - opacity: ≤ 0.25 on OFF, BLUE, IND or an unknown ground; ≤ 0.35 on INK, and
//   never so high that the blob is more than 15 L* brighter than its ground
//   (IND on INK caps at 0.31; on OFF a blob is darker, so 0.25 holds)
// - drift: hover amp ≤ 6 px at ≤ 0.25 Hz (peak 0.4 px/frame); the shot's fly-in
//   from off frame becomes a fade-up with a short drift along the same direction,
//   ≤ 1 px/frame on average (half-cosine, peak ≤ 1.6 px/frame), ≥ 24 frames
// - no scale-in
// The count (2-3 per frame) is a shot decision; see each shot's Framing.
// A shot's own `offset` (e.g. S10's vacuum suck, S16's sink) is kept as is.
// ---------------------------------------------------------------------------
export const AMBIENT_R_MAX = 60;
export const AMBIENT_OP = 0.25;
export const AMBIENT_OP_INK = 0.35;
export const AMBIENT_LSTAR_MAX = 15;
export const AMBIENT_AMP_MAX = 6;
export const AMBIENT_HZ_MAX = 0.25;
export const AMBIENT_ROT_MAX = 1;
export const AMBIENT_ENTER_MIN = 24;
export const AMBIENT_DRIFT = 1; // px/frame average over the fade-up

const hexRgb = (h: string): [number, number, number] => {
  const m = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16)) as [number, number, number];
};
const lstar = (rgb: number[]): number => {
  const lin = rgb.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  const y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
};
/** The highest opacity at which `color` over `ground` stays within 15 L* above it. */
const lumCap = (color: string, ground: string): number => {
  const c = hexRgb(color);
  const g = hexRgb(ground);
  const lg = lstar(g);
  let a = 1;
  while (a > 0 && lstar(c.map((v, i) => a * v + (1 - a) * g[i])) - lg > AMBIENT_LSTAR_MAX) a -= 0.01;
  return Math.max(0, a);
};
export const ambientOpCap = (color: string, ground?: string): number => {
  const g = ground?.toUpperCase();
  const base = g === INK ? AMBIENT_OP_INK : AMBIENT_OP;
  return g && /^#[0-9A-F]{6}$/.test(g) && /^#[0-9A-Fa-f]{6}$/.test(color) ? Math.min(base, lumCap(color, g)) : base;
};

type AmbientIn = MotionProps & {color?: string; ground?: string};
/** The shot's motion props for a framing blob, made quiet (see the rule above). */
export const ambientProps = <T extends AmbientIn>(p: T): T => {
  const cap = ambientOpCap(p.color ?? IND, p.ground);
  const op = Math.min(p.op ?? 1, cap);
  const hover = p.hover
    ? {...p.hover, amp: Math.min(p.hover.amp ?? F2_AMP, AMBIENT_AMP_MAX), hz: Math.min(p.hover.hz ?? F2_HZ, AMBIENT_HZ_MAX), rotAmp: Math.min(p.hover.rotAmp ?? F2_ROT, AMBIENT_ROT_MAX)}
    : undefined;
  let offset = p.offset;
  if (p.enter) {
    const e = p.enter;
    const dur = Math.max(e.dur ?? F1_DUR, AMBIENT_ENTER_MIN);
    const fx = (e.from?.x ?? p.x + (e.dx ?? 0)) - p.x;
    const fy = (e.from?.y ?? p.y + (e.dy ?? 0)) - p.y;
    const dist = Math.hypot(fx, fy);
    const k = dist > 0 ? Math.min(1, (AMBIENT_DRIFT * dur) / dist) : 0;
    const own = p.offset;
    offset = (f: number) => {
      const t = Math.max(0, Math.min(1, (f - e.start) / dur));
      const q = 0.5 - 0.5 * Math.cos(Math.PI * t); // half-cosine: C9's shape, no overshoot
      const o = own ? own(f) : {};
      return {...o, dx: (o.dx ?? 0) + fx * k * (1 - q), dy: (o.dy ?? 0) + fy * k * (1 - q), op: (o.op ?? 1) * q};
    };
  }
  return {...p, op, hover, offset, enter: undefined};
};

export const RisoShape: React.FC<
  MotionProps & {d: string; w: number; h: number; color?: string; second?: string; kicks?: number[]; grain?: boolean; z?: number; shapeRot?: number; style?: React.CSSProperties; ground?: string; ambient?: boolean}
> = (props) => {
  // a hand-drawn blob (d from blobPath) is framing: same rule as <RisoBlob>
  const br = props.ambient === false ? undefined : BLOB_R.get(props.d);
  let p = props;
  if (br !== undefined || props.ambient) {
    const f = br !== undefined && br > AMBIENT_R_MAX ? AMBIENT_R_MAX / br : 1;
    p = ambientProps({...props, d: f < 1 && br !== undefined ? blobPath(br * f) : props.d, w: props.w * f, h: props.h * f});
  }
  return <RisoShapeRaw {...p} />;
};

const RisoShapeRaw: React.FC<
  MotionProps & {d: string; w: number; h: number; color?: string; second?: string; kicks?: number[]; grain?: boolean; z?: number; shapeRot?: number; style?: React.CSSProperties}
> = (p) => {
  const frame = useCurrentFrame();
  const off = kickOffset(frame, p.kicks);
  const pad = 12;
  return (
    <Mover {...p} w={p.w + pad * 2} h={p.h + pad * 2}>
      <svg width={p.w + pad * 2} height={p.h + pad * 2} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g transform={`translate(${p.w / 2 + pad} ${p.h / 2 + pad}) rotate(${p.shapeRot ?? 0})`}>
          <path d={p.d} fill={p.second ?? BLUE} transform={`translate(${off} ${-off})`} />
          <path d={p.d} fill={p.color ?? IND} filter={p.grain === false ? undefined : 'url(#riso)'} />
        </g>
      </svg>
    </Mover>
  );
};

/** Soft odd shape (F6) with riso: ambient framing, always under the ambient rule
 *  (r capped at 60, opacity, drift; pass `ground` so INK grounds get 0.35).
 *  <RisoBlob x={210} y={170} r={150} ground={INK} hover={{i: 0}} /> */
export const RisoBlob: React.FC<MotionProps & {r: number; color?: string; second?: string; kicks?: number[]; shapeRot?: number; z?: number; ground?: string}> = (p) => {
  const r = Math.min(p.r, AMBIENT_R_MAX);
  return <RisoShape {...p} d={blobPath(r)} w={r * 2.4} h={r * 2.4} shapeRot={p.shapeRot ?? p.rot ?? 0} rot={0} />;
};

// ---------------------------------------------------------------------------
// The you-dot (MOTION-PLAN 1.5): never blurs; smears into a capsule when fast
// ---------------------------------------------------------------------------
export const DOT_SMEAR_K = 0.5; // capsule length d + 0.5·v
export const DOT_SMEAR_MAX = 4; // max length 4d
export const DOT_SQUASH_A = 0.3;
export const DOT_SQUASH_FRAMES = 17;

/** Reading colour for a ground: INK on OFF, OFF on INK/IND/BLUE. */
export const readingInk = (ground: string): string => (ground.toUpperCase() === OFF ? INK : OFF);

/** The you-dot. Pass `prev` (its position one frame ago, same space as x/y) for
 *  the smear; `landAt` (local frame) for the C8 squash on landing (vertical land:
 *  scaleX = C8, scaleY = 1/C8, A 0.3, 17f; axis 'x' swaps them).
 *  <YouDot x={1394} y={676} d={66} color={INK} prev={{x: 1394, y: 676}} /> */
export const YouDot: React.FC<{x: number; y: number; d: number; color: string; prev?: {x: number; y: number}; landAt?: number; axis?: 'x' | 'y'; scale?: number; op?: number}> = ({
  x,
  y,
  d,
  color,
  prev,
  landAt,
  axis = 'y',
  scale = 1,
  op = 1,
}) => {
  const frame = useCurrentFrame();
  const cam = useCam();
  const dd = d * scale;
  const vx = prev ? (x - prev.x) * cam.s : 0;
  const vy = prev ? (y - prev.y) * cam.s : 0;
  const v = Math.hypot(vx, vy);
  if (v > 12 && dd > 0) {
    // smear frame: a solid capsule from behind up to the current position, sharp edges
    const L = Math.min(DOT_SMEAR_MAX * dd, dd + (DOT_SMEAR_K * v) / cam.s);
    const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
    return (
      <div
        style={{
          position: 'absolute',
          left: x - (L - dd / 2),
          top: y - dd / 2,
          width: L,
          height: dd,
          borderRadius: dd / 2,
          background: color,
          opacity: op,
          transformOrigin: `${L - dd / 2}px ${dd / 2}px`,
          transform: `rotate(${ang}deg)`,
        }}
      />
    );
  }
  let sx = 1;
  let sy = 1;
  if (landAt !== undefined && frame >= landAt && frame < landAt + DOT_SQUASH_FRAMES) {
    const c = C8((frame - landAt) / FPS, DOT_SQUASH_A);
    if (axis === 'y') {
      sx = c;
      sy = 1 / c;
    } else {
      sx = 1 / c;
      sy = c;
    }
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: x - dd / 2,
        top: y - dd / 2,
        width: dd,
        height: dd,
        borderRadius: '50%',
        background: color,
        opacity: op,
        transform: sx !== 1 || sy !== 1 ? `scale(${sx}, ${sy})` : undefined,
      }}
    />
  );
};
