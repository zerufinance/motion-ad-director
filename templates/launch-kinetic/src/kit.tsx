// Shared drawing kit: palette, fonts, grain, riso shapes, shutter blur, the phone.
import React from 'react';
import {continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from './curves';

export const INK = '#0E1116';
export const OFF = '#EEF0F4';
export const IND = '#6961FF';
export const BLUE = '#352EFF';
export const YEL = '#F4FF1E';
export const MUTED = '#9AA3B2';
export const ORANGE = '#FF6940';

export const FONT = {
  display: "'Zodiak', Georgia, serif",
  sans: "'Mona VF', Helvetica, Arial, sans-serif",
  mono: "'Monaspace Neon', Menlo, monospace",
};
// lucide Zap (the glyph on the Total Zaps card), 24 viewBox
export const LUCIDE_ZAP =
  'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z';
// production logo bolt (zaps-demo components/patterns/nav-parts.tsx ZapsMark), 24 viewBox
export const LOGO_BOLT = 'M13.6 1.5 4.2 13.4h6.1L9.1 22.5l9.7-12.6h-6.2l1-8.4Z';

const FONT_CSS = () => `
@font-face{font-family:'Zodiak';src:url('${staticFile('fonts/Zodiak-Variable.woff2')}') format('woff2');font-weight:100 900;font-display:block}
@font-face{font-family:'Mona VF';src:url('${staticFile('fonts/MonaSans-VF-latin.woff2')}') format('woff2');font-weight:200 900;font-stretch:75% 125%;font-display:block}
@font-face{font-family:'Monaspace Neon';src:url('${staticFile('fonts/MonaspaceNeon-500-latin.ttf')}') format('truetype');font-weight:500;font-display:block}
`;

/** Loads the three fonts before any frame renders, then gives children a measure(). */
let fontsReady = false;
export const useFonts = () => {
  const [handle] = React.useState(() => (fontsReady ? null : delayRender('fonts')));
  React.useEffect(() => {
    if (!handle) return;
    const faces = ["600 56px 'Zodiak'", "800 56px 'Zodiak'", "500 56px 'Zodiak'", "900 56px 'Mona VF'", "600 56px 'Mona VF'", "500 56px 'Monaspace Neon'"];
    Promise.all(faces.map((f) => document.fonts.load(f))).then(() => {
      fontsReady = true;
      continueRender(handle);
    });
  }, [handle]);
};
export const Fonts: React.FC = () => <style>{FONT_CSS()}</style>;

/** canvas text advance (px) */
export const measure = (text: string, font: string, letterSpacingPx = 0): number => {
  const c = document.createElement('canvas').getContext('2d')!;
  c.font = font;
  return c.measureText(text).width + letterSpacingPx * text.length;
};

/** Riso grain filters. The seed boils on 12 fps (every 5th frame at 60): print, not video noise. */
export const GrainDefs: React.FC = () => {
  const seed = Math.floor(useCurrentFrame() / 5);
  return (
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <defs>
        <filter id="riso" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -7 2.7" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="screen" />
        </filter>
        <filter id="risoFine" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={seed + 11} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -9 3.1" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="g" />
          <feComponentTransfer in="g" result="g2"><feFuncA type="linear" slope="0.55" /></feComponentTransfer>
          <feBlend in="SourceGraphic" in2="g2" mode="screen" />
        </filter>
        <filter id="risoSlab" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={seed + 5} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.6  0 0 0 0 1  0 0 0 -9 3.0" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="g" />
          <feComponentTransfer in="g" result="g2"><feFuncA type="linear" slope="0.32" /></feComponentTransfer>
          <feBlend in="SourceGraphic" in2="g2" mode="screen" />
        </filter>
        <filter id="risoDark" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed + 7} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.34  0 0 0 0 0.66  0 0 0 -9 2.9" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="g" />
          <feBlend in="g" in2="SourceGraphic" mode="multiply" />
        </filter>
        <filter id="stampRough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed={seed + 3} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.0 2.05" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
      </defs>
    </svg>
  );
};

/** Shutter motion blur by accumulation: n samples across `shutter` frames before t, sample k
 *  drawn at alpha 1/(k+1) so the stack is an exact equal-weight average. Only when `on`. */
export const Shutter: React.FC<{t: number; on: boolean; n?: number; shutter?: number; render: (t: number) => React.ReactNode}> = ({t, on, n = 6, shutter = 0.5, render}) => {
  if (!on) return <>{render(t)}</>;
  const out: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const tk = t - ((n - 1 - k) / (n - 1)) * (shutter / FPS);
    out.push(
      <div key={k} style={{position: 'absolute', inset: 0, opacity: 1 / (k + 1)}}>
        {render(tk)}
      </div>,
    );
  }
  return <>{out}</>;
};

// ---------------------------------------------------------------- riso shapes
const BLOB = 'M0.98,0.12 C1.02,0.62 0.42,0.78 0.05,0.92 C-0.38,1.08 -1.02,0.72 -0.98,0.12 C-0.95,-0.42 -0.62,-0.64 -0.22,-0.82 C0.22,-1.02 0.94,-0.5 0.98,0.12 Z';
export type ShapeKind = 'blob' | 'pill' | 'ring' | 'half' | 'disc';
const shapeEl = (kind: ShapeKind, fill: string) => {
  if (kind === 'blob') return <path d={BLOB} fill={fill} />;
  if (kind === 'ring') return <circle cx={0} cy={0} r={0.8} fill="none" stroke={fill} strokeWidth={0.3} />;
  if (kind === 'half') return <path d="M-1,0.3 A1,1 0 0 1 1,0.3 Z" fill={fill} />;
  if (kind === 'disc') return <circle cx={0} cy={0} r={0.96} fill={fill} />;
  return <rect x={-1} y={-0.42} width={2} height={0.84} rx={0.42} fill={fill} />;
};
/** A flat two-ink riso shape: second ink sliver offset (+4, -4) px, fine grain (px space)
 *  inside the shape only. */
export const RisoShape: React.FC<{kind: ShapeKind; size: number; color: string; second: string; dark?: boolean}> = ({kind, size, color, second}) => {
  const k = size / 2.4;
  const g = (fill: string, dx: number, grain: boolean) => (
    <g filter={grain ? 'url(#risoFine)' : undefined}>
      <g transform={`translate(${size / 2 + dx}, ${size / 2 - dx}) scale(${k})`}>{shapeEl(kind, fill)}</g>
    </g>
  );
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{overflow: 'visible', display: 'block'}}>
      {g(second, 4, false)}
      {g(color, 0, true)}
    </svg>
  );
};

