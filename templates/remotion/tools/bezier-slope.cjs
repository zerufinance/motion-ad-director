// Peak slope of each bezier relative to average speed, and the minimum frames a move of D px
// needs to stay under a px/frame cap. Run from your Remotion project.
const {Easing} = require(require.resolve('remotion', {paths: [process.cwd()]}));
const B = {calm: [0.4, 0.14, 0.3, 1], tense: [0.7, 0, 0.84, 0], whip: [0.85, 0, 0.15, 1], rack: [0.4, 0, 0.2, 1]};
for (const [n, c] of Object.entries(B)) {
  const e = Easing.bezier(...c);
  let pk = 0;
  const N = 2000;
  for (let i = 0; i < N; i++) { const s = (e((i + 1) / N) - e(i / N)) * N; if (s > pk) pk = s; }
  const f = (D, cap) => Math.ceil((D * pk) / cap);
  console.log(`${n.padEnd(8)} peak=${pk.toFixed(2)}x  1920px@83cap=${f(1920, 83)}f  1920px@12cap=${f(1920, 12)}f  200px@12cap=${f(200, 12)}f`);
}
