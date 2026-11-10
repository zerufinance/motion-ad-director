// The race share cards (race/share-dialog.tsx RaceCard + Body), 1200 x 680, inline styles
// as the app draws them, with the app's card fonts (public/share-card/*.ttf) and wave art.
// Numbers follow the page's racer (#14 of 378, up 3 today, clan 0xemad.base.eth #2).
import React from 'react';
import {staticFile} from 'remotion';
import {useUiAssets} from './fonts';
import {ZAP_PATH} from './icons';
import {fmtUsd, fmtZaps} from './data';

const W = 1200;
const H = 680;
const ZAP = '#f4ff1e';
const UP = '#4ade80';
const DIM = 'rgba(255,255,255,.78)';
const F = {zodiak: 'ZAPS Card Zodiak', mona: 'ZAPS Card Mona'};

const zod = (size: number, lh: number, ls = '-0.03em'): React.CSSProperties => ({fontFamily: `"${F.zodiak}", serif`, fontWeight: 600, fontSize: size, lineHeight: lh, letterSpacing: ls});
const mona = (size: number, bold = true, lh = 1.2): React.CSSProperties => ({
  fontFamily: `"${F.mona}", sans-serif`,
  fontWeight: bold ? 600 : 500,
  fontSize: size,
  lineHeight: lh,
  color: bold ? '#fff' : DIM,
});
const row = (gap: number, align: React.CSSProperties['alignItems'] = 'center'): React.CSSProperties => ({display: 'flex', alignItems: align, gap});
const col = (gap: number): React.CSSProperties => ({display: 'flex', flexDirection: 'column', gap});
const nameSize = (name: string, big = 148) => (name.length <= 10 ? big : name.length <= 15 ? 99 : 66);
const topPercent = (rank: number, of: number) => (of > 0 ? Math.max(1, Math.ceil((100 * rank) / of)) : 100);

export type ShareKind = 'jump' | 'chase' | 'clan' | 'rank';
export type ShareData = {
  who: string;
  zaps: number;
  rank: number;
  of: number;
  change: number;
  chase: {handle: string; rank: number; gap: number};
  clan: {name: string; rank: number; volume: number};
};
export const SHARE_SAMPLE: ShareData = {
  who: '@zeth_demo',
  zaps: 100,
  rank: 14,
  of: 378,
  change: 3,
  chase: {handle: '@ape_curve', rank: 13, gap: 1},
  clan: {name: '0xemad.base.eth', rank: 2, volume: 96350},
};

function ClanLogo({name, size}: {name: string; size: number}) {
  return (
    <span
      style={{
        flex: 'none',
        width: size,
        height: size,
        borderRadius: 48,
        boxShadow: '0 16px 48px rgba(0,0,0,.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg,#ff7a1a,#b03bff)',
        ...mona(Math.round(size * 0.42)),
        textShadow: 'none',
      }}
    >
      {name.replace(/^0x/i, '').slice(0, 2).toUpperCase()}
    </span>
  );
}

function Pill({rank, name, them}: {rank: number; name: string; them?: boolean}) {
  return (
    <span
      style={{
        ...row(16),
        height: 96,
        padding: '0 32px',
        borderRadius: 999,
        background: 'rgba(14,17,22,.86)',
        border: `2px solid ${them ? ZAP : 'rgba(255,255,255,.3)'}`,
        textShadow: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{...mona(44, false, 1), color: 'rgba(255,255,255,.6)'}}>#{rank}</span>
      <span style={mona(44, true, 1)}>{name}</span>
    </span>
  );
}

function Body({kind, c}: {kind: ShareKind; c: ShareData}) {
  const pct = topPercent(c.rank, c.of);
  const ofN = `of ${c.of.toLocaleString('en-US')} traders`;
  switch (kind) {
    case 'rank':
      // the app's "top10" card for ranks 1-10, its "top" card (top quarter) beyond
      return c.rank <= 10 ? (
        <div style={row(56)}>
          <div style={zod(500, 0.74, '-0.04em')}>#{c.rank}</div>
          <div style={col(16)}>
            <div style={mona(66)}>zETH race</div>
            <div style={{...mona(66, false), maxWidth: 360}}>{ofN}</div>
          </div>
        </div>
      ) : (
        <div style={col(24)}>
          <div style={row(40, 'baseline')}>
            <div style={{...mona(222, true, 0.8), letterSpacing: '-0.02em'}}>Top</div>
            <div style={zod(333, 0.78)}>{pct}%</div>
          </div>
          <div style={mona(66, false)}>
            in the zETH race{' '}
            <span style={{color: '#fff', fontWeight: 600}}>
              · #{c.rank} of {c.of.toLocaleString('en-US')}
            </span>
          </div>
        </div>
      );
    case 'jump':
      return (
        <div style={col(40)}>
          <div style={mona(66)}>
            <span style={{color: UP}}>▲</span> {c.change === 1 ? 'Up 1 place today' : `Up ${c.change} places today`}
          </div>
          <div style={row(40)}>
            <div style={{...zod(148, 0.82, '-0.02em'), position: 'relative', color: 'rgba(255,255,255,.5)'}}>
              #{c.rank + c.change}
              <i style={{position: 'absolute', left: '-4%', right: '-4%', top: '46%', height: 10, background: '#ff5d6c', borderRadius: 8, transform: 'rotate(-8deg)'}} />
            </div>
            <svg viewBox="0 0 120 60" width={160} height={80}>
              <path d="M4 30h96M80 8l26 22-26 22" fill="none" stroke={ZAP} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={zod(333, 0.78)}>#{c.rank}</div>
          </div>
        </div>
      );
    case 'chase': {
      const ch = c.chase;
      return (
        <div style={col(32)}>
          <div style={col(8)}>
            <div style={mona(66, false)}>Coming for #{ch.rank}</div>
            <div style={{...mona(nameSize(ch.handle), true, 1), letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>{ch.handle}</div>
          </div>
          <div style={row(24)}>
            <Pill rank={c.rank} name="me" />
            <div style={{flex: 1, ...row(16), ...mona(44, true, 1), color: ZAP, whiteSpace: 'nowrap'}}>
              <hr style={{flex: 1, border: 0, borderTop: '4px dashed rgba(244,255,30,.7)', margin: 0}} />
              <span>{ch.gap === 1 ? '1 Zap' : `${ch.gap} Zaps`}</span>
              <hr style={{flex: 1, border: 0, borderTop: '4px dashed rgba(244,255,30,.7)', margin: 0}} />
            </div>
            <Pill rank={ch.rank} name={ch.handle} them />
          </div>
        </div>
      );
    }
    case 'clan': {
      const cl = c.clan;
      return (
        <div style={row(48)}>
          <ClanLogo name={cl.name} size={232} />
          <div style={col(16)}>
            <div style={{...mona(66), whiteSpace: 'nowrap'}}>{cl.name}</div>
            <div style={row(32, 'baseline')}>
              <div style={zod(222, 0.8)}>#{cl.rank}</div>
              <div style={{...mona(44, false), whiteSpace: 'nowrap'}}>clan in the zETH race</div>
            </div>
            <div style={mona(44, false)}>{fmtUsd(cl.volume)} moved together</div>
          </div>
        </div>
      );
    }
  }
}

export const ShareCard: React.FC<{kind: ShareKind; scale?: number; data?: Partial<ShareData>}> = ({kind, scale = 1, data}) => {
  useUiAssets();
  const c = {...SHARE_SAMPLE, ...data};
  return (
    <div style={{width: W * scale, height: H * scale, position: 'relative', overflow: 'hidden', borderRadius: 0}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: W,
          height: H,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
          display: 'flex',
          flexDirection: 'column',
          padding: '56px 64px 0',
          boxSizing: 'border-box',
          backgroundColor: '#0e1116',
          backgroundImage: `url(${staticFile('ui/rookie-wide.jpg')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff',
          fontFamily: `"${F.mona}", sans-serif`,
          fontWeight: 500,
          fontSize: 44,
          lineHeight: 1.25,
          overflow: 'hidden',
          textShadow: '0 2px 24px rgba(4,5,16,.8)',
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <div style={{position: 'relative', ...row(32), justifyContent: 'space-between', height: 56}}>
          <div style={{...row(16), fontWeight: 600, letterSpacing: '0.14em', lineHeight: 1}}>
            <svg viewBox="0 0 24 24" width={48} height={48}>
              <path fill={ZAP} d={ZAP_PATH} />
            </svg>
            ZAPS
          </div>
          <div style={{fontWeight: 600, whiteSpace: 'nowrap'}}>{c.who}</div>
        </div>
        <div style={{position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24}}>
          <Body kind={kind} c={c} />
        </div>
        <div
          style={{
            position: 'relative',
            ...row(48),
            height: 96,
            margin: '0 -64px',
            padding: '0 64px',
            borderTop: '1px solid rgba(255,255,255,.14)',
            background: 'rgba(8,9,20,.78)',
            color: 'rgba(255,255,255,.75)',
            textShadow: 'none',
          }}
        >
          <span>
            <b style={{color: ZAP, fontWeight: 600}}>{fmtZaps(c.zaps)}</b> ZAPS
          </span>
          <span style={{marginLeft: 'auto', color: '#fff'}}>zaps.markets</span>
        </div>
      </div>
    </div>
  );
};
