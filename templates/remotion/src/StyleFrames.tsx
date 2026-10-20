import React from 'react';
import {abs, Blob, El, FONT, Frame, INK, INK_A, INK_B, MUTED, PAPER} from './lib';

/*
 * Style frames: 3 to 5 stills at FINAL quality, before any animation.
 * Pick the most different screens of the board (light hook, dark set piece,
 * a number screen, the quiet hold). The user approves type sizes, colours and
 * element treatment here. Every later shot matches them.
 *
 * Render: npx remotion still src/index.ts SF01 out/SF01.png --frame=0
 * Check each at full size and scaled to 390px wide.
 *
 * The two frames below are layout patterns from the example film with neutral
 * words. Replace the words, elements (E01...) and positions with your board.
 */

// Pattern 1 · hook on a light ground: two-size headline, one hero element, one
// mid element, two soft shapes. Full but calm: the eye lands on the big word.
export const SF01: React.FC = () => (
  <Frame bg={PAPER}>
    <Blob x={210} y={170} r={150} color={INK_A} rot={-20} op={0.9} />
    <Blob x={1700} y={960} r={90} color={INK_B} second={INK_A} rot={30} />
    <El id="E02" x={1560} y={760} w={330} rot={-9} />
    <div style={abs({left: 160, top: 300, fontFamily: FONT.display, fontWeight: 700, color: INK, lineHeight: 0.92, letterSpacing: '-0.02em'})}>
      <div style={{fontSize: 150}}>SMALL LINE</div>
      <div style={{fontSize: 330}}>BIG.</div>
    </div>
    <El id="E01" x={1560} y={150} w={760} rot={12} />
  </Frame>
);

// Pattern 2 · a number as type: wide heavy word half drained to an outline, the
// claim under it, the source in small mono. The chart is gone; the number is the picture.
const WORD: React.CSSProperties = {fontFamily: FONT.sans, fontWeight: 900, fontStretch: '125%', fontSize: 280, lineHeight: 1, letterSpacing: '-0.02em'};
export const SF02: React.FC = () => (
  <Frame bg={PAPER}>
    <Blob x={1640} y={210} r={120} color={INK_B} second={INK_A} rot={10} op={0.85} />
    <El id="E03" x={250} y={300} w={330} rot={-14} />
    <div style={abs({left: 0, right: 0, top: 360, textAlign: 'center'})}>
      <div style={{...WORD, color: INK_A, opacity: 0.22}}>WORD</div>
      <div style={{...WORD, color: INK, position: 'absolute', inset: 0, clipPath: 'inset(57% 0 0 0)'}}>WORD</div>
    </div>
    <div style={abs({left: 0, right: 0, top: 735, textAlign: 'center', fontFamily: FONT.display, fontWeight: 700, fontSize: 76, color: INK})}>
      58% of it wasn’t real.
    </div>
    <div style={abs({left: 0, right: 0, top: 840, textAlign: 'center', fontFamily: FONT.mono, fontSize: 24, color: MUTED})}>
      source · scope · date
    </div>
  </Frame>
);

// Pattern 3 · the quiet hold: one line pair, one small figure, a lot of air. Nothing blurred.
export const SF03: React.FC = () => (
  <Frame bg={PAPER}>
    <div style={abs({left: 200, top: 330, fontFamily: FONT.display, fontWeight: 400, fontSize: 132, lineHeight: 1.12, color: INK, letterSpacing: '-0.015em'})}>
      <div>the first line.</div>
      <div style={{fontStyle: 'italic', color: INK_A}}>the turn.</div>
    </div>
    <El id="E04" x={1600} y={640} w={190} />
  </Frame>
);
