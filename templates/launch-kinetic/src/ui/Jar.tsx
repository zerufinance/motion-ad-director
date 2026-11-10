// The burning jar, ported from zaps-demo components/zeth/burning-jar.tsx.
// Same picture, same liquid mapping, same FIRE_FS shader, same scale. What changed:
// time is the film's `t` (not performance.now), the embers are a closed-form
// function of t (seeded, no particle state), and everything draws synchronously
// on every render, so one frame always gives the same pixels.
import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {MONO} from './css';

/** The inside of the glass, as shares of the 893 x 1090 image (burning-jar.tsx). */
export const JAR_IN = {X0: 172 / 893, X1: 717 / 893, TOP: 0.2, BOT: 765 / 1090, RB: 25 / 1090, RY: 0.022};
export const JAR_IMG = {w: 893, h: 1090};

const FIRE_FS = `precision highp float;
uniform vec2 res; uniform float t, heat;
varying vec2 v;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
void main(){
  vec2 uv = v;
  float asp = res.x / res.y;
  vec2 q = vec2(uv.x * asp * 1.5, uv.y * 1.35);
  vec2 w = vec2(fbm(q + vec2(0., -t * .68)), fbm(q + vec2(5.2, -t * .87)));
  float f = fbm(q * 1.4 + w * 1.6 + vec2(0., -t * 1.6));
  float edge = smoothstep(0., .025, uv.x) * smoothstep(1., .975, uv.x);
  float top = (.5 + .3 * heat) * 1.3;
  float body = edge * pow(clamp(1. - uv.y / top, 0., 1.), 1.15);
  float fire = clamp(body * (f * 2.2 - .47) + body * body * .3, 0., 1.);
  fire = max(fire, edge * smoothstep(.08, 0., uv.y) * (.6 + .35 * f));
  fire = smoothstep(.06, .95, fire);
  vec3 col = vec3(fire * 1.5, pow(fire, 2.) * 1.05, pow(fire, 4.5) * .85);
  gl_FragColor = vec4(col * fire, fire);
}`;

type Flame = (w: number, h: number, t: number, heat: number) => HTMLCanvasElement;
let flameFn: Flame | null | undefined;
/** One shared WebGL canvas for every jar on the page (Chrome caps live contexts). */
function flame(): Flame | null {
  if (flameFn !== undefined) return flameFn;
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', {premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true});
  if (!gl) return (flameFn = null);
  const sh = (type: number, src: string) => {
    const o = gl.createShader(type)!;
    gl.shaderSource(o, src);
    gl.compileShader(o);
    return o;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FIRE_FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return (flameFn = null);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(pr, 'res');
  const uT = gl.getUniformLocation(pr, 't');
  const uHeat = gl.getUniformLocation(pr, 'heat');
  flameFn = (w, h, t, heat) => {
    const W = Math.max(2, Math.round(w));
    const H = Math.max(2, Math.round(h));
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, W, H);
    gl.uniform1f(uT, t);
    gl.uniform1f(uHeat, heat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return cv;
  };
  return flameFn;
}

let glowSprite: HTMLCanvasElement | null = null;
function glow(): HTMLCanvasElement {
  if (glowSprite) return glowSprite;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,140,40,.5)');
  g.addColorStop(0.4, 'rgba(255,90,10,.18)');
  g.addColorStop(1, 'rgba(255,60,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return (glowSprite = c);
}

function scaleLabel(n: number): string {
  if (n === 0) return '0';
  if (n >= 1e9) return `${+(n / 1e9).toFixed(2)}B`;
  return `${+(n / 1e6).toFixed(1)}M`;
}

/** Seeded hash in 0..1. */
const hash = (k: number, salt: number) => {
  const s = Math.sin(k * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------- the picture, loaded once
let jarImg: HTMLImageElement | null = null;
let jarReady: Promise<void> | null = null;
function loadJar(): Promise<void> {
  if (jarReady) return jarReady;
  jarReady = new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      jarImg = img;
      res();
    };
    img.onerror = () => res();
    img.src = staticFile('ui/jar.webp');
  });
  return jarReady;
}
/** Waits for the jar picture and the scale's mono face; re-renders once they are in. */
export function useJarReady(): boolean {
  const [ready, setReady] = React.useState(() => !!jarImg);
  const [handle] = React.useState(() => (jarImg ? null : delayRender('ui jar')));
  React.useEffect(() => {
    if (ready) return;
    let live = true;
    Promise.all([loadJar(), document.fonts.load(`500 10px ${MONO}`).catch(() => undefined)]).then(() => {
      if (!live) return;
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
    return () => {
      live = false;
    };
  }, [ready, handle]);
  return ready;
}

/** Where the jar picture sits in a box of w x h (burning-jar.tsx's fit). */
export function jarFit(w: number, h: number) {
  const s = Math.min((w * 0.92) / JAR_IMG.w, (h * 0.94) / JAR_IMG.h);
  const ox = (w - JAR_IMG.w * s) / 2;
  const oy = (h - JAR_IMG.h * s) * 0.5;
  return {s, ox, oy};
}
/** y of the liquid surface inside the box, for a supply share f (0..1). */
export function jarSurfaceY(w: number, h: number, f: number): number {
  const {s, oy} = jarFit(w, h);
  return oy + (JAR_IN.TOP + (JAR_IN.BOT - JAR_IN.TOP) * (1 - Math.max(0, Math.min(1, f)))) * JAR_IMG.h * s;
}

type Props = {w: number; h: number; supply: number; start: number; t: number; heat: number; burning?: boolean; dpr?: number};

export const Jar: React.FC<Props> = ({w, h, supply, start, t, heat, burning = true, dpr = 2}) => {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const ready = useJarReady();
  React.useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv || !ready || !jarImg) return;
    const c = cv.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const IW = JAR_IMG.w;
    const IH = JAR_IMG.h;
    const {s, ox, oy} = jarFit(w, h);
    const X = (u: number) => ox + u * IW * s;
    const Y = (v: number) => oy + v * IH * s;
    const f = Math.max(0, Math.min(1, supply / start));
    const cx = X(0.5);
    const rx = (X(JAR_IN.X1) - X(JAR_IN.X0)) / 2;
    const ry = JAR_IN.RY * IH * s;
    const sy = Y(JAR_IN.TOP + (JAR_IN.BOT - JAR_IN.TOP) * (1 - f));
    const by = Y(JAR_IN.BOT);

    // the zETH left: a violet column, light at the top, deep at the floor
    if (f > 0.0005) {
      c.save();
      c.beginPath();
      c.moveTo(X(JAR_IN.X0), sy);
      c.lineTo(X(JAR_IN.X0), by);
      c.ellipse(cx, by, rx, JAR_IN.RB * IH * s, 0, Math.PI, 0, true);
      c.lineTo(X(JAR_IN.X1), sy);
      c.ellipse(cx, sy, rx, ry, 0, 0, Math.PI, false);
      c.closePath();
      const g = c.createLinearGradient(0, sy, 0, by);
      g.addColorStop(0, 'rgba(150,142,255,.92)');
      g.addColorStop(0.3, 'rgba(105,97,255,.85)');
      g.addColorStop(1, 'rgba(47,39,230,.9)');
      c.shadowColor = 'rgba(105,97,255,.8)';
      c.shadowBlur = 30 * dpr;
      c.fillStyle = g;
      c.fill();
      c.shadowBlur = 0;
      c.clip();
      const sh = c.createLinearGradient(X(JAR_IN.X0), 0, X(JAR_IN.X1), 0);
      sh.addColorStop(0, 'rgba(255,255,255,0)');
      sh.addColorStop(0.12, 'rgba(255,255,255,.18)');
      sh.addColorStop(0.22, 'rgba(255,255,255,0)');
      sh.addColorStop(0.85, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,.25)');
      c.fillStyle = sh;
      c.fillRect(X(JAR_IN.X0), sy - ry, rx * 2, by - sy + ry * 3);
      c.restore();
      const sg = c.createRadialGradient(cx, sy, 0, cx, sy, rx);
      if (burning) {
        sg.addColorStop(0, 'rgba(255,226,180,.95)');
        sg.addColorStop(0.5, 'rgba(255,150,70,.75)');
        sg.addColorStop(1, 'rgba(190,150,255,.7)');
      } else {
        sg.addColorStop(0, 'rgba(214,211,255,.95)');
        sg.addColorStop(1, 'rgba(150,142,255,.8)');
      }
      c.fillStyle = sg;
      c.beginPath();
      c.ellipse(cx, sy, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }

    if (burning && f > 0.0005) {
      c.save();
      c.beginPath();
      c.rect(X(JAR_IN.X0) - 1, Y(0.09), rx * 2 + 2, sy - Y(0.09) + ry * 2);
      c.clip();
      c.globalCompositeOperation = 'lighter';
      const fl = flame();
      const fh = Math.max(rx * 1.6, (sy - Y(0.1)) * 0.95);
      if (fl) c.drawImage(fl(rx * 2 * dpr, fh * dpr, t, heat), X(JAR_IN.X0) - 1, sy + ry * 0.6 - fh, rx * 2 + 2, fh);
      // embers: born at a steady seeded rate, each one a closed-form path from its birth
      const rate = 4 + heat * 6;
      const k1 = Math.floor(t * rate) + 1;
      const k0 = Math.max(0, Math.floor((t - 3.6) * rate) - 1);
      for (let k = k0; k <= k1; k++) {
        const born = (k + hash(k, 1) * 0.9) / rate;
        const age = t - born;
        const life = 1.6 + hash(k, 2) * 1.8;
        if (age < 0 || age >= life) continue;
        const ph = hash(k, 3) * 6.28;
        const vx = (hash(k, 4) - 0.5) * 40;
        const vy = -30 - hash(k, 5) * 40;
        const x0 = cx + (hash(k, 6) - 0.5) * rx * 1.6;
        const y0 = sy - 4 - hash(k, 7) * 26;
        // dx/dt = vx·0.98^frames + 30·sin(2t+ph): damped drift plus the sway, integrated
        const damp = (1 - Math.exp(-1.2 * age)) / 1.2;
        const x = x0 + vx * damp + 15 * (Math.cos(2 * born + ph) - Math.cos(2 * t + ph)) * 0.9;
        const y = y0 + vy * age;
        const q = age / life;
        c.globalAlpha = Math.max(0, (1 - q) * (0.6 + 0.4 * Math.sin(t * 14 + ph)));
        c.fillStyle = q < 0.4 ? '#ffe6b0' : '#ff8a3a';
        c.beginPath();
        c.arc(x, y, 0.8 + hash(k, 8), 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 * (0.85 + 0.15 * Math.sin(t * 3));
      c.drawImage(glow(), cx - rx * 1.3, sy - rx * 0.9, rx * 2.6, rx * 1.4);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
    }
    // the jar over the liquid and the fire, then its highlights once more
    c.drawImage(jarImg, ox, oy, IW * s, IH * s);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.28;
    c.drawImage(jarImg, ox, oy, IW * s, IH * s);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;

    // the scale: 0 on the floor, the start supply at the shoulder
    c.font = `500 10px ${MONO}`;
    c.textAlign = 'right';
    c.textBaseline = 'middle';
    for (let i = 0; i <= 8; i++) {
      const q = i / 8;
      const y = Math.round(Y(JAR_IN.TOP + (JAR_IN.BOT - JAR_IN.TOP) * (1 - q))) + 0.5;
      const major = i % 2 === 0;
      const above = q > f + 1e-6;
      c.strokeStyle = above ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.55)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(X(0.15), y);
      c.lineTo(X(major ? 0.21 : 0.18), y);
      c.stroke();
      if (major) {
        c.fillStyle = above ? 'rgba(139,147,161,.85)' : 'rgba(238,240,244,.95)';
        c.fillText(scaleLabel(start * q), X(0.125), y);
      }
    }
  });
  return <canvas ref={ref} width={Math.round(w * dpr)} height={Math.round(h * dpr)} style={{position: 'absolute', inset: 0, width: w, height: h, display: 'block'}} />;
};
