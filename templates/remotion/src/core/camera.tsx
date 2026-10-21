// 2.5D camera rig and the only blurs the film is allowed (MOTION-PLAN 1.3):
//   1. shutter blur on the world layer, only on frames a shot lists (ShutterBlur)
//   2. directional motion blur on an element moving > 12 px/frame (DirBlur, sigmaFor)
//   3. rack focus / depth of field only while the focus distance changes (Focus, rackSigma)
// Everything else is sharp. There is no default blur anywhere in core.
import React, {createContext, useContext, useId} from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {BLUR_CAP, CENTER, CurveId, ease, lerp, logZoom, motionSigma, SHARP_MAX, shake6} from './curves';

// ---------------------------------------------------------------------------
// Camera state and maths
// ---------------------------------------------------------------------------
/** screen = R(rot)·(world − c)·s + (960, 540) + shake. rot in degrees about frame centre. */
export type Cam = {s: number; cx: number; cy: number; rot?: number; shx?: number; shy?: number};
export const IDENTITY: Cam = {s: 1, cx: CENTER.x, cy: CENTER.y, rot: 0, shx: 0, shy: 0};

type Pt = {x: number; y: number};

/** The camera centre that puts world point P on screen point `screenP` at scale s.
 *  c = P − (screenP − (960,540)) / s   (MOTION-PLAN 1.1). Ignores rot. */
export const aboutPoint = (P: Pt, screenP: Pt, s: number): Pt => ({
  x: P.x - (screenP.x - CENTER.x) / s,
  y: P.y - (screenP.y - CENTER.y) / s,
});

/** Where world point P lands on screen under `cam` (rot and shake included). */
export const screenOf = (P: Pt, cam: Cam): Pt => {
  const dx = (P.x - cam.cx) * cam.s;
  const dy = (P.y - cam.cy) * cam.s;
  const r = ((cam.rot ?? 0) * Math.PI) / 180;
  return {
    x: CENTER.x + dx * Math.cos(r) - dy * Math.sin(r) + (cam.shx ?? 0),
    y: CENTER.y + dx * Math.sin(r) + dy * Math.cos(r) + (cam.shy ?? 0),
  };
};

/** Parallax plane: depth factor k (1 = world plane, < 1 farther, > 1 nearer).
 *  Scale goes as s^k (log space) and the pan as k × the world pan. */
export const camAtDepth = (cam: Cam, k: number): Cam => ({
  ...cam,
  s: Math.pow(cam.s, k),
  cx: CENTER.x + (cam.cx - CENTER.x) * k,
  cy: CENTER.y + (cam.cy - CENTER.y) * k,
});

/** CSS transform for a full-frame world plane (transform-origin 0 0). */
export const camTransform = (cam: Cam): string =>
  `translate(${CENTER.x + (cam.shx ?? 0)}px, ${CENTER.y + (cam.shy ?? 0)}px) rotate(${cam.rot ?? 0}deg) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`;

/** Camera key for camTrack. `about`: zoom about this world point, so it stays on the
 *  screen pixel it had at the segment's first frame (punches, snap zooms). Without
 *  `about`, c is interpolated with the same eased progress as log(s). */
export type CamKey = {at: number; s: number; cx?: number; cy?: number; about?: Pt; rot?: number; curve?: CurveId; dur?: number};

/** Chained camera keys. Scale is always log-interpolated (D: zooms read at constant
 *  speed). Each segment runs from key k−1 to key k on key k's curve (default C4)
 *  over key k's dur (default: gap to its `at`; springs ignore it). */
export const camTrack = (frame: number, keys: CamKey[]): Cam => {
  let cur: Cam = {s: keys[0].s, cx: keys[0].cx ?? CENTER.x, cy: keys[0].cy ?? CENTER.y, rot: keys[0].rot ?? 0};
  for (let k = 1; k < keys.length; k++) {
    const a = keys[k - 1];
    const b = keys[k];
    if (frame <= a.at) return cur;
    const id = b.curve ?? 'C4';
    const dur = b.dur ?? b.at - a.at;
    const at = (f: number): Cam => {
      const p = ease(f, a.at, dur, id);
      const s = logZoom(p, cur.s, b.s);
      const rot = lerp(cur.rot ?? 0, b.rot ?? cur.rot ?? 0, p);
      if (b.about) {
        const sp = screenOf(b.about, {...cur, shx: 0, shy: 0, rot: 0});
        const c = aboutPoint(b.about, sp, s);
        return {s, cx: c.x, cy: c.y, rot};
      }
      return {s, cx: lerp(cur.cx, b.cx ?? cur.cx, p), cy: lerp(cur.cy, b.cy ?? cur.cy, p), rot};
    };
    if (frame < b.at || k === keys.length - 1) return at(frame);
    cur = at(b.at);
  }
  return cur;
};

// ---------------------------------------------------------------------------
// Context: elements read the current camera to measure their screen speed
// ---------------------------------------------------------------------------
const CamContext = createContext<Cam>(IDENTITY);
/** Current camera (world plane) for the subtree. IDENTITY outside a <Camera>. */
export const useCam = (): Cam => useContext(CamContext);

// ---------------------------------------------------------------------------
// ShutterBlur: centred 180° shutter, world layer only, listed frames only
// ---------------------------------------------------------------------------
export const SHUTTER_ANGLE = 180;
export const SHUTTER_SAMPLES = 6;

/** Is `frame` inside one of the inclusive [from, to] ranges? */
export const inRanges = (frame: number, ranges?: Array<[number, number]>): boolean =>
  !!ranges && ranges.some(([a, b]) => frame >= a && frame <= b);

/** Film-camera blur: renders children `samples` times at sub-frame times spread
 *  over a shutter centred on the current frame (f ± shutter/2), averaged with
 *  plus-lighter. Same method as @remotion/motion-blur CameraMotionBlur, but
 *  centred (that one samples f+0.5..f+1, so a fast object is drawn half a frame
 *  ahead of its path). Children must read useCurrentFrame() themselves. Do not
 *  nest inside a <Sequence> inside your shot (Freeze resolves one level only). */
export const ShutterBlur: React.FC<{samples?: number; shutterAngle?: number; children: React.ReactNode}> = ({
  samples = SHUTTER_SAMPLES,
  shutterAngle = SHUTTER_ANGLE,
  children,
}) => {
  const frame = useCurrentFrame();
  const shutter = shutterAngle / 360;
  return (
    <AbsoluteFill style={{isolation: 'isolate'}}>
      {Array.from({length: samples}, (_, i) => {
        const f = Math.max(0, frame + shutter * ((i + 0.5) / samples - 0.5));
        return (
          <AbsoluteFill key={i} style={{mixBlendMode: 'plus-lighter', filter: `opacity(${1 / samples})`}}>
            <Freeze frame={f}>{children}</Freeze>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// <Camera>
// ---------------------------------------------------------------------------
type CameraProps = {
  /** Preferred: a function of the LOCAL frame, so shutter samples re-evaluate it. */
  cam?: Cam | ((frame: number) => Cam);
  /** Flat props (static per render). Ignored when `cam` is given. */
  zoom?: number;
  x?: number;
  y?: number;
  rot?: number;
  /** Zoom about this world point from the identity framing (CSS transform-origin
   *  semantics). Overrides x/y. */
  origin?: Pt;
  shake?: [number, number];
  /** Parallax depth of this plane (1 = world). */
  k?: number;
  /** Inclusive local frame ranges that get shutter blur, e.g. [[66,68],[83,88]]. */
  blurOn?: Array<[number, number]>;
  samples?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

const resolveCam = (p: CameraProps, frame: number): Cam => {
  if (p.cam) return typeof p.cam === 'function' ? p.cam(frame) : p.cam;
  const s = p.zoom ?? 1;
  let cx = p.x ?? CENTER.x;
  let cy = p.y ?? CENTER.y;
  if (p.origin) {
    const c = aboutPoint(p.origin, p.origin, s);
    cx = c.x;
    cy = c.y;
  }
  return {s, cx, cy, rot: p.rot ?? 0, shx: p.shake?.[0] ?? 0, shy: p.shake?.[1] ?? 0};
};

const Plane: React.FC<CameraProps> = (p) => {
  const frame = useCurrentFrame();
  const world = resolveCam(p, frame);
  const cam = p.k !== undefined && p.k !== 1 ? camAtDepth(world, p.k) : world;
  return (
    <CamContext.Provider value={cam}>
      <AbsoluteFill style={{overflow: 'visible', ...p.style}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: camTransform(cam)}}>
          {p.children}
        </div>
      </AbsoluteFill>
    </CamContext.Provider>
  );
};

/** A camera-moved world plane. Wrap world-layer content; put HUD type in <Hud>.
 *  <Camera cam={(f) => camTrack(f, KEYS)} blurOn={[[41, 43]]}>…</Camera> */
export const Camera: React.FC<CameraProps> = (p) => {
  const frame = useCurrentFrame();
  if (inRanges(frame, p.blurOn)) {
    return (
      <ShutterBlur samples={p.samples}>
        <Plane {...p} />
      </ShutterBlur>
    );
  }
  return <Plane {...p} />;
};

/** Screen-space layer. Takes `share` of the camera's shake (S12: 0.3), never its
 *  zoom, never its blur. */
export const Hud: React.FC<{cam?: Cam; share?: number; children: React.ReactNode}> = ({cam, share = 0, children}) => {
  const dx = (cam?.shx ?? 0) * share;
  const dy = (cam?.shy ?? 0) * share;
  return <AbsoluteFill style={{transform: dx || dy ? `translate(${dx}px, ${dy}px)` : undefined}}>{children}</AbsoluteFill>;
};

/** Shake pair from two 6 Hz carriers (S12 fire: shakeXY(f, 66, 8, 4.8, π/4, 3π/4, 79)). */
export const shakeXY = (frame: number, start: number, ampX: number, ampY: number, phaseX = Math.PI / 4, phaseY = Math.PI / 4, end = Infinity) => ({
  shx: shake6(frame, start, ampX, phaseX, end),
  shy: shake6(frame, start, ampY, phaseY, end),
});

// ---------------------------------------------------------------------------
// Motion blur from velocity (elements), directional
// ---------------------------------------------------------------------------
/** σ and direction for a move from p(f−1) to p(f), screen px. σ = 0 at ≤ 12 px/frame. */
export const sigmaFor = (prev: Pt, cur: Pt, camScale = 1) => {
  const vx = (cur.x - prev.x) * camScale;
  const vy = (cur.y - prev.y) * camScale;
  const v = Math.hypot(vx, vy);
  return {v, sigma: motionSigma(v), angle: (Math.atan2(vy, vx) * 180) / Math.PI};
};

const safeId = (s: string) => 'f' + s.replace(/[^a-zA-Z0-9]/g, '');

/** Directional Gaussian blur along `angle` (deg) with σ along travel and `cross`
 *  across it (default 0). Renders children untouched when σ < 0.3.
 *  The wrapper is a box: give it `style` with a size/position that contains the
 *  children (default: full frame). The pivot is the box centre. The box's own
 *  transform may translate but must not rotate (the blur axis would turn with it). */
export const DirBlur: React.FC<{sigma: number; angle?: number; cross?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  sigma,
  angle = 0,
  cross = 0,
  style,
  children,
}) => {
  const id = safeId(useId());
  const box: React.CSSProperties = style ?? {position: 'absolute', left: 0, top: 0, width: 1920, height: 1080};
  if (sigma < 0.3 && cross < 0.3) return <div style={box}>{children}</div>;
  const s = Math.min(BLUR_CAP, sigma);
  return (
    <div style={{...box, transform: `${box.transform ?? ''} rotate(${angle}deg)`, filter: `url(#${id})`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <defs>
          <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${s} ${cross}`} />
          </filter>
        </defs>
      </svg>
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${-angle}deg)`}}>{children}</div>
    </div>
  );
};

/** Axis-aligned blur on an inline or block element, no rotation and no layout change:
 *  σx along x, σy along y (A7 roll: sy; A15 units digit: sy 4). Untouched under 0.3. */
export const AxisBlur: React.FC<{sx?: number; sy?: number; inline?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({sx = 0, sy = 0, inline, style, children}) => {
  const id = safeId(useId());
  const Tag = inline ? 'span' : 'div';
  if (sx < 0.3 && sy < 0.3) return <Tag style={style}>{children}</Tag>;
  return (
    <Tag style={{...style, filter: `url(#${id})`, display: inline ? 'inline-block' : style?.display}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <defs>
          <filter id={id} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${Math.min(BLUR_CAP, sx)} ${Math.min(BLUR_CAP, sy)}`} />
          </filter>
        </defs>
      </svg>
      {children}
    </Tag>
  );
};

/** Velocity blur for an object you position yourself: pass its screen position at
 *  this frame and the previous one. */
export const MotionBlur: React.FC<{prev: Pt; cur: Pt; camScale?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  prev,
  cur,
  camScale = 1,
  style,
  children,
}) => {
  const {sigma, angle} = sigmaFor(prev, cur, camScale);
  // σ is a screen-space amount; the blur is drawn inside the camera's scale
  return (
    <DirBlur sigma={sigma / camScale} angle={angle} style={style}>
      {children}
    </DirBlur>
  );
};

// ---------------------------------------------------------------------------
// Focus: rack focus and depth of field, only while focus changes
// ---------------------------------------------------------------------------
export const RACK_SIGMA = 8; // D: rack focus σ 0 → 8 on the plane leaving focus
export const RACK_MIN_FRAMES = 8; // v1 rule: a rack takes at least 8 frames

/** σ of a rack focus: from → to over dur on the RACK curve (or the curve you name,
 *  e.g. S01's scope racks 8 → 0 on its own C4 move). */
export const rackSigma = (frame: number, start: number, dur: number, from = RACK_SIGMA, to = 0, curve: CurveId = 'RACK'): number =>
  lerp(from, to, ease(frame, start, Math.max(RACK_MIN_FRAMES, dur), curve));

/** Depth-of-field σ for a plane at depth k with focus at depth focusK:
 *  σ = min(cap, perUnit × |k − focusK|). Only use it while focusK (or k) animates;
 *  a still plane held soft is the defect the client called out. */
export const dofSigma = (k: number, focusK: number, perUnit = RACK_SIGMA, cap = RACK_SIGMA): number =>
  Math.min(cap, perUnit * Math.abs(k - focusK));

/** Isotropic focus blur. Renders children untouched when σ < 0.3. */
export const Focus: React.FC<{sigma: number; style?: React.CSSProperties; children: React.ReactNode}> = ({sigma, style, children}) => (
  <div style={{...style, filter: sigma >= 0.3 ? `blur(${sigma}px)` : undefined}}>{children}</div>
);

export {SHARP_MAX};
