// The supply card (supply-card.tsx) with "Your day" on its right (race/your-day.tsx).
// Stripped for the film: every date label under the day bars (only "Today" stays),
// "11.0 yesterday", and "Best day: 1 Nov, 0.6 Zaps".
import React from 'react';
import {COL, SUP, Y} from './layout';
import {DAY_BARS, fmtSupply, fmtUsd, fmtZaps, fmtZapsWhole, fmtZeth, type PageState} from './data';
import {Jar} from './Jar';
import {SERIF} from './css';
import {pulse} from './Hero';

/** The big supply number's type, for the director's flying copy. */
export const SUPPLY_NUM_STYLE: React.CSSProperties = {
  fontFamily: SERIF,
  fontWeight: 600,
  fontSize: 52,
  lineHeight: '52px',
  letterSpacing: '-0.02em',
  color: '#eef0f4',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  WebkitFontSmoothing: 'antialiased',
};

/** The mock's "before the race" zaps: the rest of the total is race zaps. */
const PAST_ZAPS = 1240;
/** A bar column's drawable height: 70 px of column less the 13 px label and the 6 px gap (flex-shrink clamps every bar there). */
const BAR_MAX = 51;
const BAR_COL = 70;

const DayBars: React.FC<{todayBar: number}> = ({todayBar}) => (
  <div className="zr-bars">
    {DAY_BARS.map((b, i) => {
      const today = b.tone === 'today';
      const h = today ? Math.max(0, todayBar) * BAR_MAX : Math.min(BAR_MAX, (b.pct / 100) * BAR_COL);
      return (
        <div key={i} className={b.tone + (b.start ? ' start' : '')}>
          {today && <em>Best {fmtZaps(0.6)}</em>}
          <i style={{height: b.tone === 'empty' ? 2 : h}} />
          <span className={today ? undefined : 'h'}>{today ? 'Today' : 'd'}</span>
        </div>
      );
    })}
  </div>
);

const YourDay: React.FC<{s: PageState}> = ({s}) => {
  const race = Math.max(0, s.yourDay.zaps - PAST_ZAPS);
  return (
    <div className="zr zr-day">
      <div className="zr-dayhd">
        <span className="zr-eb">Your day</span>
        <span className="zr-badge ok">Live</span>
      </div>
      <div className="zr-today">
        <b>{fmtZapsWhole(Math.round(s.yourDay.zaps))}</b>
        <span>Your Zaps</span>
      </div>
      <div className="zr-split">
        <span>
          <i className="pre" />
          {fmtZapsWhole(PAST_ZAPS)} before the race
        </span>
        <span>
          <i className="race" />
          {fmtZaps(race)} in the race
        </span>
      </div>
      <div className="zr-sub">
        <span className={s.yourDay.today > 0 ? 'zt' : undefined}>{fmtZaps(s.yourDay.today)} today</span>
      </div>
      <div className="zr-stats">
        <div>
          <span>Transactions today</span>
          <b>3</b>
        </div>
        <div>
          <span>Volume today</span>
          <b>{fmtUsd(4200)}</b>
        </div>
        <div>
          <span>Rank</span>
          <b className="up">▲ 3</b>
        </div>
      </div>
      <DayBars todayBar={s.yourDay.todayBar} />
      <div className="zr-key">
        <span>
          <i className="pre" />
          Before the race
        </span>
        <span>
          <i className="race" />
          Race days
        </span>
      </div>
      <div className="zr-sep">The market today</div>
      <div className="zr-stats four">
        <div>
          <span>In the race</span>
          <b>{s.market.inRace.toLocaleString('en-US')}</b>
        </div>
        <div>
          <span>Joined today</span>
          <b>{s.market.joinedToday.toLocaleString('en-US')}</b>
        </div>
        <div>
          <span>Active today</span>
          <b>{s.market.activeToday.toLocaleString('en-US')}</b>
        </div>
        <div>
          <span>Transactions today</span>
          <b>{s.market.txToday.toLocaleString('en-US')}</b>
        </div>
      </div>
    </div>
  );
};

export const SupplyCard: React.FC<{s: PageState}> = ({s}) => {
  const startWords = s.start >= 1e9 ? `${s.start / 1e9 === 1 ? '1' : +(s.start / 1e9).toFixed(1)} billion` : fmtZeth(s.start);
  return (
    <div className="zr zr-card zr-pool" style={{left: COL.x, top: Y.supply, width: COL.w, height: Y.supplyH}}>
      <div className="gl zr-sup">
        <div className="zr-sup-main">
          <span className="k">zETH supply</span>
          <div className="zr-sup-n">
            <b style={{opacity: s.supplyNumOpacity ?? 1}}>{fmtSupply(s.supply)}</b>
          </div>
          <div className="zr-sup-of">
            zETH left of the <b>{startWords}</b> supply
          </div>
          <div className="zr-sup-meta">
            <span className="zr-sup-chip">−{fmtZeth(s.burnedToday)} burned today</span>
            <span className="zr-sup-rate">
              <i style={{opacity: pulse(s.t, 1.4, 0.25)}} />
              Burning about {fmtZeth(s.perHour)} an hour
            </span>
          </div>
        </div>
        <div className="zr-leak" style={{height: SUP.jarH}}>
          <Jar w={SUP.innerW} h={SUP.jarH} supply={s.supply} start={s.start} t={s.t} heat={s.heat ?? 0.12} />
        </div>
        <p>Every trader who joins and every transaction on Ethereum burns zETH.</p>
      </div>
      <div className="rt">
        <YourDay s={s} />
      </div>
    </div>
  );
};
