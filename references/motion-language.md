# Motion language

The technique library for a text-led motion-design film at 24fps, master
1920x1080, vertical 1080x1920. Every number is measured (frame grabs and cut
detection on the reference ads), taken from a cited source, or derived on the
line where it appears. The measuring scripts are in `templates/remotion/tools/`.

It was written for one 60-second ad (see `zaps-example.md`). Brand words in the
examples are marked as examples; swap in your film's own. Re-run the research
for each new film and add to this file; do not treat it as complete.

The fixes for the slideshow look, in one paragraph: type is the picture, not a
caption on top of one. Every shot either holds long on purpose or cuts fast on
purpose. Nothing fades in by default. Texture lives on objects. The background
colour is a cut tool.

---

## 0. Stack notes

Written against **Remotion 4.0.271**. Check your version:

| need | status at 4.0.271 | what to do |
|---|---|---|
| `@remotion/transitions`, `@remotion/motion-blur`, `@remotion/paths`, `@remotion/noise`, `@remotion/layout-utils` | separate packages | install each at exactly your `remotion` version; Remotion warns when versions differ |
| `Easing.spring()` inside `interpolate()` | added in 4.0.476 ([docs](https://www.remotion.dev/docs/easing)) | on older versions use `spring()` directly; every curve below is written for `spring()` |
| `<TransitionSeries.Overlay>` | added in 4.0.415 ([docs](https://www.remotion.dev/docs/transitioning)) | on older versions build overlays as a plain `<Sequence>` on top, centred on the cut frame |

`TransitionSeries` transitions shorten the timeline: A 40f + B 60f with a 30f
transition = 70f ([docs](https://www.remotion.dev/docs/transitioning)). Budget
for it in the board, or the ad comes out short.

Fonts: pick variable fonts. A width axis (`wdth`) makes stretch and squeeze
techniques possible; a weight axis (`wght`) makes weight morphs possible. The
example film used a display serif with `wght` 100 to 900, Mona Sans VF
([github/mona-sans](https://github.com/github/mona-sans), `wght` 200 to 900,
`wdth` 75 to 125, a 1.67x width range) and a mono for numbers. Read the axes
from the font file (fontTools) before you plan a morph; do not trust a
marketing page.

---

## 1. Reference ads (14 studied)

Cut counts come from `ffmpeg` scene detection at threshold 0.35. It catches hard
cuts and misses designed transitions (a morph or a word swap does not register),
so a low count means "few hard cuts", not "slow".

| ad | shots | median shot | longest hold |
|---|---|---|---|
| Wise design system | 57 | 0.72s | 9.6s |
| Monzo "Money feels different" | 40 | 0.74s | 7.4s |
| OpenAI "Refreshed." | 38 | 0.81s | 27.9s |
| Robinhood "new dawn" | 33 | 0.92s | 8.3s |
| Arc 1.0 | 17 | 1.53s | 5.1s |
| Phantom brand identity | 23 | 1.80s | 7.5s |
| Notion AI | 12 | 3.29s | 12.2s |
| Raycast "Coming 2026" | 4 | 9.59s | 13.6s |
| Linear Releases | 1 | 30s | 30s |
| Coinbase QR | 2 | 29.9s | 59.8s |

The pattern that matters: **every one of them has a long hold.** Even Wise, the
fastest, sits on one idea for 9.6s. Fast only reads as fast next to slow.

### 1.1 Coinbase · "QR Code" (Super Bowl LVI, 2022)
[youtube.com/watch?v=F90XcAzyzsQ](https://www.youtube.com/watch?v=F90XcAzyzsQ) (re-upload) · frames `coinbase-qr-1s/30s/57s.jpg`
- **First 3s:** a QR code is already bouncing on a black field, screensaver style. Nothing else.
- **Steal:** one element on an empty field for 55s, which turns a hold into tension (0 to 55.9s). The code changes colour on each wall hit, so colour is the beat. A hard switch to a full-bleed blue end card at 55.9s.

### 1.2 Linear · "Introducing Linear Releases"
[youtube.com/watch?v=6dIwFoQ0eVg](https://www.youtube.com/watch?v=6dIwFoQ0eVg) · `linear-releases-1s/10.5s/22s.jpg`
- **First 3s:** a slow push along branching white lines on black, shallow focus, issue labels drifting past.
- **Steal:** one camera move, zero hard cuts in 30s. Focus falloff does the hierarchy. Mono caps with a block cursor: "RELEASES █" (22s), "AVAILABLE █" (24s).

### 1.3 Phantom · "Introducing Phantom's new brand identity"
[youtube.com/watch?v=ujyqFCYnxXo](https://www.youtube.com/watch?v=ujyqFCYnxXo) · `phantom-brand-1s/4.2s/5.5s/48s.jpg`
- **First 3s:** soft violet ellipses drift at three depths (blur = depth); the ghost enters at 0.75s with a thought bubble.
- **Steal:** odd soft shapes at set depths. A rounded lavender card arrives as a wipe (4.1s). Dots morph into letters to build the wordmark (5.7 to 6.3s). The background flips dark, lavender, cream, yellow ("Meet", 48s), pink.

### 1.4 Arc · "Arc 1.0 | Everything or nothing"
[youtube.com/watch?v=n5Vwrj1gEWs](https://www.youtube.com/watch?v=n5Vwrj1gEWs) · `arc-1-4.5s/8s/24s.jpg`
- **First 3s:** archival film of a plane launching off a tower and dropping.
- **Steal:** a big serif "1.0s" laid over the footage (4.5s). Single words on black ("everything", 8s) between footage cuts. Median shot 1.53s with no shot under 0.5s: fast, never frantic.

### 1.5 Raycast · "New Raycast. Coming 2026"
[youtube.com/watch?v=Mi173xGb0ZA](https://www.youtube.com/watch?v=Mi173xGb0ZA) · `raycast-2026-3s/28.5s/34s/35.5s.jpg`
- **First 3s:** black-and-white macro of soft folds; a search bar slides in, cursor blinking.
- **Steal (the model for a closing tease):** "NEW ___" with the second word swapped in place, tiny mono caps on black (28.3 to 31.9s). Measured holds: 14 frames for the first item, then 10. The gap between NEW and RAYCAST closes (32 to 33.9s), then "COMING 2026" lands in italic (34.5s). A 13.6s opening shot pays for the fast ending.

### 1.6 Robinhood · "It's a new dawn at Robinhood"
[youtube.com/watch?v=i7rPKY5FxNM](https://www.youtube.com/watch?v=i7rPKY5FxNM) · `robinhood-dawn-0.5s/2s/6s/36s.jpg`
- **First 3s:** extreme close-ups of letter outlines with bezier handles, about one every 0.5s; cut to white; "Robin hood" closes its gap (2.0s); the frame floods neon (2.25s).
- **Steal:** zoom out from glyph construction to the word. Colour flood as a cut. A burst that accelerates: cuts at 0.23s, then 0.1 to 0.15s apart (14.77 to 15.95s). A mosaic wall where every scene is one tile (36s).

### 1.7 Figma · "Config 2026, refreshed"
[youtube.com/watch?v=SROdrbZ8A8Q](https://www.youtube.com/watch?v=SROdrbZ8A8Q) · `figma-config-2026-0.75s/2.5s/14s/16s.jpg`
- **First 3s:** one cyan square on black bursts into stippled cyan shapes and speckle dust, which assemble into blob letters and turn off-white at 2.25s.
- **Steal:** the stipple texture lives on the shapes, never on the frame or the reading type. Big numbers alone on flat colour ("125+" 14s, "10k+" 16s). Background colour flips on each number.

### 1.8 Vercel · "Vercel Ship 2024"
[youtube.com/watch?v=PHvw0IP7dEU](https://www.youtube.com/watch?v=PHvw0IP7dEU) · `vercel-ship-2024-1s/3.5s/5.3s/6.3s.jpg`
- **First 3s:** a triangle condenses out of a halftone dot field on black.
- **Steal:** sliced letter fragments assemble into "SHIP" (3.0 to 4.0s). A letter disintegrates into particles at one edge (4.6 to 6.3s). Tilted macro on type with shallow focus (6.3s, 12s). A mono date line whose second line brightens a beat later (20 to 22s).

### 1.9 OpenAI · "Refreshed."
[youtube.com/watch?v=k3d_xeVxEOE](https://www.youtube.com/watch?v=k3d_xeVxEOE) · `openai-refreshed-22.5s/25s/29s/31s.jpg`
- **First 3s:** white field. One black dot appears at 0.25s and holds. "What" types out beside it at 2.0s.
- **Steal:** outline and filled glyph side by side, C, S, ?, i (23.5 to 27.5s). The glyph set multiplies and shrinks on 3-frame steps (27.5 to 30s). A single "a" morphs weight over a construction grid (30.5 to 32s). 27.9s without a hard cut, then 10 cuts in 2.03s (5.6 frames each at 24fps).

### 1.10 Kraken · "Crypto Makes the World Go Forward"
[youtube.com/watch?v=-Kuf1t5P7fk](https://www.youtube.com/watch?v=-Kuf1t5P7fk) · `kraken-forward-0.5s/12.4s/24s.jpg`
- **First 3s:** a baboon spins a globe, subtitle "Money makes the world go round"; cuts at 1.64, 1.80, 2.56s.
- **Steal:** a problem-then-alternative shape in 30s (problem 0 to 10s, "WHAT IF" from 10s). A line built word by word on dark violet, a new chunk on every 0.59s sample (14 frames) from 10.6 to 12.4s. A censor bar over a face (6s). Caution: its type is small and sits there; it builds, it never moves.

### 1.11 Notion · "Introducing the new Notion AI"
[youtube.com/watch?v=S92KX8-Hmlc](https://www.youtube.com/watch?v=S92KX8-Hmlc) · `notion-ai-4.4s/6s/7.6s.jpg`
- **First 3s:** mascot face on a blue panel, cut to off-white, "Meet the *new* Notion AI" with "new" underlined by a drawn stroke.
- **Steal:** a fixed stem "One AI tool to" with a chip that rolls vertically under motion blur, a new chip on every 0.4s sample (10 frames) from 4.4 to 7.4s, resolving to "do it all." (7.6s).

### 1.12 Wise · "Meet the new Wise design system"
[youtube.com/watch?v=x59J0l2EjAs](https://www.youtube.com/watch?v=x59J0l2EjAs) · `wise-design-5s/8.7s/30.4s/56s.jpg`
- **First 3s:** "Going places?" small on lime, the two words on different baselines; cut at 1.56s to a pill button that fills with texture.
- **Steal:** one-letter wordplay on hard cuts with a background flip each time: YES→YEN (29.5s), WIN+WON (30.25s), DOLLARS↓DONG (31.25s). HERE (5.0s) becomes THERE (7.0s). "EVERYWHERE" set larger than the frame and scrolled past (8.7s). A burst at a steady 0.44s (10.6 frames) from 14.5 to 18.0s.

### 1.13 Monzo · "Money feels different on Monzo"
[youtube.com/watch?v=pOUs63Qc80k](https://www.youtube.com/watch?v=pOUs63Qc80k) · `monzo-different-0.5s/1.5s/4.8s.jpg`
- **First 3s:** a man slumps at his desk; "money" slams in huge and white at the top (1.0s) and stays.
- **Steal:** one word locked to the frame while 40 shots cut behind it. "money" becomes "monzo" on a hard cut with a flip to red (4.75s). The locked word is why a 0.74s median never feels messy.

### 1.14 Scholar for Mercury · "Banking Should Do More" (Motionographer)
[youtube.com/watch?v=JoGfOCpkIOA](https://www.youtube.com/watch?v=JoGfOCpkIOA) · `scholar-mercury-1s/2.5s/7s.jpg`
- **First 3s:** one painted stroke grows on a pale gradient, then bends into a paraglider canopy with a tiny figure hanging under it (1.75s).
- **Steal:** a single textured object reshapes into each story object. A tiny figure gives scale to a huge element. Texture sits on the element; the background stays clean.

### Anti-reference
Sonar brand video, [youtube.com/watch?v=QJieXo4K6lA](https://www.youtube.com/watch?v=QJieXo4K6lA).
Confetti triangles and dots in five colours drift around every line, and
highlight colours change word by word. It is busy without saying anything. See G.

Six more were looked at and dropped as live-action: Stripe Sessions, Dia,
Revolut, Mercury card, Linear Agent, Sonar. To make contact sheets of a new
reference, see `tools/sheet.sh`.

---

## 2. Rules taken from craft sources

| rule | source |
|---|---|
| Anticipation goes opposite to the action "nine times out of ten"; the bigger the action, the bigger and longer the wind-up | [School of Motion, anticipation](https://schoolofmotion.com/blog/understanding-the-principles-of-anticipation) |
| Things with no will (a tipping glass, falling chart) get no anticipation | same |
| Squash and stretch separates amateur from professional work | [School of Motion, squash and stretch](https://schoolofmotion.com/blog/squash-and-stretch-quick-tip) |
| A match cut keeps position, direction and energy. In a 12-frame move cut on frame 6, the next shot starts on frame 7 | [School of Motion, match cuts](https://schoolofmotion.com/blog/match-cuts) |
| Cut a match at the fastest point of the movement | [School of Motion, six transitions](https://schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial) |
| Hard cut for impact, fast action, beat sync, viewpoint switch | same |
| Overshoot is harmonic: frequency fixed, amplitude decays. Bounce is shrinking parabolas that speed up. Never fake a bounce with abs(sin) | [Dan Ebberts, motionscript](https://www.motionscript.com/articles/bounce-and-overshoot.html) |
| Overshoot defaults freq 3, decay 5; a higher frequency gives a smaller overshoot | same |
| Separate X and Y to get arcs and independent eases | [olafmotion, speed vs value graph](https://olafmotion.com/motion-knowledge/speed-graph-vs-value-graph-after-effects/) |
| Productive motion for small things, expressive motion for "occasional significant moments" | [IBM Carbon motion](https://carbondesignsystem.com/elements/motion/overview/) |
| Emotion 51%, story 23%, rhythm 10%, eye trace 7%, 2D plane 5%, 3D space 4% | [Murch, Rule of Six, via StudioBinder](https://www.studiobinder.com/blog/walter-murch-rule-of-six/) |
| Whip: same direction in both shots, cut mid-blur | [No Film School](https://nofilmschool.com/how-to-do-a-whip-pan) |
| Rig joints round, anchor at the joint centre; parent tip to root (hand, elbow, shoulder) | [Duik Ángela auto-rig](https://duik.org/guide/Angela-pre/guide/bones/autorig/) |
| Misregistration of 2 to 5px reads as print; above 8px it reads as a mistake | [CodeFronts riso texture](https://codefronts.com/design-styles/css-grain-texture/risograph-print-misregistration-texture/) |
| Adults read 238 words per minute silently (non-fiction), meta-analysis of 190 studies | [Brysbaert 2019](https://gwern.net/doc/psychology/linguistics/2019-brysbaert.pdf) |
| Whoosh starts 4 to 6 frames before the cut so its peak lands on the cut frame; a bass hit on the landing frame. Single vendor source, treat as a starting point | [SFXReels](https://sfxreels.com/sounds/transitions-whooshes/whoosh-cinematic/) |
| Use the graph editor or you do not control your motion | [Jake Bartlett, Animating With Ease](https://www.skillshare.com/en/classes/animating-with-ease-in-adobe-after-effects-v1/2128437497) |

Speed and blur limits (derived for 1080p at 24fps): a sharp plane moves at most **12 px/frame**; anything under
text being read moves at most **4 px/frame**; fast moves up to **83 px/frame**
carry shutter blur σ = 0.144 · v; over 83 px/frame only on content leaving
frame, for at most 4 frames.

### Two derived constants used everywhere

**Reading time (for a first-time viewer).** 238 wpm (3.97 words/s) is a
skilled reader on running text about a subject they know. A first-time viewer
of a moving ad first has to find the line, then read it, then link it to the
picture. So a line is readable when it has been still for **1.2 s + 0.3 s per
word**, counted from the frame it settles (60 fps: 72 + 18 × words frames; 24
fps: 29 + 7 × words). The old `max(10, 6 × words)` frames gave a 4-word line 0.4
s at 60 fps, and the Spawnpad film built on it was rejected as "way too fast …
you are not letting the user read" (lessons 27). Screens: 1.5 s still before
the cursor moves; a tap's answer 1.2 s; a concept change 1.5 s after it settles.

**Highest oscillation.** At 24fps a cycle needs 4 frames to read as a wave
(fewer, and up/down/up/down per frame reads as flicker). 24 / 4 = **6 Hz cap**
on any jitter, shake or vibration.

---

## A. Text animation library (20)

Frames at 24fps. "Land" = the frame the motion settles within 1% of rest. Curves
are named in section C. Timings and curves are measured or derived. Travel
distances and scale factors (240px, 1.18x and similar) are starting values to
tune against rendered frames, not derived constants.

**A1 · Letter pop.** Letters rise 0.4 cap heights from a baseline mask, overshoot
10%, settle.
- Feel: alive, confident, a little cheeky.
- Params: C3 per letter (lands frame 12, peak +10.5% on frame 5). Stagger `s = min(2, 6 / (n − 1))` frames for n letters, so the last letter lands by frame 18 (12 + 6). 18 frames is the read time of a 3-word line, so the entrance never takes longer than reading would. A 7-letter word gets s = 1.
- Remotion: split into `<span style={{display:'inline-block'}}>`; each letter `spring({frame: frame − i*s, fps, config: C3})` drives `translateY` and `scaleY` (stretch 1.12 while rising, see A11).
- Ref: Phantom wordmark build, 5.7 to 6.3s.

**A2 · Width inflate.** A word gets wider and heavier in place, then collapses.
- Feel: hype, then air coming out. (Example: "fake volume".)
- Params: Mona Sans `wdth` 75→125 and `wght` 400→900 on C7 (peak +25% over target on frame 10, settles frame 35), then back down on C5 over 18 frames.
- Remotion: ``style={{fontVariationSettings: `'wdth' ${w}, 'wght' ${g}`}}`` with w, g from `interpolate(spring(...), [0,1], [75,125])`. Width changes line length, so centre the word with `textAlign:'center'` on a fixed-width box, or it walks.
- Ref: OpenAI single "a" weight morph, 30.5 to 32s.

**A3 · Weight breath.** Weight only, 300→800 and back, width fixed.
- Feel: a held breath; emphasis without movement.
- Params: Zodiak `wght` (its only axis) on C4, 36 frames each way.
- Remotion: as A2 with Zodiak.
- Ref: OpenAI 30.5s.

**A4 · Outline to fill.** The word draws as an outline, then fills.
- Feel: something built in advance, a blueprint.
- Params: stroke draws in 18 frames on C4; fill snaps on in 2 frames (opacity 0→1); outline holds 6 more frames, then goes.
- Remotion: glyph paths via `opentype.js` (`font.getPath(text, x, y, size).toPathData()`), then `evolvePath(progress, d)` from `@remotion/paths` returns `strokeDasharray` and `strokeDashoffset`. Cheap version for straight text: `WebkitTextStroke: '2px #EEF0F4'` with `color: transparent`, then fade colour in.
- Ref: OpenAI outline/fill pairs, 23.5 to 27.5s; Robinhood bezier outlines, 0 to 1.5s.

**A5 · Echo copies.** The word leaves 5 discrete copies behind it, each fainter.
- Feel: repetition, an echo chamber.
- Params: 5 copies, each lagging 2 frames, opacity 0.6, 0.45, 0.3, 0.18, 0.08. Discrete copies, not a smear.
- Remotion: render the word 5 times with `frame − 2*i` fed into its own animation. `<Trail layers lagInFrames trailOpacity>` gives a smear instead; use it only for speed, not for the echo look ([Trail docs](https://www.remotion.dev/docs/motion-blur/trail)).
- Ref: Remotion Trail docs.

**A6 · Replicate grid.** One element copies itself into a grid that fills the frame, each copy smaller.
- Feel: scale, a crowd that is really one thing.
- Params: count doubles every 3 frames (1, 2, 4 ... 1,024 in 30 frames); size shrinks by `1/√2` per step so total ink stays even.
- Remotion: one component, `Array.from({length: n})` laid out by index; n = `2 ** Math.floor(frame/3)`. Over 1,024 copies, switch to `<canvas>` for render time.
- Ref: OpenAI glyph set multiplying, 27.5 to 30s.

**A7 · Slot swap.** The last word of a fixed line rolls vertically to the next word, under motion blur.
- Feel: a list that keeps going; inevitability.
- Params: hold 14 frames on the first item, then 10 per item (Raycast, measured). Roll 4 frames on C6 with vertical blur σ 6px on the 2 middle frames.
- Remotion: mask box with `overflow:hidden`, words stacked in a column, `translateY` to index × line height; `filter: blur(0 6px)` is not valid CSS, so use an SVG `feGaussianBlur stdDeviation="0 6"`.
- Ref: Notion chip, 4.4 to 7.4s; Raycast, 28.3 to 31.9s.

**A8 · One-letter swap.** A single letter flips and the word means its opposite.
- Feel: a punchline. The turn.
- Params: hold the first word `6 × 1 + 10 = 16` frames; the changed letter flips on a hard cut (0 frames) together with a background flip; hold the new word 16 frames. Example pairs: HOLD→SOLD, PUMP→DUMP.
- Remotion: two strings, switch at frame N; keep every other letter on the same pixel. Use Monaspace or tabular figures if letter widths would shift the rest.
- Ref: Wise WIN+WON, YES→YEN, 29.5 to 31.3s; Monzo money→monzo, 4.75s.

**A9 · Split and slide.** The word is sliced into horizontal bands that slide in from opposite sides and lock.
- Feel: assembled, mechanical, a little violent.
- Params: 3 bands, alternating direction, travel 240px each; C2 slam (lands frame 5); bands staggered 1 frame.
- Remotion: 3 copies of the word, each `clipPath: inset(top% 0 bottom% 0)`, `translateX` from `interpolate(spring)`.
- Ref: Vercel "SHIP" fragments, 3.0 to 4.0s.

**A10 · Baseline mask rise.** Each line rises out of an invisible slot under its baseline.
- Feel: clean, editorial, premium. The default entrance when nothing else fits.
- Params: travel 1.1 × cap height; C1 (lands frame 8); lines staggered 3 frames.
- Remotion: wrapper `overflow:hidden` with height = line height; inner `translateY` from 110% to 0.
- Ref: Kraken "WHAT IF" build, 10.6 to 12.4s (word-chunk cadence 14 frames).

**A11 · Stretch and snap.** The word stretches along its direction of travel and snaps back on landing.
- Feel: weight and speed. Type with a body.
- Params: scaleY 1.18 / scaleX 0.92 at peak speed, squash 0.9 / 1.06 on the land frame, back to 1 by land + 4. Keep the product of X and Y near 1 so volume holds.
- Remotion: derive scale from the spring's velocity: `v = spring(f) − spring(f−1)`; `scaleY = 1 + k·v`.
- Ref: [School of Motion, squash and stretch](https://schoolofmotion.com/blog/squash-and-stretch-quick-tip).

**A12 · Oversize crop scroll.** A word set larger than the frame slides past; only part is ever visible.
- Feel: too big to take in. Scale without a number.
- Params: cap height 1.3 × frame height; constant speed (linear) at 12 px/frame, the sharp limit, because the word is being read while it moves. No blur.
- Remotion: absolutely positioned text, `translateX` linear in frame.
- Ref: Wise "EVERYWHERE", 8.7s; Robinhood glyph close-ups, 0 to 1.5s.

**A13 · Colour flip on the beat.** The word stays; the background and ink swap on a hard cut.
- Feel: a click, a verdict.
- Params: 0-frame cut. Use 3 or 4 fixed ink/ground pairs from the brand palette. The brand accent colour appears only behind the brand mark.
- Remotion: one background `<AbsoluteFill>` whose colour is a lookup by frame.
- Ref: Monzo 4.75s; Figma 14 to 18s; Wise throughout.

**A14 · Mono typewriter.** Mono caps type out with a block cursor, one character per frame.
- Feel: a terminal, a log, evidence.
- Params: 1 char/frame; cursor blinks 12 on, 12 off (1 Hz); second line types 6 frames after the first ends.
- Remotion: `text.slice(0, frame − start)`; cursor is a `█` span with opacity from `Math.floor(frame/12) % 2`.
- Ref: Linear "RELEASES █", 22s; Vercel date line, 20 to 22s.

**A15 · Counter roll.** A number climbs digit by digit, the last digits spinning fastest.
- Feel: money moving, a value climbing.
- Params: value on C4 over 36 frames; digits in Monaspace Neon so widths do not shift; the units digit shows motion blur σ 4px while it moves faster than 1 digit per frame.
- Remotion: `Math.round(interpolate(spring(...), [0,1], [a,b]))`, formatted with `toLocaleString('en-US')`.
- Ref: Figma "10k+", 16s (static end state).

**A16 · Particle dissolve.** The word breaks into dots from one edge and blows away.
- Feel: gone, drained.
- Params: dissolve front crosses the word in 18 frames on C5; dots drift 120px with `@remotion/noise` `noise2D` offset; dots fade over 12 frames.
- Remotion: draw the word once to an offscreen `<canvas>`, sample pixels on a 6px grid into dot positions (do it in `useMemo`, not per frame), render dots per frame.
- Ref: Vercel "S" dissolve, 4.6 to 6.3s.

**A17 · Dot to letter.** A circle morphs into a letter.
- Feel: a seed becomes the thing. Good for a logo reveal.
- Params: 12 frames on C1; the dot holds 24 frames before it moves (OpenAI holds its dot 1.75s).
- Remotion: `interpolatePath(t, circlePath, glyphPath)` from `@remotion/paths` (from d3-interpolate-path, so point counts may differ).
- Ref: OpenAI dot, 0 to 2.0s; Phantom dots into letters, 5.7 to 6.3s.

**A18 · Tracking collapse.** Two words far apart slide together until they touch.
- Feel: closing in.
- Params: letter-spacing or word gap from 600px to 0 over 20 frames on C4.
- Remotion: animate `gap` on a flex row, or `letterSpacing` in px.
- Ref: Raycast "NEW RAYCAST", 32 to 33.9s.

**A19 · Nervous baseline.** Each letter jitters on its baseline.
- Feel: fake, unstable, something wrong.
- Params: C10, amplitude 2px, each letter phase-shifted by `i × 1.7` rad. Under 6 Hz (see cap). Only on words the viewer has already read.
- Remotion: `translateY = 2 * jitter(frame/fps + i*0.27)` with the C10 sum of sines, or `noise2D('l'+i, frame*0.2, 0)`.
- Ref: Wise "We are" and "Going places?" sit on mixed baselines, 0 to 1.5s and 3.3 to 4.7s.

**A20 · Redaction bar.** A solid bar wipes across a word and stays.
- Feel: hidden on purpose.
- Params: wipe 6 frames on C2; bar is 1.15 × cap height; colour ink on light, off-white on dark.
- Remotion: a `<div>` with `transform: scaleX()` and `transformOrigin: 'left'`.
- Ref: Kraken censor bar, 6s.

---

## B. Transition library (12)

**B1 · Hard cut on the beat.** The default inside a beat.
- Feel: impact, honesty.
- Params: 0 frames. Picture changes on the downbeat; whoosh, if any, starts 5 frames earlier (SFXReels says 4 to 6).
- Remotion: next `<Sequence>` starts on the frame.
- Ref: [School of Motion, six transitions](https://schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial).

**B2 · Shape match cut.** A shape in shot A sits in the same place, size and motion as a different object in shot B (a dot, a coin, the "o" in "volume").
- Feel: "these are the same thing". The audience makes the link.
- Params: cut at the fastest frame of the move; B continues at A's speed for at least 6 frames.
- Remotion: plan both shots in one coordinate space; export the matched object's centre and velocity from A and feed them into B's first frame.
- Ref: [School of Motion, match cuts](https://schoolofmotion.com/blog/match-cuts); Phantom ghost into card, 4.1s.

**B3 · Type as wipe.** A giant word slides across; its trailing edge reveals the next scene.
- Feel: the words push the story forward.
- Params: word crosses 1920px in 14 frames on C6, cut at the middle frame. Average speed 137 px/frame, peak 915 (6.67 × 137), far past the 83 cap, so blur sits at its σ 12 cap and the word is unreadable during the wipe. That is fine: it was read in the previous shot.
- Remotion: shot B rendered under a `clipPath` whose left edge follows the word's right edge.
- Ref: Wise "EVERYWHERE", 8.7s.

**B4 · Colour flood.** A flat colour fills from one point (circle) or one edge, and the next shot is on that colour.
- Feel: a mood switch.
- Params: circle grows from 0 to the frame half-diagonal (1101px) in 8 frames on C2.
- Remotion: `clipPath: circle(r px at x y)`.
- Ref: Robinhood neon flood, 2.25s.

**B5 · Push through a counter.** The camera zooms into the hole of a letter (an "o", a "0") and the next scene is inside.
- Feel: going deeper, into the detail.
- Params: scale grows on log scale from 1 to 40 in 16 frames on C5; cut when the counter fills the frame.
- Remotion: `scale = Math.exp(interpolate(t, [0,1], [0, Math.log(40)]))`, transform-origin on the counter centre.
- Ref: School of Motion "infinite zoom"; Robinhood "OOO" outlines, 1.5s.

**B6 · Whip.** A fast pan with blur, cut in the middle of the blur, the new shot arrives in the same direction.
- Feel: urgency, a jump in place or time.
- Params: 6 frames out on C5, cut, 6 frames in on C1. Over 83 px/frame only on the 2 frames each side of the cut (the general limit is 4). `<CameraMotionBlur shutterAngle={180} samples={6}>`; the docs warn the blur is destructive to colour, so use few samples and never on reading text ([docs](https://www.remotion.dev/docs/motion-blur/camera-motion-blur)).
- Ref: [No Film School](https://nofilmschool.com/how-to-do-a-whip-pan).

**B7 · Odd-shape wipe.** A soft shape (rounded slab, blob, pill) enters and grows until it is the frame.
- Feel: playful, premium. Breaks the grid.
- Params: shape enters on a curve (separate X/Y eases), grows to cover in 12 frames on C3, shot B lives on its colour.
- Remotion: SVG path scaled from its centre; or an `interpolatePath` blob.
- Ref: Phantom lavender card, 4.1s; Figma blob shapes, 0 to 2.5s.

**B8 · Morph.** One shape becomes the next scene's key shape.
- Feel: transformation; "this turned into that".
- Params: 14 frames on C4. Morph silhouettes, never text that must stay readable.
- Remotion: `interpolatePath`.
- Ref: School of Motion morph; Scholar paint stroke into canopy, 1.5 to 1.75s.

**B9 · Particle hand-off.** Shot A dissolves to dots (A16); the dots regroup into shot B's subject.
- Feel: the money left here and went there.
- Params: 18 frames out, 6 frames drift, 18 frames in.
- Remotion: shared dot array; positions interpolated from A's sample grid to B's.
- Ref: Vercel triangle forming out of dots, 0 to 2.7s.

**B10 · Riso ink band.** A textured band with a misregistered second ink sweeps across.
- Feel: printed, made by hand. The one place texture can be loud.
- Params: band crosses in 10 frames on C6; second ink offset 3px (inside the 2 to 5px print range); grain reseeds every 2 frames. Texture on the band only (see F4).
- Remotion: SVG rect with the F4 filter, two copies in indigo and deep blue.
- Ref: Figma stippled shapes, 0 to 2.5s.

**B11 · Cut on exit.** The subject leaves frame fast; it enters the next shot from the opposite edge, same direction and speed.
- Feel: continuous movement across a change of place.
- Params: cut on the frame the subject's trailing edge clears the frame; enter on the next frame (the 12f/6/7 rule).
- Remotion: shared velocity, as B2.
- Ref: [School of Motion, cut on action](https://schoolofmotion.com/blog/six-essential-motion-design-transitions-tutorial).

**B12 · Mosaic pull-out.** The shot shrinks into one tile of a wall of near-identical tiles.
- Feel: you are one of thousands.
- Params: scale 1 → 1/8 in 24 frames on C4 (log scale); tiles fill on 3-frame steps (A6).
- Remotion: the current scene as a component rendered inside one grid cell, other cells as cheaper variants.
- Ref: Robinhood mosaic, 36s.

### When to use a plain cut or a jump cut instead

- **Plain cut:** inside a beat, always. Every shot change that is not a section boundary is a hard cut. A designed transition says "new idea"; using one inside a beat says nothing.
- **Plain cut:** when the next shot is a colour flip (A13). The flip is the transition.
- **Jump cut** (same framing, content jumps): to show something changing that should not change. A count jumps three times in the same frame, 10 frames each (real numbers from the facts file). The sameness of the frame is the evidence.
- **Cut to black, 4 frames:** once, before the turn into the last section. A 4-frame black reads as a breath, not as a broken file (the 10-frame floor is for reading; black has nothing to read).
- **Never** a cross-dissolve between type cards. It is the slideshow look.

---

## C. Curve library (12)

Springs are Remotion `spring()` with `{stiffness, damping, mass}`, measured at
24fps with `tools/spring-measure.cjs` (Remotion 4.0.271). Damping ratio
ζ = damping / (2√(stiffness·mass)); oscillation frequency is the damped natural
frequency. `tools/curves.cjs` plots every curve as ASCII and SVG.

| curve | numbers | ζ | osc. freq / decay | 90% by | peak over | settles (1%) | feel |
|---|---|---|---|---|---|---|---|
| C1 confident land | spring 220 / 26 / 1 | 0.88 | 1.14 Hz, gone after 1 swing | f6 | 0.3% | f8 | sure, finished |
| C2 impact slam | spring 600 / 30 / 0.6 | 0.79 | 3.08 Hz, gone after 1 swing | f3 | 1.7% | f5 | hit, verdict |
| C3 letter pop | spring 300 / 20 / 1 | 0.58 | 2.25 Hz, 2nd swing under 1% | f4 | 10.5% @ f5 | f12 | alive, playful |
| C4 calm glide | bezier (0.4, 0.14, 0.3, 1), 36f | | none | | 0 | f36 | calm, premium |
| C5 tense pull | bezier (0.7, 0, 0.84, 0), 18f | | none | | 0 | ends at full speed | dread, leaving |
| C6 whip | bezier (0.85, 0, 0.15, 1), 10f | | none | | 0 | f10 | snap, urgency |
| C7 pump and dump | spring 140 / 14 / 2.2 | 0.40 | 1.16 Hz, e^(−3.2t) | f6 | 25.4% @ f10 | f35 | inflated, heavy |
| C8 wobble after hit | 1 + 0.35·sin(2π·3t)·e^(−5t) | | 3 Hz, e^(−5t) | | 35% envelope | f17 | ringing |
| C9 weightless hover | 0.5 + 0.5·sin(2π·0.25t) | | 0.25 Hz, no decay | | | loops every 96f | floating |
| C10 nervous jitter | 0.25·sin(2π·5.7t) + 0.15·sin(2π·3.1t+1.3) + 0.1·sin(2π·1.3t+0.4) | | 5.7 + 3.1 + 1.3 Hz, no decay | | | never | unease, fake |
| C11 tension chirp | sin, frequency 1.5 → 6 Hz over 3s, amplitude 30% → 100% | | rising, grows | | | | pressure rising |
| C12 on twos | C4 sampled every 2nd frame | | none | | | f16 | mechanical, stop-motion |

For reference, the Remotion default (100 / 10 / 1) overshoots 16.2% and settles
on frame 22. That is the bounce that makes Remotion work look like Remotion work.
None of the curves here use it.

### Why these numbers

- **C1:** ζ 0.88 keeps overshoot at 0.3%, invisible at 1080p on a 200px cap height (0.3% = 0.6px). Settles in 8 frames, inside a 10-frame swap.
- **C2:** lands in 5 frames. Fast enough that the land frame can sit on a sound hit with 4 frames of build before it; ζ 0.79 gives a 1.7% overshoot you feel more than see.
- **C3:** 10.5% overshoot is 21px on a 200px cap height, clearly visible. ζ 0.58 gives one overshoot (peak f5) and a second one under 1%, so it pops once and stops, where the default spring rings.
- **C4:** Carbon's expressive standard curve, IBM's own pick for "significant moments" ([Carbon](https://carbondesignsystem.com/elements/motion/overview/)). Peak speed 2.23 × average.
- **C5:** an ease-in that ends at full speed (peak slope 6.24 × average). Use it only for things that leave the frame or hand off to a cut.
- **C6:** symmetric expo in-out, peak 6.67 × average in the middle. Its middle frames break the 83 px/frame cap on any long move, which is why a whip cuts there.
- **C7:** a heavy mass (2.2) and low ζ (0.40) give one big overshoot (25%) that rises late (f10) and sinks slowly (f35). That is the shape of a pump.
- **C8:** Ebberts' overshoot defaults: freq 3, decay 5. After 0.5s the ring is at e^(−2.5) = 8% of its start.
- **C9:** 12px amplitude at 0.25 Hz peaks at 2π·0.25·12 = 18.8 px/s = 0.79 px/frame, a fifth of the 4 px/frame reading limit, so it can sit under text. 96 frames per period is a whole number, so loops are seamless.
- **C10:** all three parts under the 6 Hz cap; non-integer ratios so it never visibly repeats.
- **C11:** ends at the 6 Hz cap. A chirp is how a sound designer builds a riser; the picture does the same.
- **C12:** holding each pose 2 frames gives a 12fps feel on a 24fps master. Use for anything rigged or "machine".

### Sketches (value over frames; dashed line in the SVGs = target)

```
C1 confident land (0 to 24f)        C3 letter pop (0 to 24f)
1.0|        ****************        |      ***
   |     ***                    1.0|    **   ***************
   |   **                          |   *
   |  *                            |  *
   | *                             | *
   |*                              |*
   +------------------------       +------------------------

C7 pump and dump (0 to 48f)         C5 tense pull (0 to 24f)
   |     ****                   1.0|                    ****
   |   **    **                    |                  **
1.0|  *        ************         |                *
   | *                              |              **
   |*                               |           ***
   |                                |***********
   +------------------------        +------------------------

C9 weightless hover (0 to 192f)     C11 tension chirp (0 to 72f)
   |  ***         ***               |                    * * *
   | *   *       *   *              |          *  * *  *  * *
   |*     *     *     *    *        | **   * *  *  * * *  *
   |       *   *       *  *         |*  * * *  *  * *  * *  *
   |        ***         **          |    *    *  *   *    *  *
   +------------------------        +------------------------
```

Run `node tools/curves.cjs <out_dir>` for full ASCII and SVG plots of all 12.

### C13–C18: speed-ramp curves for transitions (added 2026-11-28)

The client on the Spawnpad 3D transitions: "slow, too fast, and then too slow". A transition is a
speed ramp, never an even move: a slow start (or a wind-up backwards), a burst that covers most of
the distance in a few frames, then a long settle. C6 is symmetric; these are not. Numbers measured
from the bezier (peak = the fastest slope ÷ the average slope).

| curve | numbers | shape | peak | feel / use |
|---|---|---|---|---|
| C13 speed ramp | bezier (0.7, 0, 0.1, 1) | slow until 42 %, then the burst, 90 % by 62 %, a 38 % tail for the last 10 % | 5.2 × at t 0.42 | hype, action-film ramp; the default for any coin pass or camera whip in a transition |
| C14 parabolic toss | y = 4h·t(1−t) on linear t; x on C1 | an arc under gravity: fast up, hang at the apex (slowest at t 0.5), fast down | | playful, "flipped coin"; anything thrown to a target (a coin to a dot, tokens to a face) |
| C15 back in-out | bezier (0.68, −0.55, 0.27, 1.55) | dips 9.3 % backwards (the wind-up), bursts, shoots 9.3 % past, comes back | 5.3 × at t 0.48 | cheeky, meme, "weird" curve; a coin flying at the lens and back, the keycap |
| C16 launch | bezier (0.6, −0.28, 0.2, 1) | a 4 % pull back, then a ramp with a long clean settle, no overshoot | 3.8 × at t 0.42 | confident takeoff; the hero coin leaving its card |
| C17 dive | scale = exp(t′·ln S), t′ on C5 | log zoom that keeps accelerating into the cut, then C1 on the far side | ends at full speed | wonder, going inside; through-the-coin (T4) |
| C18 cascade | each item starts 2–5 frames after the last along the sweep direction (max 6 staggered), each item's flip on C3, the wall's travel on C13 | a wave | | reveal, scale, "a lot of coins"; the coin curtain (T2) |

**Pick by emotion:** hype or urgency → C13 · playful toss → C14 · cheeky or meme → C15 · confident
start → C16 · wonder or going deeper → C17 · scale or reveal → C18 · a landing → C3 for a light thing
(a coin into a dot), C2 for a heavy one (the bolt, a slab), C8 to ring after a big hit.

**Rules:**
- Every transition has three phases: wind-up 15–25 % of its frames, burst 20–30 % covering at least
  70 % of the distance, settle 40–50 %.
- The cut or the full cover sits at the fastest frame (B2's rule), where sub-frame motion blur hides
  it; the face of the hero coin is sharp again by the settle.
- Two joins in a row never share both the transition and the curve.

---

## D. Camera language

All scale moves interpolate log(scale), so a zoom reads at constant speed.
Shutter blur σ = 0.144 · v px, cap 12.

| move | duration | curve | numbers | rule |
|---|---|---|---|---|
| Zoom in on a detail | 20f | C4 | scale 1 → 6, origin on the detail | the detail must already be visible at scale 1, so the eye is there before the move |
| Snap zoom (punch) | 4f | C2 | scale 1 → 2.5 | lands on a sound hit; only on a number or one word |
| Zoom-out reveal | 36f | C4 | scale 8 → 1 | the first frame must be abstract (a stroke, a dot, a counter) and the last frame must explain it. Robinhood 0 to 2s |
| Push (slow dolly) | whole hold | DRIFT (linear) | scale +2% per second | keeps a 5s hold alive; 2% of 1101px half-diagonal per 24 frames = 0.9 px/frame, under the 4 px/frame reading limit |
| Whip | 6f + 6f | C5 then C1 | see B6 | cut mid-blur |
| Rack focus | 10f | RACK bezier (0.40, 0, 0.20, 1) | blur σ 0 → 8px on the plane leaving focus | at least 8 frames so no plane pops |
| Camera blur on a hit | 3f | C2 | `<CameraMotionBlur shutterAngle={180} samples={6}>` on the frames the camera shakes | shake at 6 Hz, amplitude 8px, decays by C8. 8px because its peak speed is 2π·6·8 / 24 = 12.6 px/frame, the sharp limit |
| Tilted macro | hold | DRIFT | rotateZ 8°, 30% of frame out of focus at σ 8 | for "evidence" close-ups; Vercel 6.3s, Linear |
| Hold | 72f minimum | none | nothing moves except C9 hover | a hold is a choice; it gets a sound bed, not silence |

The 72-frame minimum hold: lines are capped at 6 words, which read in 36 frames
(6 × 6). A hold lasts twice the read time of what is in it, so the viewer has
time to read it and then feel it. 2 × 36 = 72.

---

## E. Pacing rules for 60 seconds

### Shot lengths (at 24fps)

| band | frames | from |
|---|---|---|
| burst | 6, then 4, then 3 | OpenAI burst 5.6f each; Robinhood burst goes 5.6f → 2.4f |
| beat | 10 | Raycast and Notion one-item swaps |
| read | 1.2 s + 0.3 s × words after it settles | section 2, reading time |
| hold | 72 to the length of the idea | section D |

### Rules

1. **Two holds, both on purpose.** One in the problem half (the moment the viewer feels it), one in the closing section. Every reference has its longest shot at 5s or more.
2. **Bursts accelerate.** A burst of cuts shortens shot by shot (6, 6, 4, 4, 3, 3 frames), never even. Robinhood's 14.77 to 15.95s burst goes from 0.23s to 0.10s.
3. **Bursts end on a land.** Measured bursts run 4 (Kraken), 7 and 8 (Robinhood), 9 (Wise) and 10 shots (OpenAI). Each ends on a C1 or C2 landing that holds at least the read time.
4. **Hard cuts inside beats, designed transitions only at section boundaries.** The example film had four problem sections, a turn and a tease: **6 designed transitions in 60s.** Everything else is a hard cut, a colour flip or a jump cut.
5. **Change something every 10 frames in fast sections, except in the hold.** Measured median shots of the type-led refs: 0.72 to 1.80s. Angry subjects run at the fast end, calm ones at the slow end.
6. **The closing section slows down.** Swaps at 10 frames, then 14, then a land and a hold. Raycast does exactly this: fast list, then the gap closes, then a line lands in italic.
7. **First frame moves.** Frame 0 is already in motion. No fade from black. All 14 references show content by their second sampled frame (0.25s, 6 frames); none fades up.
8. **The first 3 seconds carry the hook alone.** On Meta a view is counted at 3s ([roaspig, secondhand](https://roaspig.com/blog/three-second-rule-facebook-video-ads/)); assume nobody sees second 4.
9. **Works muted.** Text carries everything. Sound adds, never explains.

### How sound lands on cuts

- Whoosh or riser: starts 5 frames before the cut; its peak sits on the cut frame.
- Hit: on the land frame of a C2 slam, not on its first frame.
- Burst: one tick per cut, pitched up as the cuts accelerate.
- Hold: a room tone or low drone, never silence; silence reads as a broken file on a phone.
- Colour flip: a single dry click, 0 frames offset.
- The turn: the music drops out 4 frames before the black, and comes back on the first frame of the next section.

---

## F. Asset motion

**F1 · PNG entering.** Enters from outside the frame along an arc: X on C4, Y on C1, so the path curves and the object arrives settled. Travel 600px in 24 frames; peak speed 2.23 × 25 = 56 px/frame, so it carries shutter blur σ 8 (0.144 × 56) on its fastest frames. The object leans into the curve: rotation follows the path tangent. Anticipation only if the object "wants" to move (School of Motion rule): a figure gets it, a coin does not.

**F2 · Hover.** `y = 12 · sin(2π · 0.25 · t + φ)`, rotation `1.5° · sin(2π · 0.125 · t + φ)` (half the frequency, so it never looks like a pendulum; 1.5° moves the edge of a 400px asset by 5px, under half the 12px bob, so the bob stays the main motion). Each asset gets φ = i × 2.4 rad (the golden angle) so no two move in step.

**F3 · Levitate along a curve.** Define the path as an SVG `d`; place the asset with `getPointAtLength` and rotate with `getTangentAtLength` from `@remotion/paths`. Speed along the path from C4 for a single pass, or linear plus C9 bob for a loop. The bob is applied perpendicular to the tangent.

**F4 · Riso texture on one element.** Only on objects, shapes and wipes. Never on the background, never on reading text.
- Grain: SVG `<filter>` with `feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(frame/2)}`, thresholded with `feComponentTransfer`, then `feComposite operator="in" in2="SourceGraphic"` so it stays inside the shape. Reseeding on twos makes it boil like print.
- Halftone: CSS `mask-image: radial-gradient(circle, #000 45%, transparent 46%)` at `mask-size: 8px 8px`. 8px is the pitch floor (below it the dots beat against h264 blocks).
- Misregistration: a second copy of the shape in the second ink, offset (+3, −3)px, `mix-blend-mode: multiply` on light grounds, `screen` on dark. 3px sits in the 2 to 5px print range.
- Ink pairs from the brand: two neighbouring brand colours as the two inks (example: indigo `#6961FF` + deep blue `#352EFF` on off-white). The accent colour is never textured.
- v1 of the example film laid grain over the whole frame at 20%. The client rejected it: elements only.

**F5 · Rigged figures.** Separate PNG parts with transparent backgrounds: torso, head, upper arm, forearm, hand, thigh, shin, foot.
- Each part is a `<div>` nested inside its parent (torso > upper arm > forearm > hand), with `transformOrigin` set to the joint centre in the part's own pixels. Joints drawn round, anchor at the centre (Duik rule), so rotation does not break the silhouette.
- Rotation per joint from springs or C9; the child lags the parent by 2 frames (follow-through) and overshoots by C3, so a wave travels down the arm.
- Hold poses on twos (C12) for a cut-out look.
- Generated parts must be cut with 20px of overlap at each joint, hidden under the parent, or gaps open at large angles.

**F6 · Odd shapes.** Four soft shapes per section (2 far, 1 mid, 1 near) at three depths. Depth blur (σ 4 / 9px) is allowed only while the camera moves or the shape moves fast; a resting shape stays sharp and shows depth by size and parallax. Near shapes move fastest, far slowest (parallax). They enter from the edges on F1 arcs and hover on F2. They are never confetti: one colour family per section, Phantom style.

---

## G. Do-not list

| don't | why it fails |
|---|---|
| Fade text in and out | every v1 card of the example film did this; it is the slideshow look. Opacity is a fallback, not an entrance |
| Cross-dissolve between cards | two half-readable lines on screen at once; the eye reads neither |
| Remotion's default spring (100 / 10 / 1) | 16% overshoot, 22 frames to settle: everything wobbles the same, which reads as a template |
| The same entrance on every line | the viewer learns the pattern after two lines and stops watching the motion |
| Linear moves that start and stop | constant speed with a sudden stop looks like a mistake; linear is only for drift inside a hold |
| Grain or halftone over the whole frame | muddies flat colour and h264 turns it into blocks; it also lowers text contrast |
| Texture inside letters | readability drops at phone size; type is always a flat fill |
| Confetti shapes in five colours (Sonar) | busy without meaning; shapes must belong to the story or not be there |
| Everything moving at once | nothing reads as important; one hero motion per shot, the rest at rest or on C9 |
| Even-paced cuts | a metronome is a slideshow with a timer; vary shot length on purpose |
| Holding a card past its read time with nothing moving | dead air; use a push (D) or cut |
| Motion blur on text being read | the blur is destructive to colour (Remotion docs) and the word goes soft right when it matters |
| Jitter over 6 Hz | flickers at 24fps instead of shaking |
| Charts as the hero | flat charts were the second half of "slideshow" in v1; turn the number into type (A15, A6) |
| The accent colour anywhere except the brand mark | once it is everywhere, the mark has nothing to stand on |
| A still element sitting blurred | the client called it "really looking unnecessary"; blur needs motion or a focus change the viewer can see |
| Code-drawn placeholder objects in the final | they look cheap next to real type; objects are generated images |

---
