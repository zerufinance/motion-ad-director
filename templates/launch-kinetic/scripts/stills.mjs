// node scripts/stills.mjs outDir t1 t2 ... (seconds) — bundle once, render stills.
// env: COMP (default Film), FULL=1 for scale 1 (else 0.5). Always run under the render lock:
//   flock ../.render.lock node scripts/stills.mjs ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [out, ...times] = process.argv.slice(2);
const id = process.env.COMP || 'Film';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id});
for (const s of times) {
  const frame = Math.round(Number(s) * 60);
  await renderStill({serveUrl, composition, frame, output: path.join(out, `${id === 'Film' ? '' : id + '-'}t${String(s).padStart(5, '0')}.png`), scale: process.env.FULL ? 1 : 0.5, chromiumOptions: {gl: 'angle'}});
}
console.log('done', times.length);
