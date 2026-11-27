# Principles

Two sets of rules every agent on the film checks against. The first are the
12 principles of animation (Thomas and Johnston, *The Illusion of Life*,
1981). The second are UX laws. They apply whenever the film shows a product
UI, a cursor or a tap, and they also apply to the review pages this skill
publishes.

Every number here is derived from a constant already in `motion-language.md`
(24 fps master, the curves C1 to C12, the reading time, the speed limits) or
from a cited source. At 60 fps (the `launch-kinetic` preset), multiply frames
by 2.5.

---

## Part 1. The 12 principles of animation

### 1. Squash and stretch

An object keeps its volume when it changes shape: `scaleX × scaleY = 1`.

- **Stretch while moving.** The object grows along its path by the distance it
  travels in one frame: `stretch = 1 + v / h` (v in px/frame, h = its size
  along the path). A 200 px object at the 12 px/frame sharp limit stretches 6%.
  This is the same idea as shutter blur: one frame of travel is smeared into
  the shape.
- **Squash on impact.** On the land frame, the object takes in one frame of
  its arrival speed: `squash = 1 − v_impact / h`. It recovers on C3, so it pops
  back once and stops.
- **Cap: 35%.** This is the C8 ring envelope, the largest deformation already
  in use.
- **Type** squashes only on its land frame and by at most 10.5% (the C3
  overshoot), so the read clock is not disturbed. If the font has a `wdth`
  axis, squash with the axis, not with `scaleX`. Glyphs that are scaled look
  distorted. Glyphs that change width still look drawn.
- Rigid things (a phone, a coin, a card with UI on it) do not squash. Their
  impact shows in camera shake (section D) and in the parts around them.

### 2. Anticipation (wind-up)

Before a big move, a small move goes the other way. The rules from School of
Motion are already in section 2 of `motion-language.md`: the wind-up goes the
opposite way, and things with no will get none.

- **Length.** A normal move gets 5 frames, the same as the whoosh pre-roll, so
  the wind-up and its sound start on the same frame. A big move gets one music
  beat (12 frames at 120 bpm).
- **Distance cap.** A wind-up must stay sharp. On a C4 ease the peak speed is
  2.23 × the average speed, and the sharp limit is 12 px/frame, so the average
  can be at most 5.4 px/frame. That caps the travel at **27 px for 5 frames**
  and **64 px for 12 frames**.
- Type that is about to swap can anticipate too: the old word dips 4% on C5,
  then the cut lands the new word on C2.

### 3. Staging (the focus)

The viewer must understand each shot in one glance. This adds a test to the
"one focal point" rule in `SKILL.md`:

- **Silhouette test.** Fill every shape in a still with black and look at it
  390 px wide. The hero's outline must still show the action. If it does not,
  change the pose or the angle, not the colour.
- Only the hero has full contrast and full motion. Everything else rests or
  floats on C9.
- New information comes in where the eye already is (the "first focus sits
  where the last one ended" rule).

### 4. Pose to pose (key poses first)

Draw the key poses first, then fill in the motion between them. Most of a film
is pose to pose.

- At G6 every shot exists as key-pose stills before any motion is built
  (`templates/launch-kinetic/scripts/stills.mjs` renders them). The user
  approves poses, then motion.
- In code, a shot is a list of poses with frame numbers plus a named curve
  between each pair. Never a chain of hand-tuned offsets.
- **Straight ahead** (computing each frame from the one before) is for things
  with no fixed pose: particles, smoke, liquid, grain, noise. Use a seeded
  simulation so each render gives the same frames.

### 5. Follow-through and overlapping action

Parts do not all stop at the same time.

- A child lags its parent by 2 frames per joint (F5): hand after forearm,
  forearm after upper arm.
- When the main body stops, loose parts (hair, a strap, a tag, a trail behind
  type) ring out on C8 and settle by frame 17.
- In a line of type, the letters or words land in a stagger. The last one
  settles after the first, never on the same frame.
- A UI panel that slides in stops first. Its contents land 2 frames later on
  C1.

### 6. Slow in and slow out

Every move eases in and out on a named curve from section C. Linear is only
for drift inside a hold. Anything leaving the frame or handing off to a cut
can end at full speed (C5).

### 7. Arcs

Living things move on arcs. Machines move in straight lines.

- Put X and Y on different curves (X on C4, Y on C1, as in F1). The arc comes
  from the curves, so no arc height needs to be chosen.
- Rotation follows the path tangent (F3).
- A scripted cursor moves on a slight arc, because a hand on a mouse does. A
  UI panel, a scroll or a progress bar moves straight.

### 8. Secondary action

One small motion that supports the hero, never one that competes with it.

- At most one secondary action per shot. Use C9 hover, F2, or follow-through.
  Never give it its own landing spring.
- It never peaks on the hero's land frame. It leads or trails by at least
  2 frames (the follow-through lag), so the eye sees the hero's hit alone.
- Example: the coin lands on C2 (hero); the shadow under it spreads and the
  dust settles on C8 (secondary).

### 9. Timing (snappy)

The number of frames gives an object its weight and mood. Snappy means the
move is short and the hold is long.

- Entrances land in 5 to 8 frames (C2 to C1), then hold for the read time.
  A shot never spends more frames moving than it spends readable.
- Heavy things take longer and overshoot late (C7). Light things land fast
  (C2, C3).
- UI shown in the film keeps real product durations: IBM Carbon fast-01
  70 ms (1.7 f), fast-02 110 ms (2.6 f), moderate-01 150 ms (3.6 f),
  moderate-02 240 ms (5.8 f), slow-01 400 ms (9.6 f), slow-02 700 ms (16.8 f)
  ([Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)).
  Tap feedback uses the exaggeration rule below.

### 10. Exaggeration (feedback)

Push motion past real life so it reads at phone size, muted, in a feed.

- A real button press is about 150 ms (3.6 frames). In a film that is too
  short to see. Stretch it to the **10-frame floor** (the shortest swap a
  viewer can read) and press to **0.9 scale**, then release with C3 (10.5%
  overshoot).
- A success state gets a bigger landing than the app gives it (C2 plus C8
  ring, a background flip or a sound hit). A failure state shakes on C10.
- Exaggerate motion, never facts. Copy, numbers and the order of steps stay
  true to the product.

### 11. Solid drawing (3D)

Flat elements must still feel like objects in one space.

- **One light.** Every element has the same light direction and shadow side.
  The element agent writes it into `ELEMENTS.json` and into every prompt.
- **One lens.** When anything rotates in 3D, CSS `perspective` is the
  distance of a 50 mm lens on full frame. Its horizontal field of view is
  2·atan(36 / 100) = 39.6°, so `perspective = 960 / tan(19.8°) ≈ 2667px`
  on a 1920 frame (1500px on a 1080 frame).
- Depth shows through size, overlap and parallax (F6). Near objects move
  fastest.
- Avoid twins: two arms or two shapes in the exact same pose look flat.
  Offset them by phase (the golden-angle φ in F2) or by angle.

### 12. Appeal

The viewer wants to look at it.

- Any paused frame works as a poster. **Test:** pull 5 random frames from the
  master and look at each one alone. Each must have one clear hero, be readable
  at 390 px, and contain no half-finished motion that looks broken.
- Clear shapes beat detail. The hero has one simple outline you could draw
  from memory after one viewing.
- Appeal is also variety. Two lines in a row never share an entrance (G).

### 12b. Confirm, transform, reveal (from the design-process skill, 6b)

- **Confirm by transforming.** The thing that was tapped turns into the result (the Buy button's
  press becomes the face joining the row; the Launch card becomes the coin). Never a pulse or a word.
- **Grow the same element, never swap it.** When a small thing becomes a bigger one (a chip into a
  panel, a coin into a screen), animate its own box to the new size so the eye never loses it. A fade
  out plus a new thing fading in breaks the thread.
- **Crossfade icons with a blur.** Old icon out with blur 4 px and scale .8, new one in from the same,
  over 9–12 frames at 60 fps, in the same spot.
- **Reveal with a mask.** A first entrance that deserves it (a hero number, a headline, a chart's first
  draw) wipes in with a clip-path over 18–30 frames, ease-out. Rare.
- **Stage the focus.** During a reveal or a transition cover, everything else is still, dimmed or
  hidden. If everything is loud, nothing is.
- **Origin awareness.** Things open from their trigger and close back into it; start from scale .95,
  never 0.

---

## Part 2. UX laws

These apply to every product UI in the film (rebuilt from real components,
never screenshots), to any cursor or finger, and to the gate pages the skill
publishes.

### 13. Fitts's law

Time to hit a target grows with distance and shrinks with size:
`MT = a + b · log2(D / W + 1)` (Fitts 1954, Shannon form by MacKenzie 1992).

- **For a scripted cursor.** Do not guess its speed. Screen-record a real
  person doing the film's flow in the app, measure 5 moves (time, distance,
  target width), fit `a` and `b` by least squares, and write them into
  `STYLE.md`. Every cursor move then lasts `a + b · ID`. Viewers know how fast
  a hand moves, and a cursor that moves faster looks fake.
- **For the eye.** The same law holds for the eye. The next focus is either
  near the last one or big. When it must be far and small, something travels
  there first to carry the eye.

### 14. Bigger hit areas

Targets are at least **44 × 44 pt** (Apple HIG) or **48 × 48 dp** (Material).

- When the rebuilt UI is shown, keep the real hit sizes. A tap ripple or
  press state fills the whole hit area, not just the icon.
- The cursor or finger lands near the centre of the target, not on its edge.
- Every button on a review page is at least 44 px tall.

### 15. Hick's law

Decision time grows with the number of choices:
`RT = b · log2(n + 1)` (Hick 1952, Hyman 1953).

- When the film shows a menu or a list, the item the film picks is the only
  one that moves or lights up. The others rest.
- Show one decision per shot.
- Gate questions to the user have at most 4 options (which matches Miller's
  law below and the question tool's limit).

### 16. Miller's law

People hold about **4 chunks** in working memory (Cowan 2001, "The magical
number 4". Miller's 1956 figure was 7 ± 2; later studies that stop people
from rehearsing find about 4).

- This is where the "at most 4 words on one screen" rule comes from.
- The whole film asks the viewer to keep at most 4 things in mind: the
  product, the action, the gain and the call to action.
- UI on screen shows at most 4 groups at once. Group numbers in chunks: an
  address as `0x12…ab34`, an amount as `1,250`.

### 17. Doherty threshold

People stay engaged when a system answers within **400 ms** (Doherty and
Thadani, IBM, 1982).

- 400 ms at 24 fps is 9.6 frames. That is the same 10-frame floor used for
  reading. Every action shown on screen gets a visible response within
  **10 frames** (24 frames at 60 fps).
- If the film must show a wait (a transaction confirming), show progress that
  moves. Never a still spinner, and never longer than the story needs.

### 18. Postel's law

"Be conservative in what you do, be liberal in what you accept from others"
(Jon Postel, RFC 761, 1980).

- In the film, UI inputs look forgiving: a pasted address with spaces is
  trimmed, `1000` becomes `1,000`. Never show a form rejecting a normal user.
- In the pipeline, agents accept loose input (a user's free-text answer at a
  gate, a builder's rough element request) and write strict output (the
  `ELEMENTS.json` schema, exact frame numbers in `SHOTS.json`).

### 19. Jakob's law

Users spend most of their time on other products, so they expect yours to
work the same way (Jakob Nielsen, 2000).

- Show patterns the viewer already knows: the real wallet popup, the system
  share sheet, a standard swipe or tap. Never invent a gesture the viewer
  has to learn in one second.
- This is the UI side of "almost nothing is a metaphor".

### 20. Frequency of use

The most-used action is the most visible and the fastest to reach. Rare
actions can sit deeper.

- The film's main action (the call to action) appears most often, in the same
  place, with the same motion each time, so the viewer learns it.
- The first time a motion appears it is expressive (C4, 36 frames). Repeats
  are productive (C1, 8 frames), because the viewer already knows it
  ([Carbon](https://carbondesignsystem.com/elements/motion/overview/):
  productive motion for frequent actions, expressive motion for "occasional
  significant moments").
- In rebuilt UI, frequent micro-interactions use Carbon fast durations, and
  only the one big moment uses slow-02.

---

## Review checklist

The Principles lens in the review panel goes through this list per shot.

| # | check |
|---|---|
| 1 | Anything that deforms keeps volume; squash ≤ 35%, type ≤ 10.5% |
| 2 | Every willed big move has a wind-up the other way, ≤ 27 px / 5 f or ≤ 64 px / 12 f |
| 3 | Silhouette test passes at 390 px |
| 4 | Key-pose stills existed and were approved before motion |
| 5 | Parts stop at different frames; loose parts ring out on C8 |
| 6 | No linear start or stop outside drift |
| 7 | Living things on arcs, machines straight |
| 8 | At most one secondary action, never peaking on the hero's land frame |
| 9 | Moving frames < readable frames in every shot |
| 10 | Tap feedback ≥ 10 frames and visible at phone size; facts unchanged |
| 11 | One light direction, one lens, no twins |
| 12 | 5 random frames each work as a poster |
| 13 | Cursor timing comes from the measured `a`, `b` in STYLE.md |
| 14 | Hit areas ≥ 44 pt; press state fills the whole target |
| 15 | One decision per shot; only the chosen item moves |
| 16 | ≤ 4 words, ≤ 4 groups, ≤ 4 things to remember |
| 17 | Every shown action answers within 10 frames |
| 18 | No UI on screen rejects a normal input |
| 19 | Every pattern shown exists in real products the viewer uses |
| 20 | The CTA repeats in one place with one motion; repeats get shorter |
