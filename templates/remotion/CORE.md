> Template note: this core and this file come from the ZAPS example film. Shot
> ids, the 1080-frame length, the palette and the brand-mark path
> (`transitions.tsx` BOLT_D) are that film's; the foundation engineer adapts
> them to the new film's `SHOTS.json` and `STYLE.md`.

# Core API for shot builders

Everything shared lives in `src/core/`. You own one file, `src/shots/<ID>.tsx`.
Overwrite it whole and keep the export name (`export const S12: React.FC`).
Do not edit `src/core/*`, `Root.tsx`, `Master.tsx` or `src/shots/index.ts`; ask
the foundation engineer for changes.

Frames are **local** to your shot (`useCurrentFrame()` is 0 on your first
frame). Coordinates are px on the 1920×1080 canvas. Curves are the C1-C12 of
`motion-language.md` section C, with the exact numbers.

```tsx
import {ease, tween, track, logZoom, C8, ring, bob} from '../core/curves';
import {Camera, camTrack, Hud, shakeXY} from '../core/camera';
import {Element, RisoBlob, RisoShape, YouDot} from '../core/elements';
import {MaskRise, LetterPop, Typewriter} from '../core/type';
import {ShapeWipe, RisoBand, whipIn} from '../core/transitions';
import {ShotFrame, useGlobalFrame} from '../core/shot';
import {INK, OFF, IND, BLUE, YEL, FONT} from '../lib';
import {BEAT, BAR, beatFrame, snap, pulse} from '../core/beat';
import {focusAt, checkFocus, FocusGuide, MIN_READ_FONT, type FocalKey} from '../core/focus';
```

**v3 (45 s):** the film is 1080 frames. Shots, in order: S01 S02 S04 S05 S06
S07 S08 S12 S09 S13 S14 S16 (`src/SHOTS.json`). S03, S10 and S15 are cut; their
files stay on disk but are not registered. Every cut sits on the 120 bpm beat
grid (12 frames). Read the last section of `../MINDSET.md` first: one focal
point at a time, centre-weighted, no read text under 64 px.

See every helper running: `npx remotion still CoreDemo out.png --frame=N`
(scene k = frames 60k to 60k+59; `src/core/CoreDemo.tsx` is the example code).

## Rules the core already enforces

- **No default blur anywhere.** `Element`, `RisoBlob`, `RisoShape` are sharp at
  rest. They blur only on frames where their screen speed is over 12 px/frame,
  along their travel, σ = min(12, 0.144·v).
- **Camera blur only on the frames you list** (`blurOn`), world layer only.
- **The you-dot never blurs.** Over 12 px/frame it becomes a sharp capsule.
- **Riso grain only on code shapes** (`RisoShape`, `RisoBlob`, `RisoBand`).
  Never on the ground, type, the dot, the price line or the bolt. PNGs carry
  their own grain; they get a second ink only on a print kick.
- **Hover phase uses the global frame**, so an element carried across a cut
  keeps moving without a jump (`useGlobalFrame()`; the `hover` prop does it).
- Do not put `<Camera blurOn>` or `<Echo>` inside a `<Sequence>` in your
  shot: they use `Freeze`, which resolves one Sequence level only (Master's).
  Offset start frames instead of nesting Sequences.

## shot.tsx

| helper | what | example |
|---|---|---|
| `ShotFrame` | root of every shot: flat ground, fonts, the `riso` grain filter, overflow hidden. `bg` is a colour or an A13 flip table | `<ShotFrame bg={[[0, OFF], [30, INK]]}>…</ShotFrame>` |
| `groundAt(f, table)` | A13 colour lookup (hard cut) | `const g = groundAt(frame, [[0, OFF], [22, IND]])` |
| `useGlobalFrame()` | film frame = shot start + local | `const gf = useGlobalFrame()` |
| `useShotStart()` | your shot's global start | `useShotStart() // 722 in S12` |
| `shotDef(id)`, `shotLength(id)` | SHOTS.json entry, length | `shotLength('S12') // 160` |

Cut to black: `bg={[[0, OFF], [104, '#000000']]}`.

## curves.ts

| helper | what | example |
|---|---|---|
| `ease(f, start, dur, id)` | progress of curve `id` (`'C1' 'C2' 'C3' 'C4' 'C5' 'C6' 'C7' 'C12' 'RACK'`). Béziers run over `dur` (default C4 36, C5 18, C6 10, C12 16, RACK 10) and clamp 0..1. Springs ignore `dur` and overshoot (C3 +10.5%, C7 +25.4%) | `ease(frame, 30, undefined, 'C2')` |
| `tween(f, start, dur, id, from, to)` | `ease` mapped to a range | `tween(frame, 0, 44, 'C4', 40, -160)` |
| `track(f, keys, log?)` | chained keys, each segment on its own curve; a segment starts from where the last one is at its key frame. `log` for scales | `track(frame, [{at: 0, v: 1}, {at: 30, v: 1.02}, {at: 34, v: 1.06, curve: 'C2'}], true)` |
| `logZoom(t, from, to)` | log-scale interpolation (every zoom) | `logZoom(ease(f, 43, 16, 'C5'), 1, 44)` |
| `springAt(f, cfg)` | raw spring value; Remotion `spring()` on integer frames, identical closed form between frames (smooth shutter samples) | `springAt(f - 5, C3)` |
| `C1 C2 C3 C7` | spring configs `{stiffness, damping, mass}` | `C2 // {600, 30, 0.6}` |
| `c4 c5 c6 rack` | Bézier easing functions of t in 0..1 | `c6(0.5) // 0.5` |
| `LAND` | land frames: C1 8, C2 5, C3 12, C7 35 | `start + LAND.C2` |
| `C8(t, A, freq, decay, phase)` | 1 + A·sin(2π·freq·t + phase)·e^(−decay·t), t in seconds; defaults 0.35, 3, 5, 0 | `scale = C8((f - 25) / 24, 0.05)` |
| `ring(t, A, …)` | C8 − 1, the offset around rest | `x += 8 * ring((f - 22) / 24, 1)` |
| `C9(t, phase)`, `bob(t, phase, hz)` | hover 0..1, and signed −1..1 at 0.25 Hz | `y += 12 * bob(gf / 24, i * 2.4)` |
| `C10(t, phase)` | nervous jitter, peak 0.5, all terms under 6 Hz | `2 * amp * C10(t, i * 1.7)` |
| `C11(t, T, f0, f1, a0, a1)`, `chirpPhase(t, T, f0, f1)` | tension chirp (1.5 → 6 Hz, 30% → 100% over T s), and its phase in radians (S04 hand phase law: Φ/2π = 1.5t + 4.5t²/2T) | `θ = 10 + 342 * chirpPhase(t, 28/24) / chirpPhase(28/24, 28/24)` |
| `twos(f)` | hold on twos (C12) | `twos(frame)` |
| `shake6(f, start, amp, phase, end)` | 6 Hz carrier with the e^(−5t) envelope; amp 8 peaks at 12.6 px/frame | `shake6(f, 66, 8, Math.PI / 4)` |
| `velocity(fn, f)` | p(f) − p(f−1) of a position function | `velocity(dotAt, frame).v` |
| `motionSigma(v)` | 0 at ≤ 12 px/frame, else min(12, 0.144·v) | `motionSigma(56) // 8.06` |
| `readFrames(words, fps = FPS)` | round(fps × (1.2 + 0.3 × words)) | `readFrames(3, 60) // 126` |
| `goldenPhase(i)` | i × 2.4 rad | `goldenPhase(2)` |
| `linearDrift(f, start, pxPerFrame)` | the only linear move (A12 at ≤ 12 px/frame) | `linearDrift(frame, 0, 12)` |
| constants | `FPS 24`, `W 1920`, `H 1080`, `CENTER`, `SHARP_MAX 12`, `READ_MAX 4`, `FAST_MAX 83`, `BLUR_CAP 12`, `BLUR_K 0.144` | |

## camera.tsx

Camera model (MOTION-PLAN 1.1): `screen = R(rot)·(world − c)·s + (960, 540) + shake`.

| helper | what | example |
|---|---|---|
| `Cam` | `{s, cx, cy, rot?, shx?, shy?}` | `{s: 1.2, cx: 1000.5, cy: 445.4}` |
| `camTrack(f, keys)` | chained camera keys; scale always log; `about: {x, y}` zooms about a world point so it keeps its screen pixel (punches); otherwise c moves with the same eased progress as log s. Checked against S12's table 11.6: exact to f70, within 0.5px after | `camTrack(f, [{at: 0, s: 1}, {at: 52, s: 1.06, cx: 1000, cy: 500}, {at: 70, s: 1.2, about: {x: 1105, y: 212}, curve: 'C2'}])` |
| `<Camera cam blurOn samples k>` | world plane. Pass `cam` as a **function of the local frame** so shutter samples re-evaluate it. `blurOn` = inclusive frame ranges with shutter blur. `k` = parallax depth (s^k, pan × k) | `<Camera cam={(f) => ({...camTrack(f, KEYS), ...shakeXY(f, 66, 8, 4.8, Math.PI/4, 3*Math.PI/4, 79)})} blurOn={[[66, 68], [83, 88]]}>` |
| flat props | `zoom x y rot origin shake` (static per render; `origin` = zoom about a point from the identity framing) | `<Camera zoom={1.06} origin={{x: 1394, y: 676}}>` |
| `<Hud cam share>` | screen-space layer, takes `share` of the shake, never zoom or blur | `<Hud cam={camAt(frame)} share={0.3}>` |
| `shakeXY(f, start, ampX, ampY, phX, phY, end)` | `{shx, shy}` from two 6 Hz carriers | `shakeXY(f, 86, 2, 5, Math.PI/4, Math.PI/4, 97)` |
| `ShutterBlur` | 180° shutter centred on the frame, 6 samples, plus-lighter average (used by `blurOn`). At a C6 snap-zoom peak 6 samples show as distinct ghosts; pass `samples={12}` on those frames (render cost doubles there) | `<Camera … blurOn={[[41, 43]]} samples={12}>` |
| `aboutPoint(P, screenP, s)` | c that puts world P on screen P at scale s | `aboutPoint(W0, {x: 1475, y: 457}, 1.24)` |
| `screenOf(P, cam)` | screen position of a world point | `screenOf({x: 1240, y: 200}, cam)` |
| `camAtDepth(cam, k)` | the camera seen by a parallax plane | `camAtDepth(cam, 0.6)` |
| `useCam()` | current camera inside a `<Camera>` (elements use it to measure screen speed) | `const {s} = useCam()` |
| `<DirBlur sigma angle cross style>` | directional blur along `angle`; untouched under 0.3. Box style must contain the children and must not rotate | `<DirBlur sigma={8} angle={30} style={{position: 'absolute', left: 0, top: 0, width: 400, height: 300}}>` |
| `<MotionBlur prev cur camScale>` | DirBlur from two positions | `<MotionBlur prev={dotAt(f - 1)} cur={dotAt(f)}>` |
| `<AxisBlur sx sy inline>` | axis blur with no layout change (A7 roll, A15 digit) | `<AxisBlur inline sy={4}>8</AxisBlur>` |
| `sigmaFor(prev, cur, s)` | `{v, sigma, angle}` | `sigmaFor(a, b, cam.s).sigma` |
| `rackSigma(f, start, dur, from, to, curve)` | rack focus σ (min 8 frames) | `rackSigma(frame, 0, 30, 8, 0, 'C4')` |
| `dofSigma(k, focusK)` | DOF σ; only while focus or depth animates | `dofSigma(0.5, focusAt(f))` |
| `<Focus sigma>` | isotropic focus blur, untouched under 0.3 | `<Focus sigma={rackSigma(frame, 0, 30, 8, 0, 'C4')}>` |

## elements.tsx

All movers share these props: `x y rot scale op` (rest pose), `enter`, `hover`,
`path`, `offset`, `blur` (default true). Order: path, then entrance, then hover,
then offset.

| helper | what | example |
|---|---|---|
| `<Element id x y w rot flip kicks z>` | a PNG from `public/el/` placed by centre. `E02-nohand` is the stopwatch with the hand painted out | `<Element id="E02" x={1700} y={900} w={240} rot={-9} hover={{i: 1}} />` |
| `enter` (F1) | `{start, dur=24, from \| dx/dy, xCurve='C4', yCurve='C1', rotFrom, scaleFrom, lean=true}`. Leans into its travel (0.12°/px·f, max 12°), lands upright | `enter={{start: 36, dur: 20, from: {x: 2240, y: -260}, rotFrom: 20}}` |
| `hover` (F2) | `{i, amp=12, rotAmp=1.5, hz=0.25, phase, from, local}`; φ = i·2.4, global frame | `hover={{i: 2, amp: 6}}` |
| `path` (F3) | `{d, start, dur, curve='C4', orient, rotOffset}` along an SVG path; `orient` turns to the tangent; hover bobs across the tangent | `path={{d: 'M2350,1150 Q1900,860 1560,900', start: 60, dur: 12, orient: true, rotOffset: 172}}` |
| `offset(f)` | your own extra motion on any curve: `{dx, dy, drot, scale, op}` | `offset={(f) => ({dy: tween(f, 28, 36, 'C4', 0, 40), drot: tween(f, 28, 36, 'C4', 0, 26)})}` |
| `kicks` | print kick frames (second ink 3 → 6px, back by +8f on C8; PNGs show a flat BLUE copy only during the kick) | `kicks={[22]}` |
| `<RisoBlob x y r color second shapeRot kicks>` | the style-frame blob with grain + second ink (+3, −3) | `<RisoBlob x={210} y={170} r={150} hover={{i: 0}} />` |
| `<RisoShape d w h color second grain kicks>` | any code shape, `d` centred on 0,0 | `<RisoShape x={680} y={762} w={92} h={56} d={roundRectPath(92, 56, 14)} />` |
| `blobPath(r) pillPath(w,h) roundRectPath(w,h,r) circlePath(r)` | shape paths centred on 0,0 | `pillPath(280, 150)` |
| `<YouDot x y d color prev landAt axis>` | the dot; `prev` = its position one frame ago (smear capsule over 12 px/frame, length d + 0.5v, max 4d); `landAt` = C8 squash, A 0.3, 17f | `<YouDot x={p.x} y={p.y} d={22} color={INK} prev={dotAt(frame - 1)} landAt={55} />` |
| `<Mover w h …>` | the motion system around any children | `<Mover x={900} y={330} w={560} h={300} enter={…}><Card /></Mover>` |
| `poseAt(m, f, shotStart)`, `useMotion(m)` | the pose maths, for things you draw yourself | `poseAt({x: 0, y: 0, path}, f).x` |
| `pngPoint(id, place, px, py)` | screen point of a PNG pixel for a placed element | `pngPoint('E02-nohand', {x: 600, y: 560, w: 620}, E02_HUB.x, E02_HUB.y)` |
| `E02_HUB`, `E02_DIAL_R` | stopwatch hub (432.5, 670) and dial radius 318 in PNG px. At w 620, c(600, 560): hub (597.9, 645.8), dial radius 226 | |
| `EL_SIZE`, `elHeight(id, w)` | natural PNG sizes | `elHeight('E15', 300) // 140` |
| `readingInk(ground)` | INK on OFF, OFF on anything else | `readingInk(OFF) // INK` |
| `kickOffset(f, kicks)`, `kickAmount(f, kicks)` | the kick envelope for your own shapes | `kickOffset(frame, [66, 86])` |
| `INK_PAIRS` | ink + second ink per ground | `INK_PAIRS.onInd // [BLUE, INK]` |

## type.tsx

Every component takes `start` (local frame) and a curve id. `style` is the
typography; `pos` places the block (`{position: 'absolute', left, top}`).

| helper | technique | example |
|---|---|---|
| `<LetterPop>` | A1, C3 per letter, stagger min(2, 6/(n−1)), rise 0.4 cap, stretch 1.12, clipped at the baseline | `<LetterPop text="EARLY" start={4} stagger={1.5} pos={{position: 'absolute', left: 160, top: 438}} style={{fontFamily: FONT.display, fontWeight: 700, fontSize: 330, lineHeight: 0.92, letterSpacing: '-0.02em', color: INK}} />` |
| `<WidthInflate>` | A2, Mona wdth 75→125 + wght 400→900 on C7, fixed-width centred box; `scaleX` also scales by the curve; `deflate` sags on C5 | `<WidthInflate text="VOLUME" start={0} scaleX width={1920} style={{fontSize: 280, color: INK}} />` |
| `inflateAxes(p)` | the A2 variation string, for copies you draw | `fontVariationSettings: inflateAxes(p)` |
| `<WeightBreath>` | A3, Zodiak wght from → to on C4, optional rise | `<WeightBreath text="they were earlier." start={44} dur={12} from={100} to={400} rise={27} style={…} />` |
| `<OutlineToFill>` | A4, stroke draws per glyph (C4, 18f), fill snaps on (2f), outline holds 6f. SVG text: `pos` places the svg | `<OutlineToFill text="29 wallets." start={2} color={OFF} style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 64}} />` |
| `<Echo copies lag opacities offset>` | A5, children redrawn frozen at f − 2i at 0.6 … 0.08 | `<Echo lag={2} offset={(i) => ({left: i * 70, top: -i * 22})}><Card /></Echo>` |
| `<Replicate steps render>` | A6, tiles born at their parent and sliding to cells on C2; blur by speed | `<Replicate steps={[{at: 0, cells: [{x: 960, y: 540}], w: 360}, {at: 9, cells: […], w: 288}]} render={(i, w) => <Chip w={w} />} />` |
| `<SlotSwap words rolls lineHeight>` | A7, each roll has its own curve; vertical σ 6 or `'speed'` while over 12 px/frame | `<SlotSwap words={['HIDDEN BAGS.', 'BUNDLES.', 'FAKE VOLUME.']} lineHeight={140} rolls={[{at: 36, curve: 'C6', dur: 4}, {at: 64, curve: 'C1', sigma: 'speed'}]} style={…} />` |
| `<LetterSwap from to at>` | A8, hard cut; unchanged letters keep their pixels | `<LetterSwap from="HOLD" to="SOLD" at={22} style={…} />` |
| `<SplitSlide>` | A9, 3 bands, alternating, 240px, C2, stagger 1f | `<SplitSlide text="EXIT LIQUIDITY:" start={26} style={…} />` |
| `<MaskRise lines>` | A10, rises out of a slot at the baseline, C1, stagger 3f; `progressShift` starts mid-curve | `<MaskRise lines={['YOU’RE']} start={0} progressShift={3} style={…} />` |
| `<StretchSnap dx dy>` | A11, C2 drop, 1.18/0.92 at peak speed, 0.9/1.06 on land, rest by land + 4 | `<StretchSnap start={30} dy={-114}><div style={…}>minute one.</div></StretchSnap>` |
| `<Typewriter rate cursor>` | A14, chars per frame, block cursor 12/12; full width reserved | `<Typewriter text="bought 20s before the call." start={30} rate={2} style={…} />` |
| `typeEnd(text, rate)` | last frame of a typewriter line, relative to its start | `typeEnd('selling 4 min after.', 2) // 9` |
| `<CounterRoll from to dur prefix suffix format>` | A15, Monaspace, units digit σ 4 while it changes > 1/frame | `<CounterRoll from={0} to={128} start={0} dur={28} prefix="$" suffix="M" style={{fontSize: 300}} />` |
| `<ParticleDissolve>` | A16, real DOM text clipped behind a C5 front; released dots drift on `driftCurve` (C5) with noise2D wander and fade over 12f. Give the same font as the DOM text | `<ParticleDissolve text="YOU" start={74} dur={12} drift={300} color={OFF} font={{family: "'Zodiak'", size: 400, weight: 700, letterSpacingEm: -0.03}} lineHeight={1} boxWidth={1920} pos={{position: 'absolute', left: 0, top: 380}} />` |
| `<TrackingCollapse left right gapFrom gapTo>` | A18, gap closes on C4, pair centred | `<TrackingCollapse left="AN" right="ALTERNATIVE" gapFrom={417} gapTo={37} start={4} dur={36} style={…} />` |
| `<NervousBaseline amp end>` | A19, C10 per letter, phase i·1.7 | `<NervousBaseline text="YOU" start={40} end={74} amp={2} style={…} />` |
| `<Redaction>` | A20, bar wipes from the left on C2 and stays | `<Redaction start={30} left={146} top={470} width={1180} height={262} color={OFF} />` |
| `FONT_METRICS`, `baselineEm(font, lh)`, `capTopEm(font, lh)`, `fontKeyOf(family)` | hhea metrics read from the font files; place dots and masks by maths | `top + baselineEm('zodiak', 0.92) * 330 // EARLY's baseline` |
| `chyronStyle(ground, size)`, `chyronColor(ground)` | MOTION-PLAN 1.6 chyron type and colour | `<Typewriter text="@bubblemaps · $CATE" start={100} rate={2} style={chyronStyle(INK)} />` |

A12 (crop scroll) and A13 (colour flip) need no component: `tween` on `left`,
and `ShotFrame`'s `bg` table.

## transitions.tsx

| helper | transition | example |
|---|---|---|
| `whipOut(f, start, dur, dist)` | B6 out, C5: S06 speeds 0, 1, 4, 11, 23, 45, 88, 175, 361, 692 | `cx: 960 - whipOut(f, 70, 10, -1400)` |
| `whipIn(f, start, dist)` | B6 in, `dist·(1 − C1)` | `x: whipIn(frame, -1, 1400)` |
| `<ShapeWipe>` | B7, F1 arc then C3 growth to cover; BLUE edge only, blur by speed | `<ShapeWipe from={{x: 2120, y: 1180}} to={{x: 1620, y: 930}} enterStart={78} enterDur={6} growStart={84} growTo={16.5} w={280} h={150} color={OFF} />` |
| `<RisoBand start behind>` | B10, slanted 12°, C6 10f, grain on the band only, flat ground behind its trailing edge | `<RisoBand start={150} behind={IND} />` |
| `morphPath(t, fromD, toD)` | B8 / A17 via `interpolatePath` | `morphPath(ease(f, 12, 18, 'C4'), circleD(812, 685, 12), boltPath(656, 540, 220))` |
| `BOLT_D`, `BOLT_PTS`, `boltPath(cx, cy, h)`, `circleD(cx, cy, r)` | the v1 bolt (viewBox 32×48), scaled and centred | `boltPath(656, 540, 220)` |
| B5 push into the 0 | camera: `camTrack` key with `about` on the stem, curve C5 | `{at: 59, s: 44, about: STEM, curve: 'C5', dur: 16}` |

## beat.ts (v3)

One music track at 120 bpm, 4/4: a beat is 12 frames, a bar 48. The grid is
global (film frame 0 = beat 0). Inside a shot use `useGlobalFrame()` or add
`useShotStart()` to get onto it.

| helper | what | example |
|---|---|---|
| `BPM BEAT HALF BAR` | 120, 12, 6, 48 frames | `start + BEAT` |
| `beatFrame(n)`, `beatOf(f)` | beat n → frame, frame → beat (fractional) | `beatFrame(42) // 504` |
| `snap(f, grid)`, `nextBeat(f, grid)` | nearest / next grid frame (grid = BEAT by default; HALF or BAR) | `snap(130) // 132` |
| `onBeat(f, grid)`, `sinceBeat(f)` | is f on the grid; frames since the last beat | `sinceBeat(gf)` |
| `pulse(f, len)` | 1 → 0 decay over `len` frames after each beat, for framing pumps only | `scale = 1 + 0.02 * pulse(gf)` |
| `toLocal(g, shotStart)` | global frame → local | `toLocal(beatFrame(42), useShotStart())` |

Land hits (a word landing, a number stopping, a cut) on a beat in global
frames. A hit at local frame L is on the grid when `onBeat(L + useShotStart())`.

## focus.tsx (v3 eye path)

Every shot declares its eye path as a focal track in screen px, one key per
beat of attention. Place each new element at or next to `focusAt(f)`; move the
focus only by moving something from the old point to the new one.

| helper | what | example |
|---|---|---|
| `FocalKey` | `{at, x, y, dur=12, curve='C4', label}`; the move into a key runs over `dur` frames ending at `at` | `{at: 36, x: 960, y: 600, dur: 12, label: 'price'}` |
| `focusAt(f, keys)` | the eye's point at f (holds before the first key, after the last) | `const p = focusAt(frame, FOCUS)` |
| `focusSpeed(f, keys)` | px/frame of the focal point | |
| `checkFocus(keys, {maxSpeed, allowOutside})` | list of problems: keys out of order, a key outside the central third (640..1280 × 360..720) unless its label is allowed, speed over 83 px/frame | `console.log(checkFocus(FOCUS))` |
| `focusGap(a, b)`, `CUT_GAP_MAX` | distance between the last point of one shot and the first of the next; keep it under 120 px | |
| `inCentralThird(p)`, `CENTRAL` | the central-third box | |
| `<FocusGuide keys frame show>` | review overlay: magenta ring at the focal point + the central-third box. Off unless `show`; never ship it on | `<FocusGuide keys={FOCUS} frame={frame} show={false} />` |
| `MIN_READ_FONT`, `MIN_CREDIT_FONT` | 64 px for anything read, 40 px for a short credit | `fontSize: Math.max(MIN_READ_FONT, 72)` |

Export your track as `export const FOCUS: FocalKey[]` from your shot file, so
the neighbouring shots and the review can import it and check the cut gaps.

## handoff.ts

Shared numbers across cuts: `DOT_S09_END`, `DOT_S15_END` (≈, from the plan),
`S07_PHONE`, `S07_CARD`, `PHONE_HOVER_INDEX`. When your shot measures the real
value, report it; the foundation updates the constant so both sides agree.

## Checking your shot

```bash
free -g                                   # before any render
cd /home/hyprayush/Documents/zerufinance/zaps-video/v2/remotion
npx tsc --noEmit
npx remotion still S12 /tmp/s12-f86.png --frame=86          # one frame
npx remotion render S12 /tmp/s12.mp4 --concurrency=1         # one shot
```

Each registered shot is its own composition (local frames) and also plays
inside `Master` at its SHOTS.json frames, with the same global hover phase.
Never render `Master` while another render runs.
