import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  ACT_LAND, BLUE, BOARD_MOVES, BWIN, BWIN_X0, BWIN_Y0, C1, C2, C3, CLAN_MOVES, DAY_TRADES, EV, FPS, INK, IND, KNOCKS, LK, P, SHAPES, SCROLL,
  actEnter, blackout, boardZaps, c4, c5, c6, camScreen, camera, clamp, dayState, ez, fringe, groundAt, hover, knockJolt, lerp, logLerp, pageToWorld,
  ring, rowSlots, screenOn, scrollAt, shapePose, sp, springVel, supplyAt, viewToWorld, winPose, type P2,
} from './motion';
import {FONT, Fonts, GrainDefs, LOGO_BOLT, MUTED, OFF, RisoShape, Shutter, YEL, measure, useFonts} from './kit';
import {LAYOUT, RaceViewport, SAMPLE, SUPPLY_NUM_STYLE, ShareCard, UI_FONT_CSS, useUiAssets, type ActRow, type PageState} from './ui';

// ============================================================================ helpers
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
const tx = (x: number, y: number, extra = '') => `translate3d(${x}px, ${y}px, 0) ${extra}`;
const DISPLAY: React.CSSProperties = {fontFamily: FONT.sans, fontWeight: 900, lineHeight: 1, letterSpacing: '-0.01em', whiteSpace: 'pre', color: OFF};
const wv = (wdth: number, wght = 900) => `'wdth' ${wdth}, 'wght' ${wght}`;
const mask = (pad = 0.2): React.CSSProperties => ({display: 'inline-flex', overflow: 'hidden', padding: `${pad}em 0.04em ${pad * 0.6}em`, margin: `-${pad}em -0.04em -${pad * 0.6}em`});

/** A1 letter: rises out of a baseline mask on C3, stretches with its own speed (A11). */
const popLetter = (t: number, start: number) => {
  const p = sp(t, start, C3);
  const v = springVel(t - start, C3);
  const sy = 1 + clamp(v * 0.012, -0.06, 0.14);
  return {y: (1 - p) * 1.08, sy, sx: 1 / Math.sqrt(sy)};
};
const frOff = (t: number, land: number, px = 7) => {
  const d = fringe(t, land, px);
  return d > 0.15 ? `${d}px ${-d}px 0 ${BLUE}` : undefined;
};

// ============================================================================ shapes
const shapeInk = (t: number, i: number) => {
  const g = groundAt(t);
  if (i === 0) return {color: BLUE, second: INK};
  if (g === IND) return {color: BLUE, second: INK};
  if (g === BLUE) return {color: IND, second: INK};
  return i % 2 ? {color: BLUE, second: IND} : {color: IND, second: BLUE};
};
const Shapes: React.FC<{t: number}> = ({t}) => (
  <>
    {SHAPES.map((s, i) => {
      const q = shapePose(t, s);
      if (!q) return null;
      const ink = shapeInk(t, i);
      return (
        <div key={i} style={abs({left: 0, top: 0, transform: tx(q.p.x - s.size / 2, q.p.y - s.size / 2, `rotate(${q.rot}deg) scale(${q.scale})`)})}>
          <RisoShape kind={s.kind} size={s.size} color={ink.color} second={ink.second} />
        </div>
      );
    })}
  </>
);

// ============================================================================ page state (the real page, animated)
const NEW_ACT: ActRow[] = [
  // newest first: rows[0] lands last (19.125 s). Joins and trades, as the race feed.
  {kind: 'trade', usd: 3100, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'join', usd: 0, ago: 'Just now', status: 'counted'},
  {kind: 'lend', usd: 5000, app: 'Aave V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'trade', usd: 1850, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'trade', usd: 920, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'join', usd: 0, ago: 'Just now', status: 'counted'},
  {kind: 'trade', usd: 2400, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'hold', usd: 12000, ago: 'Just now', status: 'counts-soon'},
  {kind: 'trade', usd: 780, app: 'Uniswap V3', ago: '1m ago', status: 'counts-soon'},
  {kind: 'join', usd: 0, ago: '1m ago', status: 'counted'},
  {kind: 'trade', usd: 4300, app: 'Uniswap V3', ago: '2m ago', status: 'counts-soon'},
];
const CLAN_VOL = [...SAMPLE.clans.rows].map((r) => r.volume).sort((a, b) => b - a);
const CLAN_JOIN = [...SAMPLE.clans.rows].map((r) => r.joined).sort((a, b) => b - a);
const supplyNumOpacity = (t: number) => {
  // the type copy owns the number while it flies in (A4 -> A5) and while it is pinned (A6 -> A7)
  if (t >= EV.drop && t < EV.handoffEnd) return 0;
  if (t >= EV.toAct && t < EV.toDay + 0.42) return 0;
  return 1;
};
const pageState = (t: number): PageState => {
  const nb = SAMPLE.board.rows.length;
  const b = rowSlots(t, nb, BOARD_MOVES);
  const c = rowSlots(t, SAMPLE.clans.rows.length, CLAN_MOVES);
  const d = dayState(t);
  const landed = ACT_LAND.filter((a) => t >= a).length + DAY_TRADES.filter((a) => t >= a).length;
  return {
    ...SAMPLE,
    t,
    supply: supplyAt(t),
    burnedToday: SAMPLE.burnedToday + (S0gap(t)),
    board: {rows: SAMPLE.board.rows, slot: b.slot, zaps: boardZaps(t, SAMPLE.board.zaps), glow: b.glow},
    clans: {rows: SAMPLE.clans.rows.map((row, i) => ({...row, volume: CLAN_VOL[Math.round(c.slot[i])] + (i * 37) % 300, joined: CLAN_JOIN[Math.round(c.slot[i])]})), slot: c.slot, glow: c.glow},
    activity: {rows: [...NEW_ACT, ...SAMPLE.activity.rows], enter: actEnter(t, NEW_ACT.length, SAMPLE.activity.rows.length)},
    yourDay: {zaps: d.zaps, today: d.today, todayBar: d.bar},
    market: {...SAMPLE.market, joinedToday: SAMPLE.market.joinedToday + Math.floor(landed / 3), activeToday: SAMPLE.market.activeToday + Math.floor(landed / 2), txToday: SAMPLE.market.txToday + landed},
    supplyNumOpacity: supplyNumOpacity(t),
  };
};
/** burned today grows with the knocks after the run-down */
const S0gap = (t: number) => (t < EV.drained ? 0 : Math.max(0, supplyAt(EV.drained) - supplyAt(t)));

// ============================================================================ the browser window
/** A9 focus: the page steps back (C4) so only the supply number stays lit as the camera pushes in. */
const numFocus = (t: number) => 0.88 * ez(t, EV.push + 0.05, 0.6, c4);
const BrowserChrome: React.FC = () => {
  const C = BWIN.chrome;
  return (
    <div style={abs({left: 0, top: 0, width: BWIN.w, height: C, background: '#1A1D24', borderBottom: '1px solid #2A2E37'})}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c, i) => (
        <div key={c} style={abs({left: 18 + i * 20, top: C / 2 - 6, width: 12, height: 12, borderRadius: 6, background: c, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,.25)'})} />
      ))}
      <svg width={50} height={16} viewBox="0 0 50 16" style={abs({left: 96, top: C / 2 - 8})}>
        <path d="M10 3 L5 8 L10 13" fill="none" stroke="#9AA3B2" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 3 L39 8 L34 13" fill="none" stroke="#5B6270" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={abs({left: 420, top: 8, width: 600, height: C - 16, borderRadius: 8, background: '#262A33', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        fontFamily: FONT.sans, fontSize: 15, fontWeight: 500, fontVariationSettings: "'wght' 500", color: '#C9CED8', letterSpacing: '0.005em', whiteSpace: 'nowrap'})}>
        <svg width={11} height={13} viewBox="0 0 11 13"><rect x={1} y={5.5} width={9} height={7} rx={1.6} fill="#9AA3B2" /><path d="M3 5.5 V3.8 a2.5 2.5 0 0 1 5 0 V5.5" fill="none" stroke="#9AA3B2" strokeWidth={1.4} /></svg>
        <span>zaps.markets</span>
      </div>
    </div>
  );
};

const BrowserWindow: React.FC<{t: number}> = ({t}) => {
  const s = pageState(t);
  const on = screenOn(t);
  return (
    <div style={abs({left: BWIN_X0, top: BWIN_Y0, width: BWIN.w, height: BWIN.chrome + BWIN.h, borderRadius: BWIN.r, overflow: 'hidden', isolation: 'isolate',
      boxShadow: '0 0 0 1px rgba(255,255,255,.09), 0 50px 100px -30px rgba(0,0,0,.7), 0 24px 48px -24px rgba(0,0,0,.55)', background: '#111214'})}>
      <BrowserChrome />
      <div style={abs({left: 0, top: BWIN.chrome, width: BWIN.w, height: BWIN.h, overflow: 'hidden'})}>
        <RaceViewport s={s} scroll={scrollAt(t)} />
        {numFocus(t) > 0.002 && (() => {
          const r = LAYOUT.supplyNum;
          return <div style={abs({left: r.x - 14, top: r.y - scrollAt(t) - 8, width: r.w + 28, height: r.h + 16, borderRadius: 14, zIndex: 50, boxShadow: `0 0 0 4000px rgba(7,8,11,${numFocus(t)})`})} />;
        })()}
        {on < 1 && <div style={abs({inset: 0, background: '#000', opacity: 1 - on})} />}
      </div>
    </div>
  );
};

/** world -> screen through the camera and the window's own pose (rotations are ~0 whenever this is used) */
const toScreen = (t: number, w: P2) => {
  const cam = camera(t);
  const p = winPose(t);
  return camScreen(cam, P(w.x, w.y + p.dy));
};
const winTop = (t: number) => toScreen(t, P(960, BWIN_Y0));

const World: React.FC<{t: number}> = ({t}) => {
  const p = winPose(t);
  if (!p.on) return null;
  const cam = camera(t);
  return (
    <div style={abs({left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
      transform: `translate3d(${cam.S.x}px, ${cam.S.y}px, 0) scale(${cam.s}) translate3d(${-cam.W.x}px, ${-cam.W.y}px, 0)`})}>
      <div style={abs({left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '960px 540px',
        transform: `translate3d(0, ${p.dy}px, 0) perspective(3600px) rotateX(${p.rotX}deg) rotateZ(${p.rotZ}deg)`})}>
        <BrowserWindow t={t} />
      </div>
    </div>
  );
};

// ============================================================================ the supply number as type (odometer)
/** Odometer wheel position of digit p (0 = ones) for value v: a digit turns only while the digits
 *  under it roll over (the last tenth of their cycle), so a falling number rolls like a departure board. */
const wheel = (v: number, p: number) => {
  const q = v / Math.pow(10, p);
  if (p === 0) return q % 10;
  const d = Math.floor(q) % 10;
  const r = q - Math.floor(q);
  return d + Math.max(0, (r - 0.98) * 50); // carries in the last 2 % of the lower wheels' turn
};
const NUM_DIGITS = 10;
type NumFont = {family: string; weight: number; size: number; spacing: number; digitW: number; commaW: number; color: string; vs?: string};
/** The number drawn as 10 digit wheels with comma slots; leading wheels collapse to nothing as they
 *  roll to blank. Fast wheels blur vertically by their own speed (frame to frame). */
const Odometer: React.FC<{t: number; value: (t: number) => number; f: NumFont; id: string; leadRoll?: number}> = ({t, value, f, id, leadRoll}) => {
  const v = Math.max(0, value(t));
  const vPrev = Math.max(0, value(t - 1 / FPS));
  const lh = f.size * 1.08;
  const slots: React.ReactNode[] = [];
  for (let p = NUM_DIGITS - 1; p >= 0; p--) {
    let pos = wheel(v, p);
    const lead = v < Math.pow(10, p) * 1.0000001 && p > 0;
    if (lead && v >= 0.9 * Math.pow(10, p)) pos = leadRoll !== undefined ? (v >= Math.pow(10, p) ? 1 : 0) : 1 - clamp((Math.pow(10, p) - v) / (0.02 * Math.pow(10, p)));
    // leading wheel: index 0 = blank. Its width follows its roll (1 -> blank collapses the slot)
    const leadAmt = p > 0 ? clamp(v / Math.pow(10, p)) : 1; // 0..1 while the leading digit leaves
    const show = v >= Math.pow(10, p) || p === 0 || (leadAmt > 0.9 && pos > 0.001);
    const w = p > 0 && v < Math.pow(10, p + 1) && !(v >= Math.pow(10, p)) ? f.digitW * (leadRoll !== undefined && p === 9 ? 1 - leadRoll : clamp(pos * 2)) : f.digitW;
    if (!show && w < 0.5) {
      continue;
    }
    // a wheel turning faster than ~a digit a frame flips like a departure board: the true digit each
    // frame, barely blurred; slower wheels roll, blurred by their own speed
    const speed = Math.abs(v - vPrev) / Math.pow(10, p);
    const flip = speed > 0.7 || (leadRoll !== undefined && leadRoll < 1 && p < 9);
    if (flip) pos = Math.floor(v / Math.pow(10, p)) % 10;
    const sigma = flip ? lh * 0.012 : Math.min(lh * 0.05, speed * lh * 0.2);
    const strip: React.ReactNode[] = [];
    for (let k = -1; k <= 10; k++) {
      const dg = ((k % 10) + 10) % 10;
      const blank = lead && dg === 0 && v < Math.pow(10, p);
      strip.push(
        <div key={k} style={abs({left: 0, top: k * lh, width: f.digitW, height: lh, textAlign: 'center', lineHeight: `${lh}px`})}>{blank ? '' : String(dg)}</div>,
      );
    }
    if (pos > 9.5) pos -= 10;
    const fid = `odo-${id}-${p}`;
    slots.push(
      <span key={`d${p}`} style={{position: 'relative', display: 'inline-block', width: w, height: lh, overflow: 'hidden', verticalAlign: 'top'}}>
        {sigma > 0.4 && (
          <svg width="0" height="0" style={{position: 'absolute'}}>
            <filter id={fid} x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={`0 ${sigma}`} /></filter>
          </svg>
        )}
        <span style={abs({left: (w - f.digitW) / 2, top: 0, width: f.digitW, height: lh, transform: tx(0, -pos * lh), filter: sigma > 0.4 ? `url(#${fid})` : undefined})}>{strip}</span>
      </span>,
    );
    if (p % 3 === 0 && p > 0) {
      const cAmt = v >= Math.pow(10, p) ? 1 : leadRoll !== undefined && p === 9 ? 1 - leadRoll : clamp(wheel(v, p) * 2);
      if (cAmt > 0.01) slots.push(<span key={`c${p}`} style={{display: 'inline-block', width: f.commaW * cAmt, height: lh, overflow: 'hidden', lineHeight: `${lh}px`, verticalAlign: 'top', textAlign: 'center', opacity: leadRoll !== undefined && p === 9 && v < 1e9 ? 0 : cAmt}}>,</span>);
    }
  }
  return (
    <span style={{display: 'inline-flex', alignItems: 'flex-start', fontFamily: f.family, fontWeight: f.weight, fontSize: f.size, letterSpacing: f.spacing, color: f.color, fontVariationSettings: f.vs, whiteSpace: 'pre', lineHeight: `${lh}px`, height: lh}}>
      {slots}
    </span>
  );
};

// ============================================================================ A1 title: zETH MINER / LEADERBOARD
const T1 = 210;
const TitleA1: React.FC<{t: number; w2: number}> = ({t, w2}) => {
  if (t > EV.titleOut + 0.35) return null;
  const flip = t >= EV.flip1;
  const ink = flip ? OFF : IND;
  const out = ez(t, EV.titleOut, 0.3, c5);
  const echoes = t < 0.6 ? [3, 2, 1] : [];
  const word = (tt: number, text: string, start: number, color: string, stroke?: string, shadow?: string) => (
    <span style={mask()}>
      {text.split('').map((ch, i) => {
        const l = popLetter(tt, start + i * 0.032);
        return (
          <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', color: stroke ? 'transparent' : color, WebkitTextStroke: stroke, textShadow: shadow, fontVariationSettings: wv(lerp(118, 104, sp(tt, 0.3, C1))),
            transform: `translate3d(0, ${l.y}em, 0) scale(${l.sx}, ${l.sy})`, transformOrigin: '50% 100%'}}>{ch}</span>
        );
      })}
    </span>
  );
  // LEADERBOARD: slams in from the right on C2 while it stretches wdth 75 -> 112 (C3): the board extends
  const s2 = sp(t, EV.l2, C2);
  const wd2 = lerp(75, 112, sp(t, EV.l2 + 0.02, C3));
  return (
    <div style={abs({left: 0, top: 0, width: 1920, height: 1080, transform: tx(0, -760 * out)})}>
      <div style={abs({left: 0, top: 245, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: T1})}>
        <span style={{position: 'relative', display: 'inline-block'}}>
          {echoes.map((i) => (
            <span key={i} style={abs({left: 0, top: 0, opacity: [0, 0.9, 0.6, 0.3][i]})}>{word(t - 0.045 * i, 'zETH MINER', EV.l1, IND, `2.5px ${IND}`)}</span>
          ))}
          {word(t, 'zETH MINER', EV.l1, ink, undefined, frOff(t, 0.35))}
        </span>
      </div>
      <div style={abs({left: 0, top: 470, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: w2})}>
        <span style={mask()}>
          <span style={{display: 'inline-block', color: ink, textShadow: frOff(t, EV.l2 + 0.35), fontVariationSettings: wv(wd2), transform: tx((1 - s2) * 1500, 0), opacity: t >= EV.l2 ? 1 : 0}}>LEADERBOARD</span>
        </span>
      </div>
    </div>
  );
};

// ============================================================================ type behind the window's top edge
/** A line that lives behind the window: its baseline sits `sink` px under the window's top edge, so
 *  the window hides the bottom of the letters. It rises out from behind the edge on `rise` (0..1). */
const BehindLine: React.FC<{t: number; size: number; sink: number; children: React.ReactNode; rise: number; dx?: number}> = ({t, size, sink, children, rise, dx = 0}) => {
  const top = winTop(t);
  const y = top.y + sink - size * 0.92 + (1 - rise) * size * 1.0;
  return (
    <div style={abs({left: 0, top: 0, width: 1920, transform: tx(dx + (top.x - 960) * 0.92, y), display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
      {children}
    </div>
  );
};

/** IS LIVE. : rises from behind the window (C1), the full stop is the page's live dot: it breathes (C9). */
const IsLive: React.FC<{t: number}> = ({t}) => {
  if (t < EV.live || t >= EV.drop) return null;
  const r = sp(t, EV.live, C1);
  const size = 236;
  const dotOn = sp(t, EV.live + 0.3, C3);
  const pulse = ((t - EV.live - 0.45) * 0.8) % 1;
  return (
    <BehindLine t={t} size={size} sink={size * 0.2} rise={r}>
      <span style={{display: 'inline-flex', alignItems: 'baseline', fontVariationSettings: wv(112)}}>
        IS LIVE
        <span style={{position: 'relative', display: 'inline-block', width: size * 0.26, height: size * 0.2}}>
          {t > EV.live + 0.45 && (
            <span style={abs({left: size * 0.06 - size * 0.12 * pulse, top: -size * 0.03 - size * 0.12 * pulse, width: size * (0.17 + 0.24 * pulse), height: size * (0.17 + 0.24 * pulse), borderRadius: '50%',
              border: `${4 * (1 - pulse)}px solid ${OFF}`, opacity: 0.9 * (1 - pulse), boxSizing: 'border-box'})} />
          )}
          <span style={abs({left: size * 0.06, top: -size * 0.03, width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: OFF, transform: `scale(${dotOn * (1 + 0.06 * Math.sin(2 * Math.PI * 0.8 * t))})`})} />
        </span>
      </span>
    </BehindLine>
  );
};

/** THE MORE WE TRADE, (rises from behind the window, MORE inflates) then THE LESS THERE IS. (slot roll
 *  up from behind the window as line 1 rolls away up; LESS deflates). */
const MoreLess: React.FC<{t: number}> = ({t}) => {
  if (t < EV.more || t >= EV.pull + 0.4) return null;
  const size = 128;
  const r1 = sp(t, EV.more + 0.02, C1);
  const roll = ez(t, EV.less, 0.3, c6);
  const out = ez(t, EV.pull - 0.3, 0.3, c5);
  const more = sp(t, EV.more + 0.75, C3);
  const less = sp(t, EV.less + 0.5, C3);
  const lineH = size * 1.25;
  return (
    <>
      {roll < 1 && (
        <BehindLine t={t} size={size} sink={-size * 0.06} rise={r1} dx={0}>
          <span style={{display: 'inline-flex', gap: '0.3em', fontVariationSettings: wv(96), transform: tx(0, -roll * lineH * 1.6)}}>
            <span style={{display: 'inline-block', fontVariationSettings: wv(lerp(96, 125, more)), color: OFF}}>MORE</span>
            <span>ETH</span>
            <span>ACTIVITY,</span>
          </span>
        </BehindLine>
      )}
      {t >= EV.less && (
        <BehindLine t={t} size={size} sink={-size * 0.06} rise={roll} dx={0}>
          <span style={{display: 'inline-flex', gap: '0.24em', fontVariationSettings: wv(96), transform: tx(0, -out * 900)}}>
            <span style={{display: 'inline-block', fontVariationSettings: wv(lerp(96, 75, less)), transform: `scale(${1 - 0.16 * less})`, transformOrigin: '50% 80%'}}>LOWER</span>
            <span>SUPPLY.</span>
          </span>
        </BehindLine>
      )}
    </>
  );
};

// ============================================================================ A4 SUPPLY COUNTDOWN + the number
const BIG = {size: 212, y: 390};
const SupplyCountdown: React.FC<{t: number}> = ({t}) => {
  if (t < EV.drop || t > EV.handoff + 0.4) return null;
  const out = ez(t, EV.handoff, 0.32, c5);
  // SUPPLY: hard cut in on the drop, scale slam 1.35 -> 1 on C2 with a wdth settle 125 -> 108
  const s1 = sp(t, EV.drop, C2);
  const w1 = lerp(125, 108, sp(t, EV.drop, C3));
  return (
    <>
      <div style={abs({left: 0, top: 110, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: 168, transform: tx(0, -620 * out)})}>
        <span style={{display: 'inline-block', fontVariationSettings: wv(w1), transform: `scale(${lerp(1.35, 1, s1)})`, textShadow: frOff(t, EV.drop + 0.3)}}>SUPPLY</span>
      </div>
      {/* COUNTDOWN: each letter falls in from above (C2) with a stretch, one after the other: counting down */}
      <div style={abs({left: 0, top: 770, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: 168, transform: tx(0, 620 * out)})}>
        <span style={mask(0.4)}>
          {'COUNTDOWN'.split('').map((ch, i) => {
            const st = EV.count + i * 0.04;
            const p = sp(t, st, C2);
            const v = springVel(t - st, C2);
            const sy = 1 + clamp(-v * 0.008, -0.06, 0.22);
            return (
              <span key={i} style={{display: 'inline-block', fontVariationSettings: wv(108), transform: `translate3d(0, ${-(1 - p) * 1.3}em, 0) scale(${1 / Math.sqrt(sy)}, ${sy})`, transformOrigin: '50% 0%', opacity: t >= st ? 1 : 0}}>{ch}</span>
            );
          })}
        </span>
      </div>
    </>
  );
};

/** The UI's own supply number box on screen at t (for the hand-offs). */
const uiNumBox = (t: number, scroll: number) => {
  const r = LAYOUT.supplyNum;
  const a = toScreen(t, pageToWorld(r.x, r.y, scroll));
  const b = toScreen(t, pageToWorld(r.x + r.w, r.y + r.h, scroll));
  return {x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y, s: camera(t).s};
};

/** The supply number as type: fills the frame on the drop (A4), flies into the card (A4 -> A5), lifts
 *  out again pinned over the page (A6), flies back into the card (A6 -> A7). */
const BigNumber: React.FC<{t: number; numW: (size: number) => number; f: Omit<NumFont, 'size'>}> = ({t, numW, f}) => {
  const inA4 = t >= EV.drop && t < EV.handoffEnd;
  const inA6 = t >= EV.pin - 0.02 && t < EV.toDay + 0.42;
  if (!inA4 && !inA6) return null;
  const uiSize = Number(SUPPLY_NUM_STYLE.fontSize) || 46;
  let size: number, cx: number, cy: number;
  if (inA4) {
    const e = ez(t, EV.handoff, EV.handoffEnd - EV.handoff, c4);
    const box = uiNumBox(Math.max(t, EV.handoff), SCROLL.supply);
    const sizeB = uiSize * box.s;
    size = logLerp(BIG.size, sizeB, e);
    const wB = numW(sizeB);
    cx = lerp(960, box.x + wB / 2, e);
    cy = lerp(BIG.y + BIG.size * 0.54, box.y + box.h / 2, ez(t, EV.handoff + 0.04, EV.handoffEnd - EV.handoff - 0.04, c4));
    // the drop: the number slams in at 1.12 and settles (C2)
    size *= lerp(1.12, 1, sp(t, EV.drop, C2));
  } else {
    // pinned: drops into the top band (C2) from above; each knock jolts it down (C2 dip)
    const pinSize = 176;
    const dropIn = sp(t, EV.pin, C2);
    const back = ez(t, EV.toDay, 0.4, c4);
    const box = uiNumBox(t, scrollAt(t));
    const sizeB = uiSize * box.s;
    size = logLerp(pinSize, sizeB, back);
    const wB = numW(sizeB);
    cx = lerp(960, box.x + wB / 2, back);
    cy = lerp(lerp(-160, 200, dropIn) + 16 * knockJolt(t), box.y + box.h / 2, back);
  }
  const w = numW(size);
  return (
    <div style={abs({left: cx - w / 2, top: cy - size * 0.54, textShadow: inA4 && t < EV.drop + 0.4 ? frOff(t, EV.drop + 0.3, 9) : undefined})}>
      <Odometer t={t} value={supplyAt} f={{...f, size, digitW: f.digitW * size, commaW: f.commaW * size} as NumFont} id={inA4 ? 'a4' : 'a6'} leadRoll={inA4 ? ez(t, EV.drop + 0.01, 0.14, c6) : undefined} />
    </div>
  );
};

// ============================================================================ A5 HAS STARTED.
/** Runners off the line: every letter starts bunched at the left edge of the line and bursts to its
 *  place on C2, one after the other, trailing two echoes (A5). */
const HasStarted: React.FC<{t: number; widths: number[]}> = ({t, widths}) => {
  if (t < EV.started - 0.05 || t > EV.toAct + 0.3) return null;
  const size = 150;
  const text = 'HAS STARTED.';
  const out = ez(t, EV.toAct, 0.24, c6);
  // widths[i] = advance of text.slice(0, i) (kerned); widths[n] = the whole line
  const total = widths[text.length];
  const letters = text.split('').map((ch, i) => ({ch, home: -total / 2 + widths[i] + 6 - (i >= 6 ? 12 : 0), i})); // T-A pulled in 12 px
  // each trade that knocks the supply (13.875, 14.625) sends a hop along the line, front runner first
  const hop = (i: number) => [13.875, 14.625].reduce((acc, K) => acc + ring(t, K + (text.length - 1 - i) * 0.016, -16, 3, 9), 0);
  const y = winTop(t).y - size * 1.2;
  return (
    <div style={abs({left: 960, top: y - 700 * out, ...DISPLAY, fontSize: size})}>
      {letters.map(({ch, home, i}) => {
        const st = EV.started + (text.length - 1 - i) * 0.014; // the front runner (the last letter) leaves first: no letter passes another
        const p = sp(t, st, C2);
        const lag = (k: number) => sp(t - 0.03 * k, st, C2);
        
        return (
          <React.Fragment key={i}>
            {p < 0.98 && t >= st && [1].map((k) => (
              <span key={k} style={abs({left: 0, top: 0, transform: tx(lerp(home - 420, home, lag(k)), 0), color: 'transparent', WebkitTextStroke: `2px ${IND}`, opacity: 0.35, fontVariationSettings: wv(lerp(125, 100, lag(k)))})}>{ch}</span>
            ))}
            <span style={abs({left: 0, top: 0, transform: tx(lerp(home - 420, home, p), hop(i)), opacity: t >= st ? 1 : 0, fontVariationSettings: wv(lerp(125, 100, p)), textShadow: frOff(t, st + 0.3)})}>{ch}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ============================================================================ A6 EVERY TRADE / BURNS IT.
const EveryTrade: React.FC<{t: number}> = ({t}) => {
  if (t < EV.every || t > EV.wordsOut + 0.3) return null;
  const size = 124;
  const out = ez(t, EV.wordsOut, 0.22, c6);
  const r1 = ez(t, EV.every + 0.04, 0.26, c6);
  const y0 = 440;
  return (
    <div style={abs({left: 0, top: 0, width: 1920, transform: tx(0, -560 * out)})}>
      {/* EVERY TRADE: slot roll up from its own line mask (A7, C6) */}
      <div style={abs({left: 0, top: y0 - size * 2.62, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
        <span style={mask(0.25)}>
          <span style={{display: 'inline-block', fontVariationSettings: wv(104), transform: tx(0, (1 - r1) * size * 1.3)}}>EVERY TRADE</span>
        </span>
      </div>
      {/* BURNS IT.: each letter flares up from its baseline like a flame (scaleY C3, wdth 75 -> 100, IND -> OFF) */}
      <div style={abs({left: 0, top: y0 - size * 1.48, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
        {'BURNS IT.'.split('').map((ch, i) => {
          const st = EV.burns + [0, 0.05, 0.02, 0.08, 0.04, 0, 0.13, 0.16, 0.19][i];
          const f = sp(t, st, C3);
          const flick = t > st ? 1 + 0.05 * Math.sin(2 * Math.PI * 5 * (t - st) + i) * Math.exp(-(t - st) * 3) : 1;
          const hot = ez(t, st + 0.1, 0.35, c4);
          return (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', fontVariationSettings: wv(lerp(75, 104, f)), transform: `scaleY(${f * flick})`, transformOrigin: '50% 92%', color: hot > 0.5 ? OFF : '#B9B5FF', opacity: t >= st ? 1 : 0}}>{ch}</span>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================ A8 THE COMMUNITY / DECIDES THE SUPPLY.
const SCATTER = [[-620, -260, -40], [-300, 380, 30], [160, -420, -25], [0, 0, 0], [-520, 300, 50], [420, 340, -35], [680, -300, 20], [-180, -380, 40], [560, 120, -50], [-700, 60, 25], [300, -200, -30], [740, 420, 45], [-420, -120, -20]];
const Community: React.FC<{t: number}> = ({t}) => {
  if (t < EV.pull - 0.1 || t > EV.push + 0.4) return null;
  const size = 132;
  const y0 = winTop(t).y;
  const out1 = ez(t, EV.decides - 0.28, 0.28, c5);
  const v = sp(t, EV.decides, C2);
  const out2 = ez(t, EV.push - 0.26, 0.26, c5);
  const text = 'THE COMMUNITY';
  return (
    <>
      {/* THE COMMUNITY: letters fly in from all around and gather into the line (C1, staggered) */}
      {out1 < 1 && (
        <div style={abs({left: 0, top: y0 - size * 1.42 - 700 * out1, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
          {text.split('').map((ch, i) => {
            const st = EV.pull + 0.02 + ((i * 5) % 13) * 0.022;
            const g = sp(t, st, C1);
            const [sx, sy, rot] = SCATTER[i % SCATTER.length];
            return (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', fontVariationSettings: wv(100), transform: `translate3d(${sx * (1 - g)}px, ${sy * (1 - g)}px, 0) rotate(${rot * (1 - g)}deg) scale(${lerp(0.6, 1, g)})`, opacity: t >= st ? 1 : 0}}>{ch}</span>
            );
          })}
        </div>
      )}
      {/* DECIDES THE SUPPLY.: a verdict, slammed down from 1.6x on C2 */}
      {t >= EV.decides && (
        <div style={abs({left: 0, top: y0 - size * 1.42 - 700 * out2, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
          <span style={{display: 'inline-block', fontVariationSettings: wv(104), transform: `scale(${lerp(1.3, 1, v)})`, transformOrigin: '50% 70%', textShadow: frOff(t, EV.decides + 0.3)}}>DECIDES THE SUPPLY.</span>
        </div>
      )}
    </>
  );
};

/** Share cards fan in over the page (A8): from below on C1, spreading to a fan, hovering (C9), away on C5. */
const CARDS: {kind: 'jump' | 'chase' | 'clan' | 'rank'; rot: number; x: number; y: number}[] = [
  {kind: 'clan', rot: -8, x: -540, y: 30},
  {kind: 'jump', rot: 0, x: 0, y: -10},
  {kind: 'chase', rot: 8, x: 540, y: 30},
];
const ShareFan: React.FC<{t: number; cardW: number}> = ({t, cardW}) => {
  if (t < EV.cards || t > EV.push + 0.5) return null;
  const out = ez(t, EV.decides - 0.2, 0.42, c5);
  if (t > EV.decides + 0.3) return null;
  return (
    <>
      {CARDS.map((c, i) => {
        const st = EV.cards + i * 0.12;
        const up = sp(t, st, C1);
        const fan = sp(t, st + 0.12, C3);
        const x = 960 + c.x * fan;
        const y = 800 + lerp(700, 0, up) + c.y * fan + hover(t, 5, 0.22, i * 1.7) + 900 * out;
        return (
          <div key={c.kind} style={abs({left: 0, top: 0, transform: tx(x - cardW / 2, y - cardW * 0.2833, `rotate(${c.rot * fan + hover(t, 0.6, 0.15, i)}deg)`), transformOrigin: '50% 100%',
            filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.55))', opacity: t >= st ? 1 : 0})}>
            <ShareCard kind={c.kind} scale={cardW / 1200} />
          </div>
        );
      })}
    </>
  );
};

// ============================================================================ A9 IT LOCKS SOON. / the lock / THEN...
const LocksSoon: React.FC<{t: number; trackPx: number}> = ({t}) => {
  if (t < EV.push || t > EV.black) return null;
  const size = 150;
  // tracking clamp: the letters come in spread 0.55 em apart and clamp shut on C2 (a lock closing)
  const c = sp(t, EV.push + 0.02, C2);
  const r = sp(t, EV.push, C1);
  const out = ez(t, EV.black - 0.12, 0.15, c5);
  return (
    <div style={abs({left: 0, top: 150, width: 1920, display: 'flex', justifyContent: 'center', ...DISPLAY, fontSize: size})}>
      <span style={mask(0.25)}>
        <span style={{display: 'inline-block', letterSpacing: `${lerp(0.55, -0.01, c)}em`, fontVariationSettings: wv(108), transform: tx(0, (1 - r) * size * 0.9 - out * 500), textShadow: '0 6px 30px rgba(0,0,0,.55)'}}>IT LOCKS SOON.</span>
      </span>
    </div>
  );
};

/** A padlock drawn in the series' riso inks: body IND, shackle OFF. It pops in open (C3) and the
 *  shackle snaps shut on the beat (C2) when the picture drops to black; drops away on C5 for THEN... */
const Padlock: React.FC<{t: number}> = ({t}) => {
  const a = EV.black - 2 / 60;
  if (t < a || t > EV.then + 0.4) return null;
  const pop = lerp(0.84, 1, sp(t, a, C3)) * (1 - 0.06 * Math.exp(-Math.max(0, t - EV.black) / 0.05) * (t >= EV.black ? 1 : 0)); // in at 84 %, squashes on contact
  const shut = ez(t, a, EV.black - a, c5); // the shackle accelerates down and hits the body on 31.5
  const away = -ez(t, EV.then - 0.2, 0.3, c5); // leaves up, clear of THEN
  const S = 400;
  return (
    <div style={abs({left: 960 - S / 2, top: 400 - S / 2 + 900 * away + hover(t, 6, 0.6), width: S, height: S * 1.2, transform: `scale(${pop * (1 + 0.012 * Math.sin(2 * Math.PI * 1.2 * t))}) rotate(${ring(t, EV.black, 4, 4, 7) + hover(t, 1.2, 0.4, 1)}deg)`, transformOrigin: '50% 70%'})}>
      <svg viewBox="0 0 100 120" width={S} height={S * 1.2} style={{overflow: 'visible'}}>
        <g transform={`translate(0, ${lerp(-22, 0, shut)})`}>
          <path d="M28 58 V36 a22 22 0 0 1 44 0 V58" fill="none" stroke={OFF} strokeWidth={11} strokeLinecap="round" />
        </g>
        <rect x={16} y={54} width={68} height={56} rx={12} fill={BLUE} transform="translate(3,-3)" />
        <rect x={16} y={54} width={68} height={56} rx={12} fill={IND} filter="url(#risoFine)" />
        <circle cx={50} cy={78} r={7} fill={INK} />
        <rect x={47} y={80} width={6} height={14} rx={3} fill={INK} />
      </svg>
    </div>
  );
};

const THEN_DOTS = [EV.then + 0.094, EV.then + 0.188, EV.then + 0.281]; // one per sixteenth
const thenGeom = (thenW: number, size: number) => {
  const dotGap = size * 0.3;
  const total = thenW + 3 * dotGap;
  const x0 = 960 - total / 2;
  return {x0, dots: [0, 1, 2].map((i) => P(x0 + thenW + dotGap * (i + 0.5), 640 - size * 0.12)), dotR: size * 0.075};
};
const Then: React.FC<{t: number; thenW: number}> = ({t, thenW}) => {
  if (t < EV.then || t > EV.logo + 0.3) return null;
  const size = 170;
  const g = thenGeom(thenW, size);
  const s = sp(t, EV.then, C2);
  const out = ez(t, EV.lift, 0.3, c5);
  return (
    <div style={abs({left: 0, top: 0, width: 1920, height: 1080, transform: tx(0, 520 * out)})}>
      <div style={abs({left: g.x0, top: 640 - size * 0.86, ...DISPLAY, fontSize: size, fontVariationSettings: wv(100), transform: `scale(${lerp(1.25, 1, s)})`, transformOrigin: '50% 70%'})}>THEN</div>
      {g.dots.map((d, i) => {
        if (t < THEN_DOTS[i] || (i === 2 && t >= EV.lift)) return null;
        const p = sp(t, THEN_DOTS[i], C3);
        return <div key={i} style={abs({left: d.x - g.dotR, top: d.y - g.dotR, width: g.dotR * 2, height: g.dotR * 2, borderRadius: '50%', background: OFF, transform: `scale(${p})`})} />;
      })}
    </div>
  );
};

// ============================================================================ A10 end card
const BoltSvg: React.FC<{size: number; glow?: number}> = ({size, glow = 0}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{overflow: 'visible', display: 'block', filter: glow > 0.02 ? `drop-shadow(0 0 ${size * 0.09 * (1 + glow)}px rgba(244,255,30,${Math.min(0.85, 0.55 * glow)}))` : undefined}}>
    <path d={LOGO_BOLT} fill={YEL} />
  </svg>
);
const Orb: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, #E4E2FF 30%, rgba(105,97,255,.9) 58%, rgba(105,97,255,0) 72%)',
    boxShadow: `0 0 ${size * 0.6}px ${size * 0.15}px rgba(105,97,255,.55)`}} />
);
/** The last dot of THEN... lifts as a light (C3 pop), flies to the logo (x C4, y C1 + C4), turns into
 *  the bolt at peak speed under shutter blur, and slams on the final chord (C2), glow ringing (C8). */
const liftPose = (t: number, from: P2, fromSize: number, markAt: P2) => {
  const pop = 1 + 0.6 * sp(t, EV.lift, C3);
  const ex = ez(t, EV.lift + 0.06, EV.logo - EV.lift - 0.06, c4);
  const ey = sp(t, EV.lift, C1) * 0.8 + ez(t, EV.lift, EV.logo - EV.lift, c4) * 0.2; // rises clear of THEN first, then travels
  const slam = t < EV.logo ? 0 : sp(t, EV.logo, C2);
  const size = logLerp(fromSize, 20 * LK * 1.12, ex) / lerp(1, 1.12, slam);
  return {
    p: P(lerp(from.x, markAt.x, ex), lerp(from.y, markAt.y, ey)),
    size: size * (t < EV.logo ? pop : 1),
    morph: ez(t, EV.lift + 0.12, 0.25, c4),
    glow: t < EV.logo ? 0.9 : 0.4 + 1.6 * Math.exp(-(t - EV.logo) / 0.18) + ring(t, EV.logo, 0.25, 3, 5) +
      0.45 * ez(t, EV.logo + 0.35, 0.5, c4) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.8 * (t - EV.logo - 0.2))),
  };
};
const EndCard: React.FC<{t: number; lock: {markX: number; wordX: number}; thenW: number}> = ({t, lock, thenW}) => {
  if (t < EV.lift) return null;
  const markAt = P(lock.markX, 410);
  const g = thenGeom(thenW, 170);
  const tag1 = sp(t, EV.tag, C1);
  const tag2 = sp(t, EV.tag + 0.09, C1);
  const url = 'zaps.markets';
  const n = Math.max(0, Math.min(url.length, Math.floor((t - EV.url) * 30)));
  const blink = t >= EV.url && (n < url.length || Math.floor((t - EV.url) * 2) % 2 === 0);
  const fast = t > EV.lift + 0.1 && t < EV.logo - 0.04;
  const tagStyle: React.CSSProperties = {fontFamily: FONT.display, fontWeight: 500, fontSize: 92, lineHeight: 1.12, color: OFF};
  return (
    <div style={abs({left: 0, top: 0, width: 1920, height: 1080})}>
      <Shutter t={t} on={fast} n={6} shutter={0.5} render={(tt) => {
        const l = liftPose(tt, g.dots[2], g.dotR * 2, markAt);
        const bolt = l.morph >= 0.5;
        const sz = bolt ? l.size : l.size;
        return (
          <div style={abs({left: 0, top: 0, transform: tx(l.p.x - sz / 2, l.p.y - sz / 2)})}>
            {bolt ? <BoltSvg size={sz} glow={l.glow} /> : tt < EV.lift + 0.02 ? <div style={{width: sz, height: sz, borderRadius: '50%', background: OFF}} /> : <Orb size={sz} />}
          </div>
        );
      }} />
      {t >= EV.word && (
        <div style={abs({left: lock.wordX, top: 410 - 81, height: 162, display: 'flex', alignItems: 'center'})}>
          <span style={{display: 'inline-flex', overflow: 'hidden', padding: '0.15em 0 0.1em', margin: '-0.15em 0 -0.1em'}}>
            {'ZAPS'.split('').map((ch, i) => {
              const l = popLetter(t, EV.word + i * 0.034);
              return (
                <span key={i} style={{display: 'inline-block', fontFamily: FONT.sans, fontSize: 18 * LK, lineHeight: 1, fontWeight: 600, fontVariationSettings: "'wght' 600", letterSpacing: '0.08em', color: OFF,
                  transform: `translate3d(0, ${l.y}em, 0) scale(${l.sx}, ${l.sy})`, transformOrigin: '50% 100%'}}>{ch}</span>
              );
            })}
          </span>
        </div>
      )}
      <div style={abs({left: 0, top: 590, width: 1920, display: 'flex', justifyContent: 'center', gap: 26})}>
        <span style={{display: 'inline-block', overflow: 'hidden', padding: '0.06em 0 0.14em', margin: '-0.06em 0 -0.14em'}}>
          <span style={{display: 'inline-block', ...tagStyle, transform: `translate3d(0, ${(1 - tag1) * 115}%, 0)`}}>zETH race.</span>
        </span>
        <span style={{display: 'inline-block', overflow: 'hidden', padding: '0.06em 0 0.14em', margin: '-0.06em 0 -0.14em'}}>
          <span style={{display: 'inline-block', ...tagStyle, transform: `translate3d(0, ${(1 - tag2) * 115}%, 0)`}}>Live now.</span>
        </span>
      </div>
      <div style={abs({left: 0, top: 760, width: 1920, textAlign: 'center'})}>
        <span style={{position: 'relative', display: 'inline-block', fontFamily: FONT.mono, fontWeight: 500, fontSize: 66, color: MUTED, whiteSpace: 'pre'}}>
          <span style={{visibility: 'hidden'}}>{url}</span>
          <span style={abs({left: 0, top: 0})}>
            {url.slice(0, n)}
            {blink && <span style={{color: IND}}>▌</span>}
          </span>
        </span>
      </div>
    </div>
  );
};

// ============================================================================ film
export const Film: React.FC = () => {
  useFonts();
  useUiAssets();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const numStyle = SUPPLY_NUM_STYLE;
  const numF = {
    family: String(numStyle.fontFamily ?? FONT.display),
    weight: Number(numStyle.fontWeight ?? 700),
    spacing: 0,
    color: '#eef0f4',
    vs: numStyle.fontVariationSettings as string | undefined,
  };
  const m = React.useMemo(() => {
    if (typeof document === 'undefined') return null;
    const zaps = measure('ZAPS', `600 ${18 * LK}px 'Mona VF'`, 0.08 * 18 * LK);
    const inkL = (4.2 / 24) * 32 * LK, gapX = 29.5 * LK;
    const left = 960 - (gapX - inkL + zaps) / 2 - inkL;
    const fam = numF.family;
    // tabular digits at the card's own tracking: 9 digits + 2 commas = LAYOUT.supplyNum.w at the card's size
    const commaW = measure(',', `${numF.weight} 100px ${fam}`) / 100 - 0.02;
    const digitW = (LAYOUT.supplyNum.w / (Number(SUPPLY_NUM_STYLE.fontSize) || 52) - 2 * commaW) / 9;
    const l2 = measure('LEADERBOARD', `900 ${T1}px 'Mona VF'`) * 1.12 * 1.04;
    const hs = Array.from({length: 13}, (_, i) => measure('HAS STARTED.'.slice(0, i), `900 150px 'Mona VF'`));
    const thenW = measure('THEN', `900 170px 'Mona VF'`);
    return {lock: {markX: left + 16 * LK, wordX: left + gapX}, digitW, commaW, w2: Math.min(T1, (T1 * 1780) / l2), hs, thenW};
  }, []);
  const lock = m?.lock ?? {markX: 700, wordX: 860};
  const digitW = m?.digitW ?? 0.6;
  const commaW = m?.commaW ?? 0.25;
  const numW = (size: number) => size * (digitW * 9 + commaW * 2);
  const bo = blackout(t);
  return (
    <AbsoluteFill style={{background: groundAt(t), overflow: 'hidden'}}>
      <Fonts />
      <style>{UI_FONT_CSS()}</style>
      <GrainDefs />
      {t < EV.black && <Shapes t={t} />}
      <IsLive t={t} />
      <MoreLess t={t} />
      <World t={t} />
      {bo > 0 && t < EV.black + 0.15 && <div style={abs({inset: 0, background: INK, opacity: bo})} />}
      {t >= EV.black && <Shapes t={t} />}
      <TitleA1 t={t} w2={m?.w2 ?? 190} />
      <SupplyCountdown t={t} />
      <BigNumber t={t} numW={numW} f={{...numF, digitW, commaW}} />
      <HasStarted t={t} widths={m?.hs ?? Array.from({length: 13}, (_, i) => i * 90)} />
      <EveryTrade t={t} />
      <Community t={t} />
      <ShareFan t={t} cardW={480} />
      <LocksSoon t={t} trackPx={0} />
      <Padlock t={t} />
      <Then t={t} thenW={m?.thenW ?? 480} />
      <EndCard t={t} lock={lock} thenW={m?.thenW ?? 480} />
    </AbsoluteFill>
  );
};
