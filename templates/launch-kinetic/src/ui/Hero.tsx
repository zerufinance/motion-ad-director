// The hero of /markets/zeth during the race (zeth-market.tsx + race-hero.tsx + race-panel.tsx),
// signed in as a racer, minted, Telegram off (mock case 1C2).
// Stripped: the "What do miners get" link (reward talk) and the panel's
// "Counts 24 hours after you do it." footer.
import React from 'react';
import {COL, Y} from './layout';
import {CheckLu, EthIcon, PHASE_ICONS, TelegramLogo, ZapGlyph} from './icons';
import {fmtZaps} from './data';

/** @keyframes zx-pulse{50%{opacity:.35}} over 1.8 s, ease-in-out. */
export function pulse(t: number, period = 1.8, low = 0.35): number {
  const p = (((t % period) + period) % period) / period;
  const u = p < 0.5 ? p / 0.5 : (1 - p) / 0.5;
  const e = u * u * (3 - 2 * u);
  return 1 - (1 - low) * e;
}

export const RacePanel: React.FC<{rank: number; rankOf: number}> = ({rank, rankOf}) => (
  <div className="zr zr-card zr-panel">
    <div className="zr-hd">
      <span className="zr-cap">Your race</span>
      <div className="zr-rk">
        <b>#{rank}</b>
        <span className="zr-rkof">of {rankOf.toLocaleString('en-US')}</span>
        <div className="zr-roll">
          {rank > 1 && (
            <div className="up">
              <ZapGlyph />
              {fmtZaps(1)} to pass #{rank - 1}
            </div>
          )}
          <div className="me">▲ 3 today</div>
          {rank < rankOf && (
            <div className="dn">
              <ZapGlyph />
              {fmtZaps(1)} ahead of #{rank + 1}
            </div>
          )}
        </div>
      </div>
    </div>
    <div className="zr-ct">
      <ul className="zr-steps">
        <li className="done">
          <span className="ic">
            <CheckLu />
          </span>
          <span>zScore minted</span>
        </li>
        <li>
          <span className="ic tg">
            <TelegramLogo />
          </span>
          <span>Race alerts on Telegram</span>
          <span className="zr-lnk">Turn on</span>
        </li>
      </ul>
      <div className="zr-cta">
        <span className="btn-p">Share your race</span>
        <span className="zr-lnk">How to earn Zaps</span>
      </div>
    </div>
  </div>
);

const PhaseMap: React.FC = () => {
  const names = ['Registration', 'Race', 'Auction', 'Trading', 'Miner season'];
  const lines = ['Done', 'Live now', null, null, null];
  const cur = 1;
  return (
    <nav className="zr-ph">
      <ol>
        {names.map((name, i) => (
          <li key={i} className={i < cur ? 'done' : i === cur ? 'now' : ''}>
            {i === cur && <span className="here">You're here</span>}
            <span className="ic">{i < cur ? <CheckLu /> : PHASE_ICONS[i]}</span>
            <span className="t">
              <small className="pn">Phase {i}</small>
              <b>{name}</b>
              {lines[i] ? <span>{lines[i]}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      <span className="btn-o zr-next">What's my next step?</span>
    </nav>
  );
};

export const Hero: React.FC<{t: number; rank: number; rankOf: number; heroUrl: string}> = ({t, rank, rankOf, heroUrl}) => {
  // zx-breathe: 14 s alternate, to brightness(1.12) saturate(1.1)
  const b = (() => {
    const p = ((t % 28) + 28) % 28;
    const u = p < 14 ? p / 14 : (28 - p) / 14;
    return u * u * (3 - 2 * u);
  })();
  return (
    <section className="hero" style={{left: COL.x, top: Y.hero, width: COL.w, height: Y.heroH}}>
      <div className="hbg" style={{filter: `brightness(${1 + 0.12 * b}) saturate(${1 + 0.1 * b})`, backgroundImage: `url(${heroUrl})`}} />
      <div className="hl">
        <div className="tline">
          <span className="ttile" style={{backgroundImage: `url(${heroUrl})`}} />
          <div className="tcol">
            <span className="pill">
              <i style={{opacity: pulse(t)}} />
              Race live
            </span>
            <h1>zETH activity market</h1>
          </div>
        </div>
        <p className="desc">
          An activity market turns onchain user activity into a token: a new meme coin earned by doing Ethereum activity. zETH is the activity market for
          Ethereum.
        </p>
        <p className="hpts">
          <span>
            <b>0%</b> dev bag
          </span>
          <span>
            <b>100%</b> spawned by activity
          </span>
          <span>
            <b>Early users</b> win
          </span>
        </p>
        <div className="meta">
          <span>
            <span className="ethc">
              <EthIcon />
            </span>
            Ethereum
          </span>
        </div>
      </div>
      <aside className="panel">
        <RacePanel rank={rank} rankOf={rankOf} />
      </aside>
      <div className="zr-hrow">
        <div className="zr-tok">
          <span className="img" style={{backgroundImage: `url(${heroUrl})`}} />
          <div className="tx">
            <span className="k">The coin · won the vote</span>
            <b>ZETHRUSH</b>
            <span className="by">by @zeth_rush · 316 votes</span>
          </div>
        </div>
        <PhaseMap />
      </div>
    </section>
  );
};
