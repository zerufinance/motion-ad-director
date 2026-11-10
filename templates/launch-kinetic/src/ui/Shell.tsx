// The app shell around the page: the 236 px sidebar (components/patterns/shell/sidebar.tsx)
// and the 64 px top bar (components/patterns/topbar/top-bar.tsx), signed in as the mock's
// racer. Fixed: they never scroll.
import React from 'react';
import {
  AMOUNT_BOLT,
  IActivity,
  IBell,
  IBook,
  IBroadcast,
  IBug,
  ICoins,
  IHelp,
  IHome,
  IMegaphone,
  IMessages,
  IPanelClose,
  ISearch,
  ITrophy,
  IUserPlus,
  IUserRound,
  IUsers,
  IX,
  LOGO_BOLT,
} from './icons';

/** live-marker.tsx: two arc pairs light in turn over 2.6 s (keyframes 0.35 → 1 → 0.35). */
function arc(t: number, start: number): number {
  const p = (((t % 2.6) + 2.6) % 2.6) / 2.6;
  const k: [number, number][] = [
    [0, 0.35],
    [start, 0.35],
    [start + 0.08, 1],
    [start + 0.3, 1],
    [Math.min(start + 0.5, 1), 0.35],
    [1, 0.35],
  ];
  for (let i = 1; i < k.length; i++) {
    if (p <= k[i][0]) {
      const [a, va] = k[i - 1];
      const [b, vb] = k[i];
      const u = b > a ? (p - a) / (b - a) : 1;
      const e = 1 - (1 - u) * (1 - u); // ease-out
      return va + (vb - va) * e;
    }
  }
  return 0.35;
}

const Live: React.FC<{t: number}> = ({t}) => (
  <span className="sb-live">
    <IBroadcast size={14} inner={arc(t, 0.1)} outer={arc(t, 0.22)} />
    <span>Live</span>
  </span>
);

const NAV_GRAD = 'url(#zv-nav-grad)';

export const Sidebar: React.FC<{t: number}> = ({t}) => (
  <aside className="sb">
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="zv-nav-grad" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0" stopColor="#6961ff" />
          <stop offset="1" stopColor="#352eff" />
        </linearGradient>
      </defs>
    </svg>
    <div className="sb-in">
      <div className="sb-logo">
        <span className="sb-mark">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={LOGO_BOLT} />
          </svg>
        </span>
        <span className="sb-word">ZAPS</span>
        <span className="sb-tog">
          <IPanelClose />
        </span>
      </div>
      <nav className="sb-nav">
        <div className="sb-gl">Network</div>
        <div className="sb-row">
          <span className="ic">
            <IHome />
          </span>
          <span className="lb">Home</span>
        </div>
        <div className="sb-row on">
          <span className="ic">
            <IActivity paint={NAV_GRAD} size={18} />
          </span>
          <span className="lb">Activity Markets</span>
          <Live t={t} />
        </div>
        <div className="sb-row">
          <span className="ic">
            <IMegaphone />
          </span>
          <span className="lb">Campaigns</span>
          <Live t={t} />
        </div>
        <div className="sb-row">
          <span className="ic">
            <ITrophy />
          </span>
          <span className="lb">Hall of Fame</span>
        </div>
        <div className="sb-row">
          <span className="ic">
            <IUsers />
          </span>
          <span className="lb">Clans</span>
        </div>
        <div className="sb-row">
          <span className="ic">
            <ICoins />
          </span>
          <span className="lb">Tokens</span>
        </div>
        <div style={{height: 16}} />
        <div className="sb-gl">You</div>
        <div className="sb-row">
          <span className="ic">
            <IUserRound />
          </span>
          <span className="lb">Profile</span>
        </div>
        <div className="sb-row">
          <span className="ic">
            <IUserPlus />
          </span>
          <span className="lb">Referrals</span>
        </div>
      </nav>
      <div className="sb-foot">
        <div className="sb-frow bug">
          <IBug />
          <span style={{whiteSpace: 'nowrap'}}>
            Found a bug?{' '}
            <span className="ln">
              Earn up to{' '}
              <span className="sb-zap">
                <svg viewBox="5.6 2.5 10.8 19" fill="currentColor">
                  <path d={AMOUNT_BOLT} />
                </svg>
                1,000
              </span>
            </span>
          </span>
        </div>
        <div className="sb-frow">
          <IMessages />
          <span>Track your feedback</span>
        </div>
        <div className="sb-frow">
          <IBook />
          <span>Docs</span>
          <span style={{fontSize: 11}}>↗</span>
        </div>
        <div className="sb-frow">
          <span className="sb-dot">
            <i />
          </span>
          <span>Online</span>
          <span className="sb-ver">v0.1.0</span>
        </div>
      </div>
    </div>
  </aside>
);

/** Robinhood Chain's mark, drawn small: a green feather on its 14 px disc. */
const RobinhoodMark = () => (
  <svg viewBox="0 0 14 14" width="14" height="14">
    <path d="M10.6 1.6c-3.6.6-6 3.3-6.9 7.4l-.7 3.2 1 .2.6-2.6c1.7-.2 3.2-1 4.3-2.4-.9.1-1.8 0-2.5-.3 1.4-.3 2.6-1 3.4-2.1.5-.9.8-2.1.8-3.4z" fill="#00c805" />
  </svg>
);

export const TopBar: React.FC = () => (
  <header className="tb">
    <div className="tb-left">
      <div className="tb-search">
        <ISearch />
        <span className="lbl">Search creators and clans…</span>
        <span className="tb-kbd">Ctrl</span>
        <span className="tb-kbd">K</span>
      </div>
      <span className="tb-how">
        <IHelp />
        How it works
      </span>
    </div>
    <div className="tb-right">
      <span className="tb-rh">
        <RobinhoodMark />
        Mint on Robinhood Chain
        <span className="x">
          <IX />
        </span>
      </span>
      <span className="tb-bal">
        <svg viewBox="5.6 2.5 10.8 19" fill="currentColor">
          <path d={AMOUNT_BOLT} />
        </svg>
        100
      </span>
      <span className="tb-chip">EN</span>
      <span className="tb-bell">
        <IBell />
        <b>1</b>
      </span>
      <span style={{display: 'inline-flex', width: 36, height: 36, alignItems: 'center', justifyContent: 'center'}}>
        <span className="tb-av">ZD</span>
      </span>
    </div>
  </header>
);
