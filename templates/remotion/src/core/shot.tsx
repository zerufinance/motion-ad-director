// Shot scaffolding shared by every shot file: the shot's global offset (so C9
// hovers keep their phase across cuts), the ground, fonts and grain defs.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import SHOTS from '../SHOTS.json';
import {Fonts, GrainDefs} from '../lib';

export type ShotDef = {id: string; name: string; start: number; end: number};
export const SHOT_LIST: ShotDef[] = SHOTS as ShotDef[];
export const shotDef = (id: string): ShotDef => {
  const s = SHOT_LIST.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown shot ${id}`);
  return s;
};
export const shotLength = (id: string): number => shotDef(id).end - shotDef(id).start;

const ShotContext = createContext<{id: string; start: number}>({id: '', start: 0});

/** Gives the subtree its shot's global start frame. Master and the per-shot
 *  compositions both wrap shots in it, so useGlobalFrame() is the same in both. */
export const ShotProvider: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => (
  <ShotContext.Provider value={{id, start: shotDef(id).start}}>{children}</ShotContext.Provider>
);

/** Global film frame = shot start + local frame. Use it for C9 hover phases. */
export const useGlobalFrame = (): number => useCurrentFrame() + useContext(ShotContext).start;
/** The current shot's global start frame. */
export const useShotStart = (): number => useContext(ShotContext).start;

/** A13 colour flip as a lookup: groundAt(f, [[0, OFF], [30, INK]]) → the colour of
 *  the last entry whose frame ≤ f. Hard cut, 0 frames. */
export const groundAt = (frame: number, table: Array<[number, string]>): string => {
  let c = table[0][1];
  for (const [f, col] of table) if (frame >= f) c = col;
  return c;
};

/** Every shot's root: flat ground (never textured), fonts, the riso grain filter
 *  (id "riso", reseeds on twos), overflow hidden. `bg` may be a colour or a
 *  [frame, colour] table for A13 flips. */
export const ShotFrame: React.FC<{bg: string | Array<[number, string]>; children: React.ReactNode}> = ({bg, children}) => {
  const frame = useCurrentFrame();
  const color = typeof bg === 'string' ? bg : groundAt(frame, bg);
  return (
    <AbsoluteFill style={{background: color, overflow: 'hidden'}}>
      <Fonts />
      <GrainDefs />
      {children}
    </AbsoluteFill>
  );
};
