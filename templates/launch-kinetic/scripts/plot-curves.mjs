// Plots every curve instance the film uses, straight from src/motion.ts (the code the film
// renders), as value / speed / acceleration over time at 60 fps.
//   node scripts/plot-curves.mjs ../curves/film
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const out = process.argv[2] || '../curves/film';
fs.mkdirSync(out, {recursive: true});
const tmp = path.resolve('.motion.cjs');
buildSync({entryPoints: ['src/motion.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: tmp, logLevel: 'error'});
const M = createRequire(import.meta.url)(tmp);
const {EV, C1, C2, C3, sp, ez, c4, c5, c6, ring, hover, chirp, spring, camera, phonePose, sheetTop, ticketPose, stampPose, countValue, glyphPulse, buttonScale, touch, ripple} = M;

const I = [
  ['01 phone rise · y (C4 glide 1.0 s)', 0.4, 1.7, (t) => phonePose(t).dy - hover(t, 5, 0.2, 0.6), 'px'],
  ['02 phone unfold · rotateX (C1 220/26/1)', 0.4, 1.4, (t) => phonePose(t).rotX, 'deg'],
  ['03 phone levitation · y (C9 5 px @ 0.2 Hz)', 0, 10, (t) => hover(t, 5, 0.2, 0.6), 'px'],
  ['04 title letter pop · rise (C3 300/20/1)', -0.1, 0.7, (t) => 1 - sp(t, -0.07, C3), 'em'],
  ['05 TRADE width · wdth 125->100 (C1)', 0.2, 0.9, (t) => 125 - 25 * sp(t, EV.on - 0.05, C1), 'wdth'],
  ['06 BASED inflate · wdth 75->104 (C3)', 0.7, 1.4, (t) => 75 + 29 * sp(t, EV.flip1, C3), 'wdth'],
  ['07 "?" wobble · rot (C8 12 deg, 3 Hz, decay 5)', 1.05, 2.0, (t) => ring(t, EV.qmark, 12, 3, 5), 'deg'],
  ['08 title doors · y (C5 0.42 s)', 1.4, 2.0, (t) => 620 * ez(t, EV.push1 - 0.02, 0.42, c5), 'px'],
  ['09 camera push into the row · log scale (C4 0.8 s)', 1.3, 2.5, (t) => Math.log(camera(t).s), 'ln s'],
  ['10 label slap · scaleX (C2 600/30/0.6)', 2.2, 2.6, (t) => 0.3 + 0.7 * sp(t, EV.label1, C2), 'x'],
  ['11 button press/release · scale (C2 down, C3 up)', 2.55, 3.2, (t) => buttonScale(t, EV.press1, EV.release1), 'x'],
  ['12 touch dot · scale (C1 in, C2 press)', 2.3, 3.1, (t) => touch(t, EV.touch1, EV.press1, EV.release1).scale, 'x'],
  ['13 ripple · radius (C4 0.5 s)', 2.75, 3.35, (t) => (ripple(t, EV.release1).on ? ripple(t, EV.release1).r : 0), 'css px'],
  ['14 sign sheet · top (C1 up, C5 down)', 3.2, 5.3, (t) => sheetTop(t), 'css px'],
  ['15 camera reframe on the sheet · log scale (C4 0.7 s)', 3.1, 4.1, (t) => Math.log(camera(t).s), 'ln s'],
  ['16 NO SEND. · rise (C2) with stretch', 4.45, 4.9, (t) => 220 * (1 - sp(t, EV.noSend, C2)), 'px'],
  ['17 pre-drop tension · shape scale (C11 chirp 1.5->6 Hz)', 4.4, 5.4, (t) => (t < EV.drop ? chirp(t, EV.chirp, EV.drop - EV.chirp) : chirp(t, EV.chirp, EV.drop - EV.chirp) * Math.exp(-(t - EV.drop) / 0.05)), 'x'],
  ['18 ticket slam · y (C2)', 5.05, 5.6, (t) => ticketPose(t).y, 'px'],
  ['19 ticket ring · rot (C8 3.2 deg, 4 Hz, decay 7)', 5.2, 6.0, (t) => ring(t, EV.drop, 3.2, 4, 7), 'deg'],
  ['20 stamp · log scale 2.5->1 (C2)', 5.45, 5.9, (t) => Math.log(stampPose(t).scale), 'ln s'],
  ['21 stamp hit ring · ticket scale (C8 3.2%, 5 Hz, decay 9)', 5.55, 6.1, (t) => ring(t, EV.stamp, 0.032, 5, 9), 'x'],
  ['22 bolt pop · scale (C3)', 5.9, 6.4, (t) => sp(t, EV.boltPop, C3), 'x'],
  ['23 bolt whip · progress (C6 0.325 s)', 5.95, 6.5, (t) => ez(t, EV.whip, EV.hit - EV.whip, c6), '0..1'],
  ['24 glyph hit pulse · scale (C3 from 1.38)', 6.3, 7.0, (t) => glyphPulse(t), 'x'],
  ['25 counter · value (C4 1.075 s)', 6.3, 7.6, (t) => countValue(t), 'zaps'],
  ['26 camera push to the card · log scale (C4 0.9 s)', 5.9, 7.1, (t) => Math.log(camera(t).s), 'ln s'],
  ['27 camera full film · log scale (C4 moves + 1.1 %/s drift)', 0, 10, (t) => Math.log(camera(t).s), 'ln s'],
  ['28 phone exit · y (C5 0.62 s)', 7.5, 8.3, (t) => phonePose(t).dy - hover(t, 5, 0.2, 0.6), 'px'],
  ['29 logo glow · flash e^(-t/0.18) + C8 0.25 @ 3 Hz decay 5', 8.1, 9.2, (t) => (t < EV.logo ? 0.4 : 0.4 + 1.6 * Math.exp(-(t - EV.logo) / 0.18) + ring(t, EV.logo, 0.25, 3, 5)), 'glow'],
  ['30 riso shape hover · y (C9 14 px @ 0.17 Hz)', 0, 10, (t) => hover(t, 14, 0.17, 0), 'px'],
];

const fps = 60;
const cell = (title, t0, t1, fn, unit) => {
  const n = Math.round((t1 - t0) * fps);
  const ts = Array.from({length: n + 1}, (_, i) => t0 + i / fps);
  const v = ts.map(fn);
  const s = v.map((x, i) => (i ? (x - v[i - 1]) * fps : 0));
  const a = s.map((x, i) => (i ? (x - s[i - 1]) * fps : 0));
  const W = 520, Hh = 74, pad = 10;
  const poly = (arr, y0) => {
    const lo = Math.min(...arr), hi = Math.max(...arr);
    const span = hi - lo || 1;
    const pts = arr.map((x, i) => `${(pad + (i / n) * (W - 2 * pad)).toFixed(1)},${(y0 + Hh - 6 - ((x - lo) / span) * (Hh - 14)).toFixed(1)}`).join(' ');
    const z = lo < 0 && hi > 0 ? y0 + Hh - 6 - ((0 - lo) / span) * (Hh - 14) : null;
    return {pts, z, lo, hi};
  };
  const pv = poly(v, 24), ps = poly(s, 24 + Hh), pa = poly(a, 24 + 2 * Hh);
  const lab = (y, txt) => `<text x="${W - pad}" y="${y}" fill="#9AA3B2" font-size="10" text-anchor="end" font-family="monospace">${txt}</text>`;
  const zl = (p) => (p.z !== null ? `<line x1="${pad}" x2="${W - pad}" y1="${p.z}" y2="${p.z}" stroke="#333" />` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${24 + 3 * Hh + 14}" width="${W}" height="${24 + 3 * Hh + 14}">
<rect width="100%" height="100%" fill="#0E1116"/>
<text x="${pad}" y="16" fill="#EEF0F4" font-size="12" font-family="monospace">${title}</text>
${zl(pv)}${zl(ps)}${zl(pa)}
<polyline fill="none" stroke="#EEF0F4" stroke-width="1.6" points="${pv.pts}"/>
<polyline fill="none" stroke="#6961FF" stroke-width="1.4" points="${ps.pts}"/>
<polyline fill="none" stroke="#F4FF1E" stroke-width="1.1" points="${pa.pts}"/>
${lab(36, `value (${unit})`)}${lab(36 + Hh, 'speed /s')}${lab(36 + 2 * Hh, 'accel /s²')}
<text x="${pad}" y="${24 + 3 * Hh + 10}" fill="#9AA3B2" font-size="10" font-family="monospace">${t0.toFixed(2)} s</text>
<text x="${W - pad}" y="${24 + 3 * Hh + 10}" fill="#9AA3B2" font-size="10" text-anchor="end" font-family="monospace">${t1.toFixed(2)} s · 60 fps samples</text>
</svg>`;
};
const files = [];
for (const [title, t0, t1, fn, unit] of I) {
  const f = title.split(' ')[0] + '-' + title.split('·')[0].slice(3).trim().replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/-+$/, '') + '.svg';
  fs.writeFileSync(path.join(out, f), cell(title, t0, t1, fn, unit));
  files.push(f);
}
// one sheet with every plot
const cols = 3, cw = 520, ch = 24 + 3 * 74 + 14;
const rows = Math.ceil(files.length / cols);
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${rows * ch}" viewBox="0 0 ${cols * cw} ${rows * ch}"><rect width="100%" height="100%" fill="#000"/>${files
  .map((f, i) => `<image href="${f}" x="${(i % cols) * cw}" y="${Math.floor(i / cols) * ch}" width="${cw}" height="${ch}"/>`)
  .join('')}</svg>`;
fs.writeFileSync(path.join(out, 'all.svg'), sheet);
fs.unlinkSync(tmp);
console.log(files.length, 'plots ->', out);
