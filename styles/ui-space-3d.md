# Style · ui-space-3d

The product's own UI and the product's own things, made physical, in one dark 3D space. The camera
never cuts: it flies from an idea shown as 3D objects straight into the real screen where you do it,
and out again. Built on launch-kinetic (type, colours, curves, sound); this file only adds what 3D
changes. Read `launch-kinetic.md` first.

Say "ui-space-3d", "3D UI immersive", "like the Spawnpad 3D film", or any request for a 3D product
film, and load this preset.

## 0. What 3D is for (read this before anything)

3D is a tool so every piece lives in one space and the camera can travel between them. It is not a
world. No sea, sky, sunset, landscape, city, nature, orbs or metaphor scenery. The first 3D film was
built as a sea at dawn with lights on the water and was rejected as "absolutely trash and unusable …
it's not a beauty product advertisement" (lessons 25).

- The ground is plain INK `#0E1116` with a soft vignette. No ticker-tape wall, no scattered coins,
  no far-off tiny screens, no debris: the Spawnpad pass 1 read as "a lot of random random objects …
  design wise extremely bad". Every object in frame is the subject or is carrying the eye to it.
  Depth comes from the objects and parallax, never from scenery or background clutter.
- The objects are the app's own things. Before inventing any 3D object, find the thing in the app
  that does the same job and make that physical.
- The energy is the product's. A meme-trading product gets meme-trading energy: beat-locked moves,
  a fast track, things slamming and bursting. "A little slow" from the client means each idea gets
  time to land, never calm pacing.

## 1. The flow: concept, then app

Every idea gets two scenes, in this order:

1. **Concept scene.** The idea shown with 3D objects and motion graphics, plus one kinetic line
   (≤ 4 words). The viewer gets it with no UI knowledge.
2. **App scene.** The same idea in the real UI, rebuilt in code: this is where you click, this is
   what you see. A cursor or tap does the action; the UI answers within 10 frames. No film line, or
   the UI's own words.

The camera carries the eye between them without a cut: it flies through the concept objects into the
screen (the screen is a glass slab in the same space), or an element lifts out of the screen into a
concept scene (the Launch button becomes a keycap, a preview card becomes a coin, a buy bursts into
tokens). Open on a concept scene (the hook), end on the end card. Ideas that are pure UI (the live
screen) may be a single app scene.

Write the beat list with a `kind` column: concept / app / concept + app / end.

## 2. The 3D element catalogue (ZAPS Spawnpad, extend per product)

| app thing | 3D element | used for |
|---|---|---|
| a coin's art | thick metal coin, milled edge, the real meme art on its face | hook rain, the launched coin, background crowds |
| the Launch button | a keycap with depth, label = the real button copy, presses on the beat | "one tap" |
| the launch preview card | lifts off the form and becomes the coin | the launch payoff |
| the rally clock | split-flap counter, digits flip | live, last minute, 0:00 |
| a buyer's face | thick avatar token with its ring (amber = creator, violet = you) | crowds, landings |
| a price | a chip on each token; the "All pay $…" pill as a solid capsule | same price |
| the usual bonding curve | a staircase of price steps, faces paying more each step | the problem |
| the rally Level | glass tank of violet dots; one surface, faces ride it | same price |
| $ACTIVITY | violet diamond tokens bursting from the trade point, streaming to people | earning |
| candles | green / red bars growing from the chart; the dashed "Rally price" line | it trades |
| the share card | its stepped pixel circle built from cubes, row by row | launch yours |
| UI screens | glass slabs with thickness, a soft top sheen, no glow | every app scene |
| the logo | the production logo copied exactly from the app code (path, font, tracking, gap), on clean INK; extrude only if the front silhouette still matches | end card |

Rules: one light direction for everything; one material family per object type; volt yellow only on
the end-card bolt; no glow on UI slabs; sparks/tokens start at the trade point, never at a face.

## 3. Camera

- One unbroken path, but it moves like the music: whips, fly-throughs and tilts that land on the
  beat, with short holds (one beat) where a line or a number must be read. Never a chain of
  full stops with ease-in-out on every key: that reads as slow and dead.
- The camera has two modes only: **still** (locked position, aim and lens), or **one designed move**
  on a named curve (a push-in or zoom on C4, a pull-back, a transition's own C13–C17 move, a punch-in
  on C2). Every move is monotonic: no oscillation, no overshoot, no roll, no shake, no noise, no
  spring on the camera. Springs, wobbles and squash belong to objects. A hold is either still or one
  slow push-in (≤ 1.6 px a frame on anything being read).
- App scenes frame the whole screen; "focus" is a push of about 1.8× that still shows the focus area
  with its context (the Spawnpad test shot: fov 30°, home slab at about 4.6 m, focus pushes at
  2–2.5 m). Never one button or one card filling the frame: "like the whole screen is one card …
  what the fuck bro". Readability comes from the push and the focus, not from filling the frame.
  A slab is fully in frame or out, except the focus push, which may crop the screen's far edges.
- Depth of field on concept scenes only when it isolates the focal object; app scenes stay sharp.

## 3b. Crisp, never fogged

The first test shot read as "very much fogged". The space is dark, not hazy: no scene fog, no milky
bloom or veiling glare, no heavy vignette, no depth-of-field blur on UI slabs. Blacks are true INK,
UI text is as crisp as the real app on a good screen. Depth comes from parallax, scale and one key
light, not from haze. Bloom only on small bright things (a click flash, $ACTIVITY tokens), never
over the frame.

## 3c. Transitions are 3D tricks made of the film's own objects

The client on Spawnpad pass 1: "I want all transitions to be 3D and done through coins and some sort
of 3D elements: coins flipping and covering the camera, and whoosh whoosh from left and right …
really really nice looking." A camera glide from one slab to the next, or an object flying straight
to its target, is not a transition. Every join between scenes is one of these, built from the
product's own 3D things (for a coin product: coins first, then tokens, faces, the clock):

| id | name | what happens | best for |
|---|---|---|---|
| T1 | Coin to lens | the hero coin winds up, flies at the camera on an arc, fills the lens, flips (the flip is the cut), flies back out on an arc to its target and settles with one overshoot | the hero object changing scene (launch → live) |
| T2 | Coin curtain | a grid of coins sweeps in from one side flipping on a 2–5 frame stagger, covers the frame, flips away from the other side | big idea changes (app → concept), closing to the end card |
| T3 | Whoosh pass | 3–5 big coins whip past the lens left→right or right→left, motion-blurred, the camera whips with them | app screen → app screen, 14–20 frames |
| T4 | Through the shape | fly into a coin's or face token's face; its circle becomes the next scene's circle | the same thing seen in concept and in the app |
| T5 | Burst | the product's reward tokens burst at the lens and cover it | only around the reward idea |

Rules:
- 0.8–1.2 s per transition (48–72 frames at 60 fps), on the beat grid; the full cover lasts
  ≤ 0.15 s. Outside a cover nothing moves more than ~80 px a frame. Faster read as "not smooth at
  all" on Spawnpad pass 2.
- The transition object starts where the last focus was and ends where the next focus is.
- Never the same transition on two joins in a row. The hero coin's T1 is used at most twice.
- Hero transitions get a **time-remap speed ramp** on top of their curves: the whole picture runs
  at about 1.6× on the approach, eases into about 0.25× slow motion for 0.5–0.8 s while the coin fills
  the lens and flips, snaps out at about 2×, and eases back to 1× for the landing. Ease the rate
  itself (no step). Shutter blur scales with the rate, so the slow-mo coin face is crisp. The sound
  swells and pitches down into the slow-mo and snaps out with it. The client asked for this after
  seeing the slow coin flip in the first test shot.
- Every transition is a speed ramp ("slow, too fast, and then too slow") on a curve picked for its
  emotion: C13–C18 in `references/motion-language.md` (C13 speed ramp, C14 parabolic toss, C15 back
  in-out, C16 launch, C17 dive, C18 cascade). Write the curve per join in the join map.
- Every transition carries the design-process motion laws: anticipation (6–10 frame wind-up), arcs,
  follow-through (one overshoot, parts land at different times), stagger 2–5 frames (max 6 items),
  stage the focus (nothing else moves during the cover), motion blur only on the fast part, the coin
  face sharp at the flip.
- Sound: a whoosh panned to the direction of travel, its peak on the cover frame; a metallic tick per
  flip.
- Write the join map (`TRANSITIONS.md`: every join, its frame, its transition) as part of the motion
  plan, and show the client a test reel of the transitions on one join before building all of them.

## 4. Type in 3D

launch-kinetic's type and move catalogue, placed as planes in the space: a line can sit in front of
the objects, behind them (objects pass in front), or on a surface. One line at a time: the next line
never enters while the last one's letters are still on screen. No mirrored copies of type, chips or
UI (reflections were clutter in the first 3D film).

## 5. Tech (what worked)

- Remotion stays the clock. three.js draws the world **imperatively and synchronously per frame**
  inside the composition (one `WebGLRenderer`, render on every `useCurrentFrame()`); `@remotion/three`
  `ThreeCanvas` in 4.0.271 ran R3F's own loop and could be screenshotted before the canvas drew.
- The real UI stays DOM (sharp text): place each React panel in 3D with a CSS `matrix3d` computed
  from the three.js camera each frame, on top of the WebGL canvas. Plan shots so 3D objects never need
  to pass in front of a DOM panel, or render that panel to a texture for that shot.
- Everything is a pure function of the frame: seeded randoms, no clock, no state carried between
  frames. Check: frame N rendered alone equals frame N in a full render.
- GPU on a hybrid laptop (RTX + AMD): headless Chrome reaches the NVIDIA GPU only with
  `__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia __VK_LAYER_NV_optimus=NVIDIA_only`
  and `--gl=vulkan`; otherwise it falls back to the iGPU or SwiftShader. Log
  `WEBGL_debug_renderer_info` once to prove it. Measured: about 0.2 s a frame at 1080p60.
- Motion blur by sub-frames only on fast moves; bloom masked off the UI.
- Reference code (sea film, rejected look but working engine: renderer, DOM-in-3D, coin model,
  GPU setup): `zaps-video/spawnpad-launch/remotion/src/tide/` (`dom3d.tsx`, `frame.ts`, `coin.ts`,
  `world.ts`, `CORE.md`).
- AI video generation (Seedance, Kling, Veo) is not used for the world: a generated clip has its own
  camera, can't show the real UI, and drifts between shots.

## 6. Gates this style adds

- **G4 storyboard is a moving page.** One scene per card with a Next button, each card a small CSS-3D
  sketch with the real art and the real UI copy, plus kind / words / what we see. The client judges
  the story and the feel there before any 3D is built.
- **G7 test shot with music, shown to the client, before the full build.** About 10 s covering one
  concept → app hand-off. Never build the whole film on stills alone: the sea film passed every still
  and failed on feel in ten seconds of playback.
- **Transition reel before the full build.** T1–T5 performed on one join, about 2.5 s each with
  sound, on one page. The client picks or approves the join map.
- Review lens add-on: "Does this frame show the product or scenery?" Any frame where the product's
  own things are not the subject is a blocker.

## References

- Spawnpad pass 1 notes and the transition map: `zaps-video/spawnpad-3d/MINDSET.md` (last
  section), `TRANSITIONS.md`.

- Spawnpad 3D storyboard v3 (concept → app), `zaps-video/spawnpad-3d/STORY.md`, `storyboard.html`.
- Rejected: The Tide (`zaps-video/spawnpad-3d/TIDE-STORY-REJECTED.md`, `cuts/tide-pass1.mp4`).
