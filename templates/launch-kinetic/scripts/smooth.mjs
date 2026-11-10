// Smoothness check: samples every animated element of src/motion.ts at all 600 frames and
// reports per-frame deltas. A move is smooth when its per-frame speed changes gradually:
//   - jump:     a speed change > max(3 px/frame, 60% of the speed) in one frame (a step / snap)
//   - reversal: the speed changes sign along the element's main axis
// Every jump and reversal is listed with its frame so it can be matched to a designed event
// (an impact landing, a C3 overshoot, a C8 ring, a C9 hover). Anything else is a defect.
//   node scripts/smooth.mjs [--json out.json]
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const tmp = path.resolve('.motion-smooth.cjs');
buildSync({entryPoints: ['src/motion.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: tmp, logLevel: 'error'});
const M = createRequire(import.meta.url)(tmp);
fs.unlinkSync(tmp);
const {FPS, FRAMES, EV, camera, camScreen, phonePose, cssToWorld, PHONE, UI, sheetTop, ticketPose, stampPose, boltPose, glyphScreen, glyphPulse, flyPose, FLY, liftPose, SHAPES, shapePose, titleLayer, labelY, countValue, P} = M;

const phoneScreen = (t, x, y) => {
  const c = camera(t), pose = phonePose(t), w = cssToWorld(x, y);
  return camScreen(c, P(w.x + pose.dx, w.y + pose.dy));
};
// element -> sampler(t) returning {x, y, s?, r?} in screen px (s scale, r degrees), or null when absent
const EL = {
  'camera scale (x1000)': (t) => ({x: 0, y: 0, s: camera(t).s}),
  'phone centre': (t) => phoneScreen(t, PHONE.w / 2, PHONE.h / 2),
  'Connect Based button': (t) => (t < EV.drop ? phoneScreen(t, UI.btn.x + UI.btn.w / 2, UI.btn.y + UI.btn.h / 2) : null),
  'sign sheet top': (t) => (t >= EV.sheetUp && t < EV.sheetDown + 0.4 ? phoneScreen(t, 195, sheetTop(t)) : null),
  'title line 1 (layer)': (t) => {
    if (t > EV.push1 + 0.5) return null;
    const L = titleLayer(t);
    return {x: (960 - L.O.x) * L.m + L.O2.x, y: (380 - L.doors + L.lift - L.O.y) * L.m + L.O2.y, s: L.m};
  },
  'ticket': (t) => {
    const q = ticketPose(t);
    return q.on ? {x: q.x, y: q.y, s: q.scale, r: q.rot} : null;
  },
  'stamp scale': (t) => (stampPose(t).on ? {x: 0, y: 0, s: stampPose(t).scale} : null),
  'whip bolt': (t) => (boltPose(t).on ? {...boltPose(t).p, s: boltPose(t).size / 100} : null),
  'card glyph': (t) => (t >= EV.drop && t < EV.lift ? {...glyphScreen(t).p, s: glyphPulse(t)} : null),
  'counter value': (t) => ({x: countValue(t), y: 0}),
  'lift bolt -> logo': (t) => (t >= EV.lift ? {...liftPose(t, P(700, 410)).p, s: liftPose(t, P(700, 410)).size / 100} : null),
  'label CONNECT y': (t) => (t >= EV.label1 && t < EV.label2 + 0.25 ? {x: 0, y: labelY(t).connect} : null),
  'label SIGN. y': (t) => (t >= EV.label2 && t < EV.drop + 0.1 ? {x: 0, y: labelY(t).sign} : null),
  'label NO SEND. y': (t) => (t >= EV.noSend && t < EV.drop + 0.1 ? {x: 0, y: labelY(t).noSend + labelY(t).sign} : null),
  'label EARN ZAPS y': (t) => (t >= EV.label3 && t < EV.label3Out + 0.35 ? {x: 0, y: labelY(t).earn} : null),
};
FLY.forEach((_, i) => (EL[`fly zap ${i}`] = (t) => (flyPose(t, i).on ? flyPose(t, i).p : null)));
SHAPES.forEach((s, i) => (EL[`shape ${i} ${s.kind}`] = (t) => {
  const q = shapePose(t, s);
  return q ? {...q.p, s: q.scale, r: q.rot} : null;
}));

const rows = [];
for (const [name, fn] of Object.entries(EL)) {
  const pts = [];
  for (let f = 0; f < FRAMES; f++) pts.push(fn(f / FPS));
  let maxV = 0, maxA = 0;
  const jumps = [], revs = [];
  for (let f = 2; f < FRAMES; f++) {
    const a = pts[f - 2], b = pts[f - 1], c = pts[f];
    if (!a || !b || !c) continue;
    const comp = (k, mul) => [((b[k] ?? 0) - (a[k] ?? 0)) * mul, ((c[k] ?? 0) - (b[k] ?? 0)) * mul];
    // position in px, scale in 0.1% units (x1000 px-equivalent on a 1000 px object), rotation as arc on a 400 px object
    const ch = [comp('x', 1), comp('y', 1), comp('s', 1000), comp('r', (Math.PI / 180) * 200)];
    for (const [v0, v1] of ch) {
      const dv = Math.abs(v1 - v0);
      maxV = Math.max(maxV, Math.abs(v1));
      maxA = Math.max(maxA, dv);
      if (dv > Math.max(3, 0.6 * Math.max(Math.abs(v0), Math.abs(v1)))) jumps.push(f);
      if (Math.abs(v0) > 0.05 && Math.abs(v1) > 0.05 && Math.sign(v0) !== Math.sign(v1)) revs.push(f);
    }
  }
  const nan = pts.some((p) => p && Object.values(p).some((v) => Number.isNaN(v)));
  const uniq = (a) => [...new Set(a)];
  rows.push({name, maxV: +maxV.toFixed(2), maxA: +maxA.toFixed(2), jumps: uniq(jumps), reversals: uniq(revs), nan});
}
const fmt = (fr) => (fr.length ? fr.slice(0, 14).map((f) => `${f}(${(f / FPS).toFixed(2)}s)`).join(' ') + (fr.length > 14 ? ` +${fr.length - 14}` : '') : '-');
for (const r of rows) {
  console.log(`${r.name.padEnd(26)} max speed ${String(r.maxV).padStart(8)} /frame  max dv ${String(r.maxA).padStart(7)}  ${r.nan ? 'NaN!' : ''}`);
  console.log(`    jumps:     ${fmt(r.jumps)}`);
  console.log(`    reversals: ${fmt(r.reversals)}`);
}
const j = process.argv.indexOf('--json');
if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(rows, null, 1));
