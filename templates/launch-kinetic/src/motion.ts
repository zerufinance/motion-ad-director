// Every moving thing in Film A "Race", as pure functions of film time t (s).
// MOTION-PLAN.md is the source; each function names its curve id and the numbers in the plan.
// The curve core (C1 C2 C3 springs, C4 C4c C5 C6 beziers, C8 ring, C9 hover, C11 chirp) lives in
// curves.ts, unchanged from the Base v2 and Discover films.

import {C1, C2, C3, P, c4, c4c, c5, c6, clamp, ez, hover, lerp, logLerp, mixP, sp, type P2} from './curves';
import {LAYOUT, VIEW} from './ui';
export * from './curves';

export const DUR = 36;
export const FRAMES = 60 * DUR; // 2160
export const W = 1920;
export const H = 1080;

// ---------------------------------------------------------------- music grid
// Track: "Tech House" (JonasBlakewood, Pixabay), 160 bpm, the series' track. One straight piece:
// film t = source t - 3.211. Bars on film 0 + 1.5k. The drop (source 12.211) lands on film 9.0;
// the track's own break (source 35.45) on film 32.25; its final chord (source 36.211) on film 33.0.
export const Q = 0.375;
export const BAR = 1.5;

// ---------------------------------------------------------------- events (s)
export const EV = {
  // A1 hook: zETH MINER / LEADERBOARD
  l1: -0.07, // zETH MINER letters pop (frame 0 already moves)
  l2: 0.375, // LEADERBOARD slams in from the right, stretching wdth
  flip1: 0.75, // INK -> IND
  winUp: 0.55, // the browser window rises behind the title
  screenOn: 0.62,
  titleOut: 1.4, // the title leaves up (C5)
  // A2 the board: IS LIVE.
  live: 1.55, // IS LIVE. rises from behind the window's top edge
  // A3 Top clans
  toClans: 6.0,
  toClansEnd: 6.9,
  chirp: 8.3,
  // A4 the drop: SUPPLY COUNTDOWN
  drop: 9.0,
  count: 9.375, // COUNTDOWN letters fall in
  handoff: 10.3, // the big number flies into the supply card
  handoffEnd: 10.9,
  // A5 supply card: HAS STARTED.
  started: 11.25,
  drained: 13.5, // the run-down ends (the jar drains in the card); live ticking from here
  // A6 recent activity: EVERY TRADE BURNS IT.
  toAct: 15.0,
  every: 15.0,
  burns: 15.75,
  wordsOut: 17.1,
  pin: 17.25, // the supply number drops into the top band
  // A7 your day: THE MORE WE TRADE, / THE LESS THERE IS.
  toDay: 19.5,
  more: 19.875, // after the number is back in the card
  less: 22.5,
  // A8 pull back: THE COMMUNITY / DECIDES THE SUPPLY.
  pull: 24.0, // ground -> BLUE
  cards: 24.75,
  decides: 26.25,
  // A9 IT LOCKS SOON. / THEN...
  push: 28.5,
  black: 31.5, // ground drops to black, the lock clicks shut
  then: 32.25, // the track's break
  // A10 end card
  lift: 32.62, // the last dot of THEN... leaves for the logo
  logo: 33.0, // final chord
  word: 33.05,
  tag: 33.35,
  url: 33.75,
} as const;

// ---------------------------------------------------------------- browser window (world)
// World px at camera scale 1. The browser window is 1440 x (44 + 900) css at scale 1, centred on
// (960, 540): its page viewport spans world x 240..1680, y 112..1012; its top edge is world y 68.
export const BWIN = {w: 1440, h: 900, chrome: 44, r: 14} as const;
export const BWIN_X0 = 960 - BWIN.w / 2; // 240
export const BWIN_Y0 = 540 - (BWIN.chrome + BWIN.h) / 2; // 68
/** viewport css (x, y) -> world */
export const viewToWorld = (x: number, y: number): P2 => P(BWIN_X0 + x, BWIN_Y0 + BWIN.chrome + y);
/** page css (x, y) at scroll -> world */
export const pageToWorld = (x: number, y: number, scroll: number): P2 => viewToWorld(x, y - scroll);

// ---------------------------------------------------------------- page scroll
// Scroll targets put a section's top a little under the top bar.
const top = VIEW.top;
export const SCROLL = {
  board: LAYOUT.boardRow1Y - top - 150, // A2/A3: the board's column heads under the top bar, rows 1-8 below
  supply: LAYOUT.supplyCard.y - top - 28, // A5/A7: supply card + Your day
  act: LAYOUT.activity.y - VIEW.top - 40, // the activity card at the top of the view // A6: Recent activity at the bottom of the view
  pull: LAYOUT.supplyCard.y - top - 28,
  pullEnd: LAYOUT.supplyCard.y - top + 330, // A8: drifts down from the supply card toward the board
  lock: LAYOUT.supplyCard.y - top - 250, // A9: the number sits low in the view, clear of the top bar
} as const;
/** Page scroll. Each move is a C4 glide; the window is away during A4 (no scroll needed). */
export const scrollAt = (t: number) => {
  let s: number = SCROLL.board;
  s = lerp(s, SCROLL.supply, t >= EV.drop ? 1 : 0);
  s = lerp(s, SCROLL.act, ez(t, EV.toAct, 0.6, c4));
  s = lerp(s, SCROLL.supply, ez(t, EV.toDay - 0.05, 0.6, c4));
  s = lerp(s, SCROLL.supply - 300, ez(t, EV.pull, 4.4, c4)); // A8: up to the hero, the number stays in view
  s = lerp(s, SCROLL.lock, ez(t, EV.push, 0.9, c4));
  return s;
};

// ---------------------------------------------------------------- supply: the number
export const START = 1_000_000_000;
export const S0 = 223_841_507; // where the run-down lands (the live supply)
export const RATE = 417; // zETH a second: the page's "Burning about 1.5M an hour"
/** Knocks: each landed trade burns a chunk; the digits roll it down in 0.28 s (C4). */
export const KNOCKS: {at: number; amt: number}[] = [
  // A5: the first trades after the run-down
  {at: 13.875, amt: 46_300}, {at: 14.625, amt: 58_900},
  // A6: one activity row lands per beat
  ...[15.375, 15.75, 16.125, 16.5, 16.875, 17.25, 17.625, 18.0, 18.375, 18.75, 19.125].map((at, i) => ({at: at + 0.06, amt: [41_200, 18_600, 63_900, 27_400, 52_100, 33_800, 71_300, 24_900, 48_700, 36_200, 58_400][i]})),
  // A7: a trade lands, Zaps tick up, supply ticks down on the same frame
  ...[20.25, 21.0, 21.75, 22.5, 23.25].map((at, i) => ({at, amt: [64_300, 38_900, 81_500, 45_200, 69_800][i]})),
  // A8: the whole page live
  ...[24.75, 25.5, 26.25, 27.0, 27.75].map((at, i) => ({at, amt: [52_000, 91_400, 47_300, 66_600, 83_100][i]})),
  // A9: the last digits roll
  ...[28.875, 29.625, 30.375, 31.125].map((at, i) => ({at, amt: [7_420, 5_180, 9_630, 6_270][i]})),
];
export const KNOCK_DUR = 0.28;
/** The supply at t: runs down from 1 billion (9.0 -> 12.3, C4, the page's first-paint run-down),
 *  then falls at RATE plus each knock, and freezes when the lock clicks shut (31.5). */
export const supplyAt = (tt: number) => {
  const t = Math.min(tt, EV.black);
  if (t < EV.drop) return START;
  if (t < EV.drained) return START - (START - S0) * ez(t, EV.drop, EV.drained - EV.drop, c4);
  let v = S0 - RATE * (t - EV.drained);
  for (const k of KNOCKS) v -= k.amt * ez(t, k.at, KNOCK_DUR, c4);
  return v;
};
/** 0..1 jolt for the knock most recently landed (C2 down, settles): drives the number's dip. */
export const knockJolt = (t: number) => {
  let j = 0;
  for (const k of KNOCKS) {
    const u = t - k.at;
    if (u >= 0 && u < 0.6) j = Math.max(j, Math.exp(-u / 0.12) * Math.sin(Math.min(1, u / 0.05) * Math.PI * 0.5));
  }
  return t > EV.black ? 0 : j;
};

// ---------------------------------------------------------------- the Traders board (A2, A8)
/** A climb: the row at slot `from` rises to slot `to`; the rows between shift down one. */
export const BOARD_MOVES: {at: number; from: number; to: number}[] = [
  {at: 2.25, from: 5, to: 2},
  {at: 3.0, from: 7, to: 4},
  {at: 3.75, from: 2, to: 0},
  {at: 4.5, from: 6, to: 3},
  {at: 5.25, from: 4, to: 1},
  {at: 24.75, from: 8, to: 4},
  {at: 26.25, from: 5, to: 1},
  {at: 27.75, from: 14, to: 9},
];
export const CLAN_MOVES: {at: number; from: number; to: number}[] = [
  {at: 6.75, from: 3, to: 1},
  {at: 7.5, from: 5, to: 2},
  {at: 8.25, from: 1, to: 0},
  {at: 25.5, from: 4, to: 2},
  {at: 27.0, from: 6, to: 3},
];
export const MOVE_DUR = 0.42;
/** Slots of n rows at t. The climber rises on C1 (confident land); the rows it passes slide down on
 *  C4. Returns slot[i] for row i (row i starts at slot i) and glow[i] (the climber, C4 in, out). */
export const rowSlots = (t: number, n: number, moves: {at: number; from: number; to: number}[]) => {
  let order = Array.from({length: n}, (_, i) => i); // order[slot] = row
  const slot = Array.from({length: n}, (_, i) => i);
  const glow = new Array(n).fill(0);
  for (const m of moves) {
    if (t < m.at - 0.001) break;
    const row = order[m.from];
    const next = [...order];
    next.splice(m.from, 1);
    next.splice(m.to, 0, row);
    const eUp = sp(t, m.at, C1);
    const eDn = ez(t, m.at + 0.04, MOVE_DUR, c4);
    next.forEach((r, s) => {
      const s0 = order.indexOf(r);
      slot[r] = r === row ? lerp(s0, s, eUp) : lerp(s0, s, eDn);
    });
    glow[row] = Math.max(glow[row], ez(t, m.at - 0.12, 0.15, c4) * (1 - ez(t, m.at + 0.75, 0.4, c4)));
    order = next;
  }
  return {slot, glow, order};
};
/** Zaps per board row: the climber's count ticks up (C4, 0.45 s, ending as it lands) to sit between
 *  its new neighbours; every row creeps up a little (live). */
export const boardZaps = (t: number, base: number[]) => {
  const z = [...base];
  let order = base.map((_, i) => i);
  for (const m of BOARD_MOVES) {
    const row = order[m.from];
    const above = m.to > 0 ? z[order[m.to - 1]] : z[order[0]] * 1.12;
    const below = z[order[m.to]];
    const target = Math.round(below + (above - below) * 0.38) + 7;
    const gain = Math.max(0, target - base[row]);
    z[row] = base[row] + gain * ez(t, m.at - 0.3, 0.45, c4);
    const next = [...order];
    next.splice(m.from, 1);
    next.splice(m.to, 0, row);
    order = next;
  }
  return z.map((v) => Math.round(v + (t > 1.5 ? 0.9 * (t - 1.5) : 0)));
};

// ---------------------------------------------------------------- recent activity (A6)
/** One row lands per beat from 15.375 (C2 slam, overshoot from the spring); the first 4 are already there. */
export const ACT_LAND = [15.375, 15.75, 16.125, 16.5, 16.875, 17.25, 17.625, 18.0, 18.375, 18.75, 19.125];
export const actEnter = (t: number, nNew: number, nOld: number) => {
  const e: number[] = [];
  // rows[0] is the newest: it lands last
  for (let i = 0; i < nNew; i++) {
    const at = ACT_LAND[nNew - 1 - i];
    e.push(sp(t, at, C2));
  }
  for (let i = 0; i < nOld; i++) e.push(1);
  return e;
};

// ---------------------------------------------------------------- your day (A7)
export const DAY_TRADES = [20.25, 21.0, 21.75, 22.5, 23.25];
export const dayState = (t: number) => {
  let zaps = 1241;
  let today = 0.6;
  let bar = 0.35;
  let tx = 3;
  let vol = 4200;
  const gains = [4, 7, 3, 9, 6];
  const vols = [1250, 2400, 800, 3100, 1900];
  DAY_TRADES.forEach((at, i) => {
    const e = ez(t, at, 0.3, c4);
    zaps += gains[i] * e;
    today += gains[i] * 0.1 * e;
    bar += 0.13 * sp(t, at, C3);
    tx += t >= at ? 1 : 0;
    vol += vols[i] * e;
  });
  return {zaps: Math.round(zaps), today: Math.round(today * 10) / 10, bar, tx, vol: Math.round(vol / 10) * 10};
};

// ---------------------------------------------------------------- camera
// cam: world point W shown at screen point S, scale s. screen = (w - W) * s + S
export type Cam = {s: number; W: P2; S: P2};
export const camScreen = (c: Cam, w: P2): P2 => P((w.x - c.W.x) * c.s + c.S.x, (w.y - c.W.y) * c.s + c.S.y);
const drift = (t: number) => Math.exp(0.011 * t);
/** A framing: the window's top edge at world x `wx` lands on screen (sx, topY) at effective scale s at time `at`. */
const fr = (s: number, wx: number, sx: number, topY: number, at: number): Cam => ({s: s / drift(at), W: P(wx, BWIN_Y0), S: P(sx, topY)});
/** a framing centred on a world point */
const frC = (s: number, w: P2, scr: P2, at: number): Cam => ({s: s / drift(at), W: w, S: scr});

const supNum = () => {
  const r = LAYOUT.supplyNum;
  return {x: r.x + r.w * 0.5, y: r.y + r.h * 0.5};
};
// A1-A2: whole window under the type band (top edge at y 352, s 0.76: 1094 x 717 px, all in frame)
const FA2 = fr(0.76, 960, 960, 352, 1.5);
// A2: the camera leans in on the board while it climbs (the window's top edge stays under IS LIVE.)
const FA2b = fr(1.3, 793, 960, 352, 3.3);
// A3: glide right toward Top clans, a gentle push, top edge stays under IS LIVE.
const FA3 = fr(1.3, 1363, 960, 352, EV.toClansEnd);
// A5: the supply card under HAS STARTED. (whole window again, centred)
const FA5 = fr(0.8, 960, 960, 330, EV.handoffEnd);
const FA5b = fr(1.3, 840, 960, 330, 14.8); // push in on the number and the jar as it drains
// A6: Recent activity, the right column, window under the top band
const FA6 = fr(1.1, 1363, 960, 470, EV.toAct + 0.6);
// A7: supply + your day, pushed in so both numbers read
const FA7 = fr(1.02, 960, 960, 330, EV.toDay + 0.7);
const FA7b = fr(1.2, 1078, 960, 330, 24.0);
// A8: pull back, the whole window small under two type lines
const FA8 = fr(0.66, 960, 960, 360, EV.pull + 1.0);
const FA8b = fr(0.8, 900, 960, 360, EV.push);
// A9: push into the last digits of the supply number
const pushTarget = (s: number) => {
  const n = supNum();
  return frC(s, pageToWorld(n.x, n.y, SCROLL.lock), P(960, 660), 31.5);
};
type Seg = {at: number; dur: number; to: Cam; fn: (x: number) => number};
const CAM_SEGS: Seg[] = [
  {at: 1.9, dur: 1.4, to: FA2b, fn: c4c},
  {at: EV.toClans, dur: EV.toClansEnd - EV.toClans, to: FA3, fn: c4c},
  {at: EV.drop, dur: 0.001, to: FA5, fn: c4c}, // hard cut on the drop: the window is away during A4
  {at: 11.4, dur: 3.4, to: FA5b, fn: c4c},
  {at: EV.toAct, dur: 0.7, to: FA6, fn: c4c},
  {at: EV.toDay - 0.05, dur: 0.75, to: FA7, fn: c4c},
  {at: 20.3, dur: 3.6, to: FA7b, fn: c4c},
  {at: EV.pull, dur: 1.0, to: FA8, fn: c4c},
  {at: EV.decides - 0.1, dur: 2.3, to: FA8b, fn: c4c},
  {at: EV.push, dur: 3.0, to: pushTarget(4.6), fn: c4c},
];
const camMix = (a: Cam, b: Cam, e: number): Cam => ({s: logLerp(a.s, b.s, e), W: mixP(a.W, b.W, e), S: mixP(a.S, b.S, e)});
export const camera = (t: number): Cam => {
  let c = FA2;
  for (const s of CAM_SEGS) {
    if (t <= s.at) break;
    c = camMix(c, s.to, s.fn(clamp((t - s.at) / s.dur)));
  }
  return {...c, s: c.s * drift(t)};
};

/** Browser window pose (world): rises behind the title (C4 y + C1 unfold), hovers (C9); drops away on
 *  the drop (hard cut), rises back for the hand-off (C4 + C1); dims to black on the lock. */
export const winPose = (t: number) => {
  const rise1 = ez(t, EV.winUp, 0.95, c4);
  const tilt1 = sp(t, EV.winUp, C1);
  const away = t >= EV.drop && t < EV.handoff - 0.25;
  const rise2 = ez(t, EV.handoff - 0.25, 0.75, c4);
  const tilt2 = sp(t, EV.handoff - 0.25, C1);
  const second = t >= EV.drop;
  const rise = second ? rise2 : rise1;
  const tilt = second ? tilt2 : tilt1;
  return {
    on: !away && t < EV.black + 0.15,
    dy: lerp(1150, 0, rise) + hover(t, 3, 0.15, 0.6),
    rotX: lerp(16, 0, tilt),
    rotZ: lerp(second ? 3 : -4, 0, tilt) + hover(t, 0.12, 0.08, 1.9),
  };
};
export const screenOn = (t: number) => ez(t, EV.screenOn, 0.28, c4);
/** The lock: the whole picture drops to black in 0.14 s (C5) on 31.5. */
export const blackout = (t: number) => ez(t, EV.black - 0.1, 0.1, c5);

// ---------------------------------------------------------------- ground colour (A13 flips)
export const INK = '#0E1116';
export const IND = '#6961FF';
export const BLUE = '#352EFF';
export const groundAt = (t: number) => (t < EV.flip1 ? INK : t < EV.drop ? IND : t < EV.pull ? INK : t < EV.black ? BLUE : INK);

// ---------------------------------------------------------------- the background (ground.tsx, style section 7)
// The ticker-wall tape under everything. It reads the beat grid, the hits, the flips, where the eye
// is, and where the type is (it stays out from under every line).
export const BEATS = Array.from({length: Math.round(DUR / Q) + 1}, (_, i) => i * Q);
/** the slams and cuts the tape lights up on */
export const HITS = [EV.l2, EV.drop, EV.count, EV.started, EV.burns, EV.pull, EV.decides, EV.black, EV.logo];
/** the ground flips (the cuts in groundAt) */
export const FLIPS = [EV.flip1, EV.drop, EV.pull, EV.black];
/** Screen boxes of the type on screen, one per section, read off the Race film's frames.
 *  A new film writes its own from its own line positions. */
export const TYPE_BOXES: {from: number; to: number; box: {x: number; y: number; w: number; h: number}}[] = [
  {from: 0, to: EV.titleOut + 0.3, box: {x: 120, y: 230, w: 1680, h: 460}}, // zETH MINER / LEADERBOARD
  {from: EV.live, to: EV.drop, box: {x: 20, y: 150, w: 1400, h: 210}}, // IS LIVE. (slides left in A3)
  {from: EV.drop, to: EV.handoffEnd, box: {x: 300, y: 60, w: 1320, h: 900}}, // SUPPLY / number / COUNTDOWN
  {from: EV.started, to: EV.toAct, box: {x: 400, y: 110, w: 1120, h: 230}}, // HAS STARTED.
  {from: EV.every, to: EV.wordsOut + 0.2, box: {x: 420, y: 80, w: 1080, h: 400}}, // EVERY TRADE / BURNS IT.
  {from: EV.pin, to: EV.toDay + 0.42, box: {x: 420, y: 90, w: 1080, h: 220}}, // the pinned supply number
  {from: EV.more, to: EV.pull, box: {x: 280, y: 160, w: 1360, h: 210}}, // MORE ETH ACTIVITY, / LOWER SUPPLY.
  {from: EV.pull, to: EV.push, box: {x: 200, y: 110, w: 1520, h: 230}}, // THE COMMUNITY / DECIDES THE SUPPLY.
  {from: EV.push, to: EV.black, box: {x: 300, y: 120, w: 1320, h: 220}}, // IT LOCKS SOON.
  {from: EV.black, to: EV.logo, box: {x: 560, y: 260, w: 800, h: 560}}, // padlock, THEN...
  {from: EV.logo, to: DUR, box: {x: 620, y: 310, w: 700, h: 200}}, // the end card: logo
  {from: EV.tag, to: DUR, box: {x: 440, y: 580, w: 1040, h: 130}}, // tagline
  {from: EV.url, to: DUR, box: {x: 680, y: 740, w: 560, h: 110}}, // URL
];
export const typeBoxes = (t: number) => TYPE_BOXES.filter((b) => t >= b.from && t < b.to).map((b) => b.box);
/** The eye: the centre of the line on screen, else the window. */
export const focusAt = (t: number): P2 => {
  const b = typeBoxes(t)[0];
  return b ? P(b.x + b.w / 2, b.y + b.h / 2) : P(960, 620);
};

// ---------------------------------------------------------------- end: the last dot -> the logo
export const LK = 9;
export {C2, C3, c5, c6};
