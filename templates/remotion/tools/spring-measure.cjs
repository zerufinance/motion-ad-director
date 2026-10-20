// Measures spring() presets at 24fps: overshoot %, peak frame, frames to settle within 1%,
// damping ratio, oscillation frequency. Run from your Remotion project so require('remotion') resolves.
// Usage: node spring-measure.cjs '{"C1":{"stiffness":220,"damping":26,"mass":1}}'
const {spring, measureSpring} = require(require.resolve('remotion', {paths: [process.cwd()]}));
const fps = Number(process.env.FPS || 24);
const presets = JSON.parse(process.argv[2]);
for (const [name, c] of Object.entries(presets)) {
  let peak = 0, peakF = 0, settle = 0;
  const vals = [];
  for (let f = 0; f <= 240; f++) {
    const v = spring({frame: f, fps, config: c});
    vals.push(v);
    if (v > peak) { peak = v; peakF = f; }
  }
  for (let f = 240; f >= 0; f--) { if (Math.abs(vals[f] - 1) > 0.01) { settle = f + 1; break; } }
  const zeta = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const fd = zeta < 1 ? (w0 * Math.sqrt(1 - zeta * zeta)) / (2 * Math.PI) : 0;
  const f90 = vals.findIndex((v) => v >= 0.9);
  console.log(`${name.padEnd(12)} k=${c.stiffness} c=${c.damping} m=${c.mass} | zeta=${zeta.toFixed(2)} f_osc=${fd.toFixed(2)}Hz | 90%@f${f90} peak=${((peak - 1) * 100).toFixed(1)}%@f${peakF} settle1%=f${settle} measureSpring=${measureSpring({fps, config: c})}`);
}
