// Below the supply: Traders (race/race-board.tsx LiveBoard) on the left; Top clans
// (ClanBoard) and Your recent activity (race/recent-activity.tsx) on the right.
// Removed for the film: "What top miners win" (Top clans takes its place) and the
// activity card's "Counts 24 hours after you do it." footer.
// Rows are drawn absolutely so the director can slide them: the rank column and the
// row rules stay put per slot, the row content moves with its slot.
import React from 'react';
import {staticFile} from 'remotion';
import {ACT, ACT_H, BOARD, CLANS_H, COL, Y} from './layout';
import {avatarColor, fmtUsd, fmtZapsWhole, initials, type ActRow, type BoardRow, type ClanRow, type PageState} from './data';

const Av: React.FC<{name: string; mono?: string; color?: string; size?: number; radius?: number; font?: number}> = ({name, mono, color, size, radius, font}) => (
  <span
    className="zr-av"
    style={{background: color ?? avatarColor(name), ...(size ? {width: size, height: size} : {}), ...(radius !== undefined ? {borderRadius: radius} : {}), ...(font ? {fontSize: font} : {})}}
  >
    {mono ?? initials(name)}
  </span>
);

const Head: React.FC<{title: string; desc: string}> = ({title, desc}) => (
  <div className="zr-hd zr-hd-row">
    <div style={{display: 'grid', gap: 6}}>
      <h3 className="zr-title">{title}</h3>
      <p className="zr-desc">{desc}</p>
    </div>
  </div>
);

/** Card-relative y of the first row: border 1 + header 74 + table gap 16 + 12 + head row 41. */
const ROW1 = BOARD.row1 - Y.boards;
/** Absolute children of a card sit inside its 1 px border. */
const IN = ROW1 - 1;
const P = BOARD.pitch;

const TraderCell: React.FC<{r: BoardRow}> = ({r}) => (
  <span className="zr-who">
    <Av name={r.name} mono={r.mono} color={r.color} />
    {r.you ? <span className="zr-badge info">You</span> : <span className="nm">{r.name}</span>}
    {r.clan && (
      <span className="zr-clan">
        <Av name={r.clan} mono={r.clanMono} color={r.clanColor} size={16} radius={5} font={8} />
        <span>{r.clan}</span>
      </span>
    )}
  </span>
);

// film emphasis (director): a climbing row lights up enough to read at phone width
const glowBg = (g: number) => (g > 0.002 ? `rgba(105,97,255,${(0.34 * Math.min(1, g)).toFixed(3)})` : undefined);
const glowRing = (g: number) => (g > 0.002 ? `inset 3px 0 0 rgba(140,133,255,${Math.min(1, g).toFixed(3)}), 0 0 ${(24 * Math.min(1, g)).toFixed(1)}px rgba(105,97,255,${(0.45 * Math.min(1, g)).toFixed(3)})` : undefined);

export const TradersCard: React.FC<{s: PageState}> = ({s}) => {
  const {rows, slot, zaps, glow} = s.board;
  const bodyH = Y.boardsH - ROW1 - 1;
  // the slot nearest each "you" row lights its rank number, as tr.me td:first-child does
  const youSlots = rows.map((r, i) => (r.you ? slot[i] : null)).filter((v): v is number => v !== null);
  return (
    <div className="zr zr-card zr-board" style={{height: Y.boardsH}}>
      <Head title="Traders" desc="Ranked by Zaps." />
      <div className="zr-tblw">
        <div className="zr-th">
          <span className="zr-cell rk">Rank</span>
          <span className="zr-cell who">Trader</span>
          <span className="zr-cell num last">Zaps</span>
        </div>
      </div>
      <div className="zr-body" style={{top: IN, height: bodyH}}>
        {/* the "me" tint and the overtaking glow ride with their row */}
        {rows.map((r, i) => {
          const bg = r.you ? 'rgba(105,97,255,.08)' : glowBg(glow[i] ?? 0);
          if (!bg) return null;
          return <div key={'bg' + r.id} style={{position: 'absolute', left: 0, right: 0, top: slot[i] * P - 1, height: P, background: bg, boxShadow: r.you ? undefined : glowRing(glow[i] ?? 0), zIndex: (glow[i] ?? 0) > 0.002 ? 1 : 0}} />;
        })}
        {Array.from({length: BOARD.rows - 1}, (_, k) => (
          <div key={'l' + k} className="zr-line" style={{top: k * P + P - 1}} />
        ))}
        {Array.from({length: BOARD.rows}, (_, k) => {
          const me = youSlots.some((y) => Math.abs(y - k) < 0.5);
          return (
            <div key={'r' + k} className="zr-rkn" style={{top: k * P - 1, color: me ? 'var(--zr-fg)' : undefined}}>
              {k + 1}
            </div>
          );
        })}
        {rows.map((r, i) => (
          <div key={r.id} className="zr-trow" style={{top: slot[i] * P - 1}}>
            <span className="zr-cell who" style={{position: 'absolute', left: 72, right: 90, display: 'flex', alignItems: 'center', height: P}}>
              <TraderCell r={r} />
            </span>
            <span className="zr-cell num" style={{position: 'absolute', right: 24, padding: 0, lineHeight: P + 'px'}}>
              {fmtZapsWhole(Math.round(zaps[i] ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ClansCard: React.FC<{s: PageState}> = ({s}) => {
  const {rows, slot, glow} = s.clans;
  const bodyH = CLANS_H - ROW1 - 1;
  return (
    <div className="zr zr-card zr-board clans" style={{height: CLANS_H, flex: 'none'}}>
      <Head title="Top clans" desc="Ranked by volume in the race." />
      <div className="zr-tblw">
        <div className="zr-th">
          <span className="zr-cell rk">Rank</span>
          <span className="zr-cell who">Clan</span>
          <span className="zr-cell num" style={{position: 'absolute', right: 125, padding: 0}}>
            Joined
          </span>
          <span className="zr-cell num" style={{position: 'absolute', right: 24, padding: 0}}>
            Volume
          </span>
        </div>
      </div>
      <div className="zr-body" style={{top: IN, height: bodyH}}>
        {rows.map((r, i) => {
          const bg = r.yours ? 'rgba(105,97,255,.08)' : glowBg(glow[i] ?? 0);
          if (!bg) return null;
          return <div key={'bg' + r.id} style={{position: 'absolute', left: 0, right: 0, top: slot[i] * P - 1, height: P, background: bg, boxShadow: r.yours ? undefined : glowRing(glow[i] ?? 0), zIndex: (glow[i] ?? 0) > 0.002 ? 1 : 0}} />;
        })}
        {Array.from({length: BOARD.clanRows - 1}, (_, k) => (
          <div key={'l' + k} className="zr-line" style={{top: k * P + P - 1}} />
        ))}
        {Array.from({length: BOARD.clanRows}, (_, k) => {
          const me = rows.some((r, i) => r.yours && Math.abs(slot[i] - k) < 0.5);
          return (
            <div key={'r' + k} className="zr-rkn" style={{top: k * P - 1, color: me ? 'var(--zr-fg)' : undefined}}>
              {k + 1}
            </div>
          );
        })}
        {rows.map((r: ClanRow, i) => (
          <div key={r.id} className="zr-trow" style={{top: slot[i] * P - 1}}>
            <span className="zr-cell who" style={{position: 'absolute', left: 72, right: 180, display: 'flex', alignItems: 'center', height: P}}>
              <span className="zr-who">
                <Av name={r.name} mono={r.mono} color={r.color} />
                <span className="nm">{r.name}</span>
                {r.yours && <span className="zr-badge info">Your clan</span>}
              </span>
            </span>
            <span className="zr-cell num" style={{position: 'absolute', right: 125, padding: 0, lineHeight: P + 'px'}}>
              {r.joined.toLocaleString('en-US')}
            </span>
            <span className="zr-cell num" style={{position: 'absolute', right: 24, padding: 0, lineHeight: P + 'px'}}>
              {fmtUsd(r.volume)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const LOGOS: Record<string, string> = {'uniswap v3': 'ui/uniswap.webp', uniswap: 'ui/uniswap.webp', 'aave v3': 'ui/aave.webp', aave: 'ui/aave.webp'};

const ActLine: React.FC<{r: ActRow}> = ({r}) => {
  const chip =
    r.kind === 'trade'
      ? {label: 'Trade', tone: 'buy'}
      : r.kind === 'hold'
        ? {label: 'Hold', tone: 'lend'}
        : r.kind === 'lend'
          ? {label: 'Lend', tone: 'lend'}
          : {label: 'Join', tone: 'join'};
  const st =
    r.status === 'counted'
      ? {label: 'Counted', tone: 'counted'}
      : r.status === 'counts-soon'
        ? {label: 'Counts soon', tone: 'pending'}
        : {label: 'Not counted', tone: 'not'};
  const logo = r.app ? LOGOS[r.app.toLowerCase()] : undefined;
  const mono = r.app
    ? r.app
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';
  return (
    <>
      <span className={'sd ' + chip.tone}>{chip.label}</span>
      <span className="w">
        <b>{r.kind === 'join' ? 'Joined the race' : r.kind === 'hold' ? `${fmtUsd(r.usd)} held` : fmtUsd(r.usd)}</b>
        <span>
          {r.status === 'not-counted' && r.reason ? (
            <>
              {r.reason} · {r.ago}
            </>
          ) : r.app ? (
            <>
              {logo ? (
                <img className="lg" src={staticFile(logo)} />
              ) : (
                <span className="lg" style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#262b36', color: 'var(--zr-fg)', font: '600 7px/1 var(--zr-sans)'}}>
                  {mono}
                </span>
              )}
              {r.app} · {r.ago}
            </>
          ) : (
            r.ago
          )}
        </span>
      </span>
      <span className={'st ' + st.tone}>{st.label}</span>
    </>
  );
};

export const ActivityCard: React.FC<{s: PageState}> = ({s}) => {
  const {rows, enter} = s.activity;
  const top = ACT.row1Off; // card-relative
  const bottom = ACT_H - 1 - 24; // inner bottom less the card's padding
  let acc = 0;
  const items: React.ReactNode[] = [];
  rows.forEach((r, i) => {
    const e = enter[i] ?? 1;
    const pos = acc; // rows above, in pitches
    acc += e;
    // its own entrance: slides down from under the header and fades in
    const y = (pos - (1 - Math.min(1, Math.max(0, e)))) * ACT.pitch;
    const yAbs = top + y;
    if (yAbs - 1 >= bottom || e <= 0) return;
    const op = Math.min(1, Math.max(0, e));
    const rule = Math.min(1, Math.max(0, pos));
    // the clip box starts 1 px above the first row, so a row's top rule sits at its y
    items.push(
      <div key={i} style={{top: y, opacity: op, borderTopColor: `rgba(255,255,255,${(0.08 * rule).toFixed(3)})`}}>
        <ActLine r={r} />
      </div>,
    );
  });
  return (
    <div className="zr zr-card zr-activity" style={{height: ACT_H, flex: 'none', position: 'relative'}}>
      <div className="zr-hd zr-hd-row">
        <h3 className="zr-title">Your recent activity</h3>
      </div>
      <div className="zr-tr" style={{top: top - 2, height: bottom - top + 1}}>
        {items}
      </div>
    </div>
  );
};

export const Boards: React.FC<{s: PageState}> = ({s}) => (
  <div className="zr-boards" style={{left: COL.x, top: Y.boards, width: COL.w, height: Y.boardsH}}>
    <TradersCard s={s} />
    <div className="zr-side">
      <ClansCard s={s} />
      <ActivityCard s={s} />
    </div>
  </div>
);
