// Page geometry in css px. x from the viewport's left, y from the top of the document
// (viewport y = page y - scroll). Measured on the real page (1C2.png, 1440 wide) and
// built by construction here: every section sits at its measured y.
import type {Rect} from './data';
import {jarSurfaceY} from './Jar';

export const VIEW = {w: 1440, h: 900, side: 236, top: 64};

/** The page column: .zx is max 1180 wide, centred in the 1204 px main column, 32 px padding. */
export const COL = {x: 280, w: 1116};
export const Y = {
  crumb: 92,
  hero: 117,
  heroH: 670,
  hlinks: 793,
  supply: 849,
  supplyH: 580,
  boards: 1461,
  boardsH: 1024,
};
/** Inside the supply card (page y). */
export const SUP = {
  glW: 640, // the jar half, border-right included
  label: 882,
  num: 914,
  numH: 52,
  jar: 1056,
  jarH: 292,
  note: 1364,
  innerX: 313,
  innerW: 575,
  dayX: 921,
  dayW: 475,
};
export const BOARD = {
  w: 546,
  rightX: 850,
  row1: 1605,
  pitch: 44,
  rows: 20,
  clanRows: 7,
};
export const CLANS_H = 144 + BOARD.clanRows * BOARD.pitch; // 452: header + 7 rows, both borders
export const ACT = {
  y: Y.boards + CLANS_H + 24,
  row1Off: 69, // card top to the first row
  pitch: 63,
};
export const ACT_H = Y.boards + Y.boardsH - ACT.y;

/** Width of the SAMPLE supply number "223,599,412" in Zodiak 600 52px, -0.02em, measured in render. */
export const SUPPLY_NUM_W = 296;

export const PAGE_H = Y.boards + Y.boardsH + 80;

const jarRect: Rect = {x: SUP.innerX, y: SUP.jar, w: SUP.innerW, h: SUP.jarH};

export const LAYOUT = {
  hero: {x: COL.x, y: Y.hero, w: COL.w, h: Y.heroH} as Rect,
  racePanel: {x: COL.x + COL.w - 340, y: 143, w: 340, h: 326} as Rect,
  stepper: {x: 646, y: 563, w: 750, h: 197} as Rect,
  supplyCard: {x: COL.x, y: Y.supply, w: COL.w, h: Y.supplyH} as Rect,
  supplyNum: {x: SUP.innerX + 3, y: SUP.num, w: SUPPLY_NUM_W, h: SUP.numH} as Rect,
  jar: jarRect,
  jarLevel: (supply: number, start = 1_000_000_000) => jarRect.y + jarSurfaceY(jarRect.w, jarRect.h, supply / start),
  yourDay: {x: SUP.dayX, y: Y.supply + 1, w: SUP.dayW, h: Y.supplyH - 2} as Rect,
  yourDayZaps: {x: 945, y: 912, w: 82, h: 36} as Rect,
  dayBars: {x: 945, y: 1140, w: 426, h: 92} as Rect,
  marketToday: {x: 945, y: 1320, w: 426, h: 84} as Rect,
  board: {x: COL.x, y: Y.boards, w: BOARD.w, h: Y.boardsH} as Rect,
  boardRow1Y: BOARD.row1,
  boardPitch: BOARD.pitch,
  clans: {x: BOARD.rightX, y: Y.boards, w: BOARD.w, h: CLANS_H} as Rect,
  clansRow1Y: BOARD.row1,
  clansPitch: BOARD.pitch,
  activity: {x: BOARD.rightX, y: ACT.y, w: BOARD.w, h: ACT_H} as Rect,
  activityRow1Y: ACT.y + ACT.row1Off,
  activityPitch: ACT.pitch,
};
