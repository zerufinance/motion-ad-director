// Types, number formats and the sample state for the rebuilt zETH race page.
// Formats are copied from zaps-demo lib/zeth/race.ts, supply-card.tsx and race/logic.ts.

export type Rect = {x: number; y: number; w: number; h: number};

export type BoardRow = {id: string; name: string; mono?: string; color?: string; clan?: string; clanMono?: string; clanColor?: string; you?: boolean};
export type ClanRow = {id: string; name: string; mono: string; color: string; joined: number; volume: number; yours?: boolean};
export type ActRow = {
  kind: 'trade' | 'hold' | 'lend' | 'join';
  usd: number;
  app?: string;
  ago: string;
  status: 'counted' | 'counts-soon' | 'not-counted';
  reason?: string;
};
export type PageState = {
  t: number;
  supply: number;
  start: number;
  burnedToday: number;
  perHour: number;
  board: {rows: BoardRow[]; slot: number[]; zaps: number[]; glow: number[]};
  clans: {rows: ClanRow[]; slot: number[]; glow: number[]};
  activity: {rows: ActRow[]; enter: number[]};
  yourDay: {zaps: number; today: number; todayBar: number};
  market: {inRace: number; joinedToday: number; activeToday: number; txToday: number};
  rank: number;
  rankOf: number;
  /** The big supply number's opacity (the director flies a copy of it). Default 1. */
  supplyNumOpacity?: number;
  /** 0..1, how hard the jar burns (the app's heat). Default 0.12, the mock's pace. */
  heat?: number;
};

// ---------------------------------------------------------------- formats
/** "223,617,710": supply-card.tsx fmtSupply. */
export const fmtSupply = (n: number) => Math.max(0, Math.round(n)).toLocaleString('en-US');
/** "511.0M": lib/zeth/race.ts fmtZeth. */
export function fmtZeth(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return Math.round(n).toLocaleString('en-US');
}
/** "$1,887": lib/zeth/race.ts fmtUsd. */
export function fmtUsd(n: number): string {
  if (!Number.isFinite(n)) return '$0';
  const r = Math.round(n);
  return `${r < 0 ? '-' : ''}$${Math.abs(r).toLocaleString('en-US')}`;
}
/** lib/zeth/race.ts fmtZaps. */
export function fmtZaps(n: number): string {
  if (!Number.isFinite(n) || n === 0) return '0';
  const a = Math.abs(n);
  if (a < 0.05) return n < 0 ? '-<0.1' : '<0.1';
  if (a < 100) return (Math.round(n * 10) / 10).toFixed(1);
  return Math.round(n).toLocaleString('en-US');
}
/** race/logic.ts fmtZapsWhole. */
export const fmtZapsWhole = (n: number) =>
  Number.isFinite(n) && Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n).toLocaleString('en-US') : fmtZaps(n);

/** race/logic.ts initials and hue: the monogram fallback. */
export function initials(handle: string | null): string {
  if (!handle) return '';
  return handle.replace(/^@/, '').replace(/^0x/i, '').slice(0, 2).toUpperCase();
}
export function hue(handle: string | null): number {
  let x = 0;
  for (const ch of handle ?? '') x = (x * 31 + ch.charCodeAt(0)) % 360;
  return x;
}
/** The app's avatar disc colour: hsl(var(--h) 45% 32%). */
export const avatarColor = (name: string) => `hsl(${hue(name)} 45% 32%)`;

// ---------------------------------------------------------------- sample (zeth-a5 v2 mock, case 1C2)
const clan = (name: string) => ({clan: name, clanMono: initials(name), clanColor: avatarColor(name)});
const CL = {
  carlisle: clan('carlisle'),
  emad: clan('0xemad.base.eth'),
  aslam: clan('Aslam Jutt'),
  afaee: clan('7afaee 🇦🇪'),
  absup: clan('ABsUP ORG'),
  tea: clan('TEA'),
  nico: clan('Nico'),
};
const row = (id: string, name: string, c?: keyof typeof CL, you = false): BoardRow => ({id, name, ...(c ? CL[c] : {}), ...(you ? {you} : {})});

export const SAMPLE_BOARD: {row: BoardRow; zaps: number}[] = [
  {row: row('hyperager', 'HyperAger', 'carlisle'), zaps: 25410},
  {row: row('sigma', 'SigmaEngineIO', 'emad'), zaps: 5502},
  {row: row('w1', '0x1a2b…9f3c'), zaps: 4490},
  {row: row('fei', '0x_Fei', 'aslam'), zaps: 3593},
  {row: row('hakka', 'hakka_nft', 'afaee'), zaps: 2501},
  {row: row('w2', '0x7c4e…21ad'), zaps: 2449},
  {row: row('marcismus', 'marcismus', 'absup'), zaps: 1823},
  {row: row('vanquan', 'Vanquan_titans', 'carlisle'), zaps: 1722},
  {row: row('nox', 'NoxAeris'), zaps: 1691},
  {row: row('fortknox', '_Fort_Knox', 'tea'), zaps: 1598},
  {row: row('kaito', 'kaito_eth', 'aslam'), zaps: 1518},
  {row: row('defidad', 'defi_dad'), zaps: 1422},
  {row: row('mira', '0xmira', 'nico'), zaps: 1326},
  {row: row('you', 'zeth_demo', 'emad', true), zaps: 1241},
  {row: row('lenderjoe', 'lenderjoe', 'absup'), zaps: 1231},
  {row: row('basedanon', 'basedanon'), zaps: 1135},
  {row: row('w3', '0xb93f…e07a', 'emad'), zaps: 1039},
  {row: row('yieldnerd', 'yieldnerd', 'tea'), zaps: 943},
  {row: row('swapsmith', 'swapsmith'), zaps: 847},
  {row: row('w4', '0x4d18…c3f2', 'afaee'), zaps: 751},
];

const clanRow = (id: string, name: string, joined: number, volume: number, yours = false): ClanRow => ({
  id, name, mono: initials(name), color: avatarColor(name), joined, volume, ...(yours ? {yours} : {}),
});
export const SAMPLE_CLANS: ClanRow[] = [
  clanRow('carlisle', 'carlisle', 14, 182400),
  clanRow('emad', '0xemad.base.eth', 11, 96350, true),
  clanRow('tea', 'TEA', 9, 61200),
  clanRow('aslam', 'Aslam Jutt', 7, 40880),
  clanRow('afaee', '7afaee 🇦🇪', 6, 22150),
  clanRow('nico', 'Nico', 4, 9800),
  clanRow('absup', 'ABsUP ORG', 3, 4300),
];

export const SAMPLE_ACTIVITY: ActRow[] = [
  {kind: 'trade', usd: 2400, app: 'Uniswap V3', ago: 'Just now', status: 'counts-soon'},
  {kind: 'hold', usd: 5000, ago: '6m ago', status: 'counted'},
  {kind: 'trade', usd: 800, ago: '14m ago', status: 'not-counted', reason: 'Wash trade'},
  {kind: 'lend', usd: 2000, app: 'Aave V3', ago: '25m ago', status: 'counted'},
  {kind: 'trade', usd: 1200, app: 'Uniswap V3', ago: '38m ago', status: 'counted'},
  {kind: 'join', usd: 0, ago: '52m ago', status: 'counted'},
  {kind: 'trade', usd: 650, app: 'Uniswap V3', ago: '58m ago', status: 'counted'},
];

export const SAMPLE: PageState = {
  t: 0,
  supply: 223_599_412,
  start: 1_000_000_000,
  burnedToday: 25_100_000,
  perHour: 1_465_704,
  board: {
    rows: SAMPLE_BOARD.map((b) => b.row),
    slot: SAMPLE_BOARD.map((_, i) => i),
    zaps: SAMPLE_BOARD.map((b) => b.zaps),
    glow: SAMPLE_BOARD.map(() => 0),
  },
  clans: {rows: SAMPLE_CLANS, slot: SAMPLE_CLANS.map((_, i) => i), glow: SAMPLE_CLANS.map(() => 0)},
  activity: {rows: SAMPLE_ACTIVITY, enter: SAMPLE_ACTIVITY.map(() => 1)},
  yourDay: {zaps: 1241.2, today: 0.6, todayBar: 1},
  market: {inRace: 378, joinedToday: 52, activeToday: 33, txToday: 14},
  rank: 14,
  rankOf: 378,
  supplyNumOpacity: 1,
  heat: 0.12,
};

/** The day bars of the mock (1C2): 15 days before the race (yellow), then the race days, Today last.
 *  pct as the app computes it (pctOf / dayBars), tone as BarView.tone. */
export const DAY_BARS: {pct: number; tone: 'pre' | 'empty' | 'past' | 'today'; start?: boolean}[] = (() => {
  const pre = [0, 40, 120, 0, 60, 210, 90, 0, 30, 150, 80, 0, 200, 140, 120];
  const max = 210;
  const out: {pct: number; tone: 'pre' | 'empty' | 'past' | 'today'; start?: boolean}[] = pre.map((z) =>
    z <= 0 ? {pct: 0, tone: 'empty' as const} : {pct: Math.max(4, (z / max) * 100), tone: 'pre' as const},
  );
  const race = [0.069, 0.108, 0, 0.1615];
  race.forEach((z, i) => out.push({pct: z <= 0 ? 4 : Math.max(4, (z / 0.6) * 100), tone: 'past', start: i === 0}));
  out.push({pct: 100, tone: 'today'});
  return out;
})();
