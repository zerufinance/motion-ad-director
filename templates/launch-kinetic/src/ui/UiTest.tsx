// Test bench for the rebuilt race page (composition "UiTest", 600 frames at 60 fps).
//   0-239   the viewport at css scale 1.2, scrolling: 0 hero, 60 supply, 120 board, 180 clans + activity
//   240-299 the four share cards side by side
//   300-600 props moving: supply ticking + Your day, then a board overtake, then activity rows landing
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Fonts, useFonts} from '../kit';
import {LAYOUT, PAGE_H, RaceViewport, SAMPLE, ShareCard, VIEW, type PageState} from './index';

const S = 1.2; // 900 css px -> 1080
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (u: number) => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};

const STOPS = {
  hero: 0,
  supply: LAYOUT.supplyCard.y - VIEW.top - 24,
  board: LAYOUT.board.y - VIEW.top - 24,
  end: PAGE_H - VIEW.h,
  rows: LAYOUT.boardRow1Y + 8 * LAYOUT.boardPitch - VIEW.top - 40,
};

function stateAt(f: number): {s: PageState; scroll: number} {
  const t = f / 60;
  const s: PageState = {...SAMPLE, t};
  if (f < 240) {
    const scroll = interpolate(f, [0, 30, 60, 90, 120, 150, 180], [STOPS.hero, STOPS.hero, STOPS.supply, STOPS.supply, STOPS.board, STOPS.board, STOPS.end], {
      extrapolateRight: 'clamp',
      easing: ease,
    });
    return {s, scroll};
  }
  // 300-400: supply ticks down once a second, Your day ticks up, today's bar grows
  const k = Math.max(0, f - 300);
  const ticks = Math.floor(k / 20);
  const tickU = ease((k % 20) / 8);
  s.supply = SAMPLE.supply - (ticks + tickU) * 407 * 3;
  s.yourDay = {zaps: SAMPLE.yourDay.zaps + ease((f - 330) / 30) * 2.4, today: 0.6 + ease((f - 330) / 30) * 2.4, todayBar: 1 + ease((f - 330) / 30) * 0.25};
  // 400-500: "you" (slot 13) overtakes 0xmira (slot 12), with the glow
  const youI = s.board.rows.findIndex((r) => r.you);
  const miraI = s.board.rows.findIndex((r) => r.id === 'mira');
  const u = ease((f - 420) / 30);
  const slot = [...SAMPLE.board.slot];
  slot[youI] = 13 - u;
  slot[miraI] = 12 + u;
  const glow = SAMPLE.board.glow.map(() => 0);
  glow[youI] = Math.sin(Math.PI * clamp01((f - 410) / 70));
  const zaps = [...SAMPLE.board.zaps];
  zaps[youI] = SAMPLE.board.zaps[youI] + u * 120;
  s.board = {...SAMPLE.board, slot, glow, zaps};
  // 500-600: two new rows land on top of the activity list, one per 30 frames
  const fresh = [
    {kind: 'join' as const, usd: 0, ago: 'Just now', status: 'counted' as const},
    {kind: 'trade' as const, usd: 3100, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon' as const},
  ];
  const e1 = interpolate(f, [560, 580], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const e0 = interpolate(f, [520, 540], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  s.activity = {rows: [fresh[1], fresh[0], ...SAMPLE.activity.rows], enter: [e1, e0, ...SAMPLE.activity.enter]};
  const scroll = interpolate(f, [300, 390, 405, 500, 515], [STOPS.supply, STOPS.supply, STOPS.rows, STOPS.rows, STOPS.end], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
  return {s, scroll};
}

export const UiTest: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const {s, scroll} = stateAt(f);
  return (
    <AbsoluteFill style={{background: '#0E1116'}}>
      <Fonts />
      {f >= 240 && f < 300 ? (
        <AbsoluteFill style={{display: 'grid', gridTemplateColumns: 'repeat(2, auto)', alignContent: 'center', justifyContent: 'center', gap: 32}}>
          {(['jump', 'chase', 'clan', 'rank'] as const).map((k) => (
            <ShareCard key={k} kind={k} scale={0.7} />
          ))}
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', left: (1920 - VIEW.w * S) / 2, top: 0, width: VIEW.w, height: VIEW.h, transform: `scale(${S})`, transformOrigin: '0 0'}}>
          <RaceViewport s={s} scroll={scroll} />
        </div>
      )}
    </AbsoluteFill>
  );
};
