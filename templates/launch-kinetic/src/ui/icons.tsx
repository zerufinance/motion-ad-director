// Icons as the app draws them: lucide geometry (from zaps-demo's lucide-react) and
// components/zeth/icons.tsx. Stroke widths as in the app.
import React from 'react';

type P = {size?: number; sw?: number; style?: React.CSSProperties; className?: string};
const Lu: React.FC<P & {children: React.ReactNode; fill?: string}> = ({size, sw = 1.75, style, className, children, fill = 'none'}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={style} className={className}>
    {children}
  </svg>
);

export const IHome = (p: P) => (
  <Lu {...p}>
    <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Lu>
);
export const IActivity = (p: P & {paint?: string}) => (
  <svg viewBox="0 0 24 24" width={p.size} height={p.size} fill="none" stroke={p.paint ?? 'currentColor'} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
  </svg>
);
export const IMegaphone = (p: P) => (
  <Lu {...p}>
    <path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" />
    <path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14" />
    <path d="M8 6v8" />
  </Lu>
);
export const ITrophy = (p: P) => (
  <Lu {...p}>
    <path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978" />
    <path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978" />
    <path d="M18 9h1.5a1 1 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" />
    <path d="M6 9H4.5a1 1 0 0 1 0-5H6" />
  </Lu>
);
export const IUsers = (p: P) => (
  <Lu {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <path d="M16 3.128a4 4 0 0 1 0 7.744" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <circle cx="9" cy="7" r="4" />
  </Lu>
);
export const ICoins = (p: P) => (
  <Lu {...p}>
    <path d="M13.744 17.736a6 6 0 1 1-7.48-7.48" />
    <path d="M15 6h1v4" />
    <path d="m6.134 14.768.866-.5 2 3.464" />
    <circle cx="16" cy="8" r="6" />
  </Lu>
);
export const IUserRound = (p: P) => (
  <Lu {...p}>
    <path d="M17.925 20.056a6 6 0 0 0-11.851.001" />
    <circle cx="12" cy="11" r="4" />
    <circle cx="12" cy="12" r="10" />
  </Lu>
);
export const IUserPlus = (p: P) => (
  <Lu {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="19" x2="19" y1="8" y2="14" />
    <line x1="22" x2="16" y1="11" y2="11" />
  </Lu>
);
export const IBug = (p: P) => (
  <Lu {...p}>
    <path d="M12 20v-9" />
    <path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" />
    <path d="M14.12 3.88 16 2" />
    <path d="M21 21a4 4 0 0 0-3.81-4" />
    <path d="M21 5a4 4 0 0 1-3.55 3.97" />
    <path d="M22 13h-4" />
    <path d="M3 21a4 4 0 0 1 3.81-4" />
    <path d="M3 5a4 4 0 0 0 3.55 3.97" />
    <path d="M6 13H2" />
    <path d="m8 2 1.88 1.88" />
    <path d="M9 7.13V6a3 3 0 1 1 6 0v1.13" />
  </Lu>
);
export const IMessages = (p: P) => (
  <Lu {...p}>
    <path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    <path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" />
  </Lu>
);
export const IBook = (p: P) => (
  <Lu {...p}>
    <path d="M12 7v14" />
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
  </Lu>
);
export const IPanelClose = (p: P) => (
  <Lu {...p}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M9 3v18" />
    <path d="m16 15-3-3 3-3" />
  </Lu>
);
export const ISearch = (p: P) => (
  <Lu {...p} sw={2}>
    <path d="m21 21-4.34-4.34" />
    <circle cx="11" cy="11" r="8" />
  </Lu>
);
export const IHelp = (p: P) => (
  <Lu {...p} sw={2}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </Lu>
);
export const IBell = (p: P) => (
  <Lu {...p}>
    <path d="M10.268 21a2 2 0 0 0 3.464 0" />
    <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
  </Lu>
);
export const IX = (p: P) => (
  <Lu {...p} sw={2}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Lu>
);
/** lucide "radio", split as live-marker.tsx does; arcs dimmed by the pulse. */
export const IBroadcast: React.FC<{size: number; inner: number; outer: number}> = ({size, inner, outer}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <g opacity={inner}>
      <path d="M16.247 7.761a6 6 0 0 1 0 8.478" />
      <path d="M7.753 16.239a6 6 0 0 1 0-8.478" />
    </g>
    <g opacity={outer}>
      <path d="M19.075 4.933a10 10 0 0 1 0 14.134" />
      <path d="M4.925 19.067a10 10 0 0 1 0-14.134" />
    </g>
  </svg>
);

// components/zeth/icons.tsx
const line = {fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
export const BackIcon = () => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={2}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const InfoIcon = () => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={1.7}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);
export const DocIcon = () => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={1.7}>
    <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);
export const ExternalIcon = ({className}: {className?: string}) => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={1.7} className={className}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const EthIcon = () => (
  <svg viewBox="0 0 24 24">
    <path fill="#c9c6ff" d="M12 2 5.5 12.3 12 16l6.5-3.7z" />
    <path fill="#8f8aff" d="M12 17.3 5.5 13.6 12 22l6.5-8.4z" />
  </svg>
);
/** race-hero.tsx CheckLu */
export const CheckLu = () => (
  <Lu>
    <path d="M20 6 9 17l-5-5" />
  </Lu>
);
/** race-hero.tsx TelegramLogo */
export const TelegramLogo = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M21.8 4.3 2.9 11.6c-.9.35-.88 1.63.02 1.96l4.7 1.72 1.8 5.5c.23.7 1.12.9 1.63.36l2.6-2.72 4.75 3.5c.63.46 1.53.12 1.7-.65l3.3-15.3c.18-.83-.64-1.5-1.4-1.2zM8.9 14.1l9.1-5.6-7.4 6.9-.3 3.3-1.4-4.6z" />
  </svg>
);
/** race-hero.tsx PHASE_ICONS */
export const PHASE_ICONS: React.ReactNode[] = [
  <Lu key="v">
    <path d="m9 12 2 2 4-4" />
    <path d="M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H5z" />
    <path d="M22 19H2" />
  </Lu>,
  <Lu key="r">
    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
  </Lu>,
  <Lu key="a">
    <path d="m14 13-7.5 7.5a2.12 2.12 0 0 1-3-3L11 10" />
    <path d="m16 16 6-6" />
    <path d="m8 8 6-6" />
    <path d="m9 7 8 8" />
    <path d="m21 11-8-8" />
  </Lu>,
  <Lu key="t">
    <path d="M22 7 13.5 15.5 8.5 10.5 2 17" />
    <path d="M16 7h6v6" />
  </Lu>,
  <Lu key="s">
    <path d="M14.5 12.5 6.6 20.4a1 1 0 1 1-3-3l7.9-7.9" />
    <path d="M15.7 4.3A12.5 12.5 0 0 0 5.5 3a1 1 0 0 0 .1 1.7 22 22 0 0 1 6.3 3.4" />
    <path d="M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z" />
    <path d="M19.7 8.3a12.5 12.5 0 0 1 1.4 10.2 1 1 0 0 1-1.8-.1 22 22 0 0 0-3.4-6.3" />
  </Lu>,
];

/** The production logo bolt (nav-parts.tsx ZapsMark). */
export const LOGO_BOLT = 'M13.6 1.5 4.2 13.4h6.1L9.1 22.5l9.7-12.6h-6.2l1-8.4Z';
/** The zap glyph (race/shared.tsx ZapGlyph, nav-parts ZAP_PATH). */
export const ZAP_PATH =
  'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z';
export const ZapGlyph = () => (
  <span className="zr-z">
    <svg viewBox="0 0 24 24">
      <path d={ZAP_PATH} />
    </svg>
  </span>
);

/** nav-parts.tsx ZAP_PATH: the bolt of ZapAmount and the top-bar balance, viewBox "5.6 2.5 10.8 19". */
export const AMOUNT_BOLT = 'M13.2 2.5 5.6 13.4h4.9l-1.7 8.1 7.6-10.9h-4.9l1.7-8.1Z';
