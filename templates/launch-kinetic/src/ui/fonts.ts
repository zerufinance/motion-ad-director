// The faces the rebuilt UI adds on top of the film's (Zodiak, Mona VF, Monaspace Neon from kit.tsx):
// the share cards' own static files, copied from zaps-demo public/share-card/.
import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export const UI_FONT_CSS = () => `
@font-face{font-family:"ZAPS Card Zodiak";src:url('${staticFile('fonts/card-zodiak600.ttf')}') format('truetype');font-weight:600;font-style:normal;font-display:block}
@font-face{font-family:"ZAPS Card Mona";src:url('${staticFile('fonts/card-mona500.ttf')}') format('truetype');font-weight:500;font-style:normal;font-display:block}
@font-face{font-family:"ZAPS Card Mona";src:url('${staticFile('fonts/card-mona600.ttf')}') format('truetype');font-weight:600;font-style:normal;font-display:block}
`;

const FACES = [
  '600 40px "ZAPS Card Zodiak"',
  '500 40px "ZAPS Card Mona"',
  '600 40px "ZAPS Card Mona"',
  "600 52px 'Zodiak'",
  "400 36px 'Zodiak'",
  "500 18px 'Zodiak'",
  "400 14px 'Mona VF'",
  "500 14px 'Mona VF'",
  "600 14px 'Mona VF'",
  "500 11px 'Monaspace Neon'",
];
const IMAGES = ['ui/hero.webp', 'ui/rookie-wide.jpg', 'ui/uniswap.webp', 'ui/aave.webp'];

let done = false;
let pending: Promise<void> | null = null;
function loadAll(): Promise<void> {
  if (pending) return pending;
  // the @font-face rules must be in the document before document.fonts.load can find them
  if (!document.getElementById('zv-ui-fonts')) {
    const st = document.createElement('style');
    st.id = 'zv-ui-fonts';
    st.textContent = UI_FONT_CSS();
    document.head.appendChild(st);
  }
  const imgs = IMAGES.map(
    (src) =>
      new Promise<void>((res) => {
        const i = new Image();
        i.onload = () => res();
        i.onerror = () => res();
        i.src = staticFile(src);
      }),
  );
  pending = Promise.all([...FACES.map((f) => document.fonts.load(f).catch(() => undefined)), ...imgs]).then(() => {
    done = true;
  });
  return pending;
}

/** Holds the render until the UI's fonts and pictures are in. */
export function useUiAssets(): boolean {
  const [ready, setReady] = React.useState(done);
  const [handle] = React.useState(() => (done ? null : delayRender('ui assets')));
  React.useEffect(() => {
    if (ready) return;
    let live = true;
    loadAll().then(() => {
      if (live) setReady(true);
      if (handle !== null) continueRender(handle);
    });
    return () => {
      live = false;
    };
  }, [ready, handle]);
  return ready;
}
