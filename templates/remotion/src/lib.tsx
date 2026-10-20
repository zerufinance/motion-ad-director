import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

// ---- Palette: replace with the film's brand. Keep it to 4 or 5 inks. ----
export const INK = '#0E1116'; // dark ground / dark type
export const PAPER = '#EEF0F4'; // light ground / light type
export const INK_A = '#6961FF'; // first print ink
export const INK_B = '#352EFF'; // second print ink (misregistration pass)
export const ACCENT = '#F4FF1E'; // brand mark only, never anywhere else
export const MUTED = '#5B6474'; // small source lines on light grounds

// ---- Fonts: put the files in public/fonts/. Variable fonts with wdth/wght axes. ----
export const FONT = {
  display: "'Display VF', Georgia, serif",
  sans: "'Sans VF', Helvetica, Arial, sans-serif",
  mono: "'Mono', Menlo, monospace",
};

export const Fonts: React.FC = () => (
  <style>{`
@font-face{font-family:'Display VF';src:url('${staticFile('fonts/Display-Variable.woff2')}') format('woff2');font-weight:100 900;font-display:block}
@font-face{font-family:'Sans VF';src:url('${staticFile('fonts/Sans-VF.woff2')}') format('woff2');font-weight:200 900;font-stretch:75% 125%;font-display:block}
@font-face{font-family:'Mono';src:url('${staticFile('fonts/Mono.woff2')}') format('woff2');font-weight:400 700;font-display:block}
`}</style>
);

/**
 * A generated element: keyed transparent PNG from public/el/, placed by its centre.
 * No blur by default. `blur` is for a frame where the element moves fast or the
 * camera racks focus; a still element sitting blurred was rejected by the client.
 */
export const El: React.FC<{
  id: string; x: number; y: number; w: number; rot?: number; op?: number; flip?: boolean; blur?: number;
}> = ({id, x, y, w, rot = 0, op = 1, flip = false, blur = 0}) => (
  <Img
    src={staticFile(`el/${id}.png`)}
    style={{
      position: 'absolute', left: x, top: y, width: w,
      transform: `translate(-50%, -50%) rotate(${rot}deg) scaleX(${flip ? -1 : 1})`,
      filter: blur ? `blur(${blur}px)` : undefined, opacity: op,
    }}
  />
);

/** Riso grain that stays inside its shape and boils on twos (motion-language F4). */
export const GrainDefs: React.FC = () => {
  const seed = Math.floor(useCurrentFrame() / 2);
  return (
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <defs>
        <filter id="riso" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.25" result="speck" />
          <feComposite in="speck" in2="SourceGraphic" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
};

/** Soft odd shape with a misregistered second ink and grain (F4, F6). Offset 3 to 6px reads as print. */
export const Blob: React.FC<{
  x: number; y: number; r: number; color?: string; second?: string; rot?: number; op?: number; offset?: number;
}> = ({x, y, r, color = INK_A, second = INK_B, rot = 0, op = 1, offset = 6}) => {
  const d = `M${-r},0 C${-r},${-r * 0.9} ${r * 0.8},${-r * 1.1} ${r},${-r * 0.1} C${r * 1.1},${r * 0.9} ${-r * 0.7},${r * 1.1} ${-r},0 z`;
  return (
    <svg style={{position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, overflow: 'visible', opacity: op}}
      width={r * 2.6} height={r * 2.6}>
      <g transform={`translate(${r * 1.3} ${r * 1.3}) rotate(${rot})`}>
        <path d={d} fill={second} transform={`translate(${offset} ${-offset})`} />
        <path d={d} fill={color} filter="url(#riso)" />
      </g>
    </svg>
  );
};

/** Flat background, fonts and grain filter. Never put texture on the background itself. */
export const Frame: React.FC<{bg: string; children: React.ReactNode}> = ({bg, children}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <Fonts />
    <GrainDefs />
    {children}
  </AbsoluteFill>
);

export const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
