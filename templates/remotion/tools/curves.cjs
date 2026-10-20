// Plots each curve in the library as ASCII (value over frames at 24fps) and writes an SVG per curve.
// Run from your Remotion project: node curves.cjs <out_dir>
const {spring, Easing} = require(require.resolve('remotion', {paths: [process.cwd()]}));
const fs = require('fs');
const fps = 24;
const out = process.argv[2] || 'curves';
fs.mkdirSync(out, {recursive: true});
const sp = (c) => (f) => spring({frame: f, fps, config: c});
const bz = (a,b,c,d,dur) => (f) => Easing.bezier(a,b,c,d)(Math.min(1, Math.max(0, f/dur)));
const curves = {
  'C1-confident-land': {fn: sp({stiffness:220,damping:26,mass:1}), frames: 24},
  'C2-impact-slam':   {fn: sp({stiffness:600,damping:30,mass:0.6}), frames: 24},
  'C3-letter-pop':    {fn: sp({stiffness:300,damping:20,mass:1}), frames: 24},
  'C4-calm-glide':    {fn: bz(0.4,0.14,0.3,1,36), frames: 48},
  'C5-tense-pull':    {fn: bz(0.7,0,0.84,0,18), frames: 24},
  'C6-whip':          {fn: bz(0.85,0,0.15,1,10), frames: 16},
  'C7-pump-and-dump': {fn: sp({stiffness:140,damping:14,mass:2.2}), frames: 48},
  'C8-wobble-after-hit': {fn: (f)=>{const t=f/fps; return 1 + Math.sin(2*Math.PI*3*t)*Math.exp(-5*t)*0.35;}, frames: 36},
  'C9-weightless-hover': {fn: (f)=>0.5+0.5*Math.sin(2*Math.PI*0.25*f/fps), frames: 192},
  'C10-nervous-jitter': {fn: (f)=>{const t=f/fps; return 0.5+0.25*Math.sin(2*Math.PI*5.7*t)+0.15*Math.sin(2*Math.PI*3.1*t+1.3)+0.1*Math.sin(2*Math.PI*1.3*t+0.4);}, frames: 48},
  'C11-tension-chirp': {fn: (f)=>{const t=f/fps, T=3, f0=1.5, f1=6; const ph=2*Math.PI*(f0*t+(f1-f0)*t*t/(2*T)); return 0.5+0.5*(0.3+0.7*t/T)*Math.sin(ph);}, frames: 72},
  'C12-on-twos-step': {fn: (f)=>{const g=Math.floor(f/2)*2; return Easing.bezier(0.4,0.14,0.3,1)(Math.min(1,g/16));}, frames: 20},
};
const W=60,H=10;
let md='';
for (const [name,{fn,frames}] of Object.entries(curves)) {
  const vals=[...Array(frames+1)].map((_,f)=>fn(f));
  const lo=Math.min(0,...vals), hi=Math.max(1,...vals);
  const grid=[...Array(H)].map(()=>Array(W).fill(' '));
  for (let x=0;x<W;x++){const f=Math.round(x/(W-1)*frames);const v=vals[f];const y=Math.round((hi-v)/(hi-lo)*(H-1));grid[y][x]='*';}
  const oneRow=Math.round((hi-1)/(hi-lo)*(H-1));
  const lines=grid.map((r,i)=>(i===oneRow?'1.0|':'   |')+r.join(''));
  md+=`### ${name}\n\`\`\`\n${lines.join('\n')}\n   +${'-'.repeat(W)}\n    0f${' '.repeat(W-8)}${frames}f\n\`\`\`\n`;
  // svg
  const sw=480,sh=160,p=12;
  const pts=vals.map((v,f)=>`${(p+f/frames*(sw-2*p)).toFixed(1)},${(p+(hi-v)/(hi-lo)*(sh-2*p)).toFixed(1)}`).join(' ');
  const y1=(p+(hi-1)/(hi-lo)*(sh-2*p)).toFixed(1), y0=(p+(hi-0)/(hi-lo)*(sh-2*p)).toFixed(1);
  fs.writeFileSync(`${out}/${name}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sw} ${sh}" width="${sw}" height="${sh}"><rect width="100%" height="100%" fill="#0E1116"/><line x1="${p}" x2="${sw-p}" y1="${y1}" y2="${y1}" stroke="#6961FF" stroke-dasharray="4 4"/><line x1="${p}" x2="${sw-p}" y1="${y0}" y2="${y0}" stroke="#333"/><polyline fill="none" stroke="#EEF0F4" stroke-width="2" points="${pts}"/><text x="${p}" y="${sh-2}" fill="#888" font-family="monospace" font-size="10">${name} · 0-${frames}f @24fps · dashed = target</text></svg>`);
}
fs.writeFileSync(`${out}/ascii.md`, md);
console.log(md);
