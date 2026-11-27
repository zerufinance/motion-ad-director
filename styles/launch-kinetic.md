# Style · launch-kinetic

Feel in one line: a product launch you can feel in your chest. Loud wide type that moves, the real
app on screen, a tech-house drop, and one idea per bar.

Use this style when the user says "launch-kinetic", "like the race film", "like the Base / Discover
videos", or asks for a short launch film for a product feature (15 to 40 s). It is the house look
for ZAPS feature launches. Three films were made in it:

| film | length | what it launched | folder (zerufinance workspace) |
|---|---|---|---|
| Base v2 | 10 s | Base integration | `zaps-video/based-10s/v2/` |
| Discover | 15 s | Discover page | `zaps-video/discover-15s/` |
| Race | 36 s | zETH race (the reference film) | `zaps-video/race-launch/film-a-race/` |

The Race film's code is copied into `templates/launch-kinetic/` as the starting point. Start every
new film from that code, not from the generic starter.

## 1. The flow (beat grammar)

Each film follows this shape. Lengths scale with the film; the order holds.

| part | job | how it looks |
|---|---|---|
| Hook (1 bar) | name the thing in the first frame | Two lines of huge type slam in, one per beat. The ground flips INK → IND on the off-beat. The product window rises behind the type before the bar ends. |
| Product reveal | show the real UI, whole | The browser window (or phone) settles with the whole window in frame. One line rises from behind the window's top edge. The UI's parts are already moving (rows climbing, numbers ticking). |
| Tour | one UI element per 2 to 4 bars | The camera glides between cards (log zoom, C4c). Each element does its own thing on the beat. A new line names it; consecutive lines never share an entrance. |
| Tension | wind up before the drop | The tape ticks on every half beat for the last bar (add the half beats to `beats`). The music builds. |
| Drop | the big idea | Hard cut to INK on the downbeat. The idea fills the frame as type or as the UI's own number at frame size. Loudest hit so far. |
| Hand-off | carry the eye back into the UI | The frame-size thing flies into its place inside the card and becomes the card's own element. |
| Mechanism | show cause and effect | Each event lands on a beat (a row drops in, a counter ticks) and visibly moves something else on the same frame. |
| Pull back | the big picture | Ground flips to BLUE. The camera pulls back to the whole page with everything live at once. Real share cards or similar fan in. |
| Suspense (optional) | tease what comes next | Push into one detail until it fills the frame, then cut to black on the track's own break. A short line ("IT LOCKS SOON.") and "THEN..." with dots ticking in one per beat. |
| End card | who and where | The last element lifts as a light, flies to the logo and becomes the bolt under shutter blur. It slams on the track's final chord. Wordmark, one tagline in the serif, the URL typing in mono. |

Counts from the Race film (36 s at 160 bpm): 10 beats, 9 lines, 3 ground flips, 1 cut to black.

## 2. Palette

| token | hex | job |
|---|---|---|
| INK | `#0E1116` | main ground, the drop, black for the suspense cut |
| IND | `#6961FF` | hook ground |
| BLUE | `#352EFF` | pull-back ground |
| OFF | `#EEF0F4` | all display type, padlock shackle |
| MUTED | `#9AA3B2` | quiet lines |
| YEL | `#F4FF1E` | the ZAPS mark ONLY (plus yellow the shipped UI already has) |

Ground flips are cuts on the beat, never fades.

## 3. Type

| use | font | settings | size on 1920×1080 |
|---|---|---|---|
| display lines | Mona Sans VF | weight 900, `wdth` axis 75..125 is the animation tool | 128 to 212 px |
| tagline | Zodiak | 600 | 92 px |
| URL | Monaspace Neon | 500 | 66 px |
| numbers as type | the UI's own number font | odometer wheels | up to 212 px |

All caps for display lines, ending in a full stop. At most 4 words on screen. Nothing read under
64 px. Fonts: Mona Sans and Monaspace from GitHub (OFL); Zodiak from Fontshare. Files live in
`remotion/public/fonts/` (not in this repo; copy them from the reference film folder).

### No label slabs

The Discover film put each line on a riso slab card slapped over the window's top edge. The client
disliked that "top middle card". Every line is free type on the frame. Never a box, card or
plate behind words.

## 4. Text moves (the technique catalogue)

Every line gets its own move, and two lines in a row never share one. All are in
`templates/launch-kinetic/src/Film.tsx`.

| move | what happens | curves | used on |
|---|---|---|---|
| Letter pop + echoes | Letters rise out of a baseline mask one by one, each trailing 3 outline echoes | C3, stagger 0.03 s | zETH MINER |
| Slam and stretch | The word slams in from the side while its `wdth` stretches 75 → 112 | C2 move, C3 wdth | LEADERBOARD |
| Behind the window | The baseline sits under the window's top edge, so the window hides the letters' feet; the line rises out from behind | C1 | IS LIVE., MORE ETH ACTIVITY, |
| Live dot full stop | The full stop is the UI's live dot, breathing with a ring | C9 0.8 Hz | IS LIVE. |
| Scale slam + wdth settle | Hard cut in at 1.35×, settles to 1 while `wdth` 125 → 108 | C2, C3 | SUPPLY |
| Falling letters | Letters fall from above one by one and squash on landing by their own speed | C2, stagger 0.04 s | COUNTDOWN |
| Runners off the line | Letters start bunched 420 px left and burst to their places, front runner first, one echo each; they hop when an event lands | C2, stagger 0.014 s, C8 hop | HAS STARTED. |
| Slot roll | The line rolls up out and the next rolls up in, like a slot machine | C6 0.3 s | EVERY TRADE, line 2 of a pair |
| Flame letters | Letters flare up from their baselines (scaleY), `wdth` 75 → 104, lilac → white | C3 | BURNS IT. |
| Inflate / deflate | One word grows `wdth` 96 → 125 (more) or shrinks to 75 at 0.84× (less) | C3 | MORE, LOWER |
| Gather | Letters fly in from all around and gather into the word | C1 staggered | THE COMMUNITY |
| Verdict | The line slams down from 1.6× as the line before it leaves up | C2 | DECIDES THE SUPPLY. |
| Tracking clamp | Letters start 0.55 em apart and clamp shut | C2 | IT LOCKS SOON. |
| Dots tick | The word slams, then each dot ticks in on a beat; the last dot becomes the light that flies to the logo | C2, C3 | THEN... |

The letters do what the word says (BURNS flames, COUNTDOWN falls, STARTED runs, LOCKS clamps).
When writing a new line, pick or invent a move on that rule.

Exits: lines leave on C5 (tense pull, leaves at full speed), up or along their axis. Never fade.

## 5. The UI on screen

- Rebuild the real UI in Remotion from the app's current code (components, CSS tokens, icons,
  copy from the i18n file). Never screenshots: the parts must move. The client ruled this
  (2026-11-02). Reference: `templates/launch-kinetic/src/ui/`.
- A desktop browser window with dark chrome; the URL bar shows the public URL (zaps.markets for
  Activity Markets, app.zaps.wtf for the main app). Never a testnet URL.
- The whole window stays in frame for most of every beat. Pushes go to about 1.3×, the suspense
  push to about 4.6× on one number. Nothing blurred, real names shown.
- Strip from the UI in frame anything undecided or risky: dates, day counts, reward lists.
- Numbers as type: an odometer whose wheels turn only while the digits under them roll over (a
  departure board). Fast wheels blur by their own speed. Leading wheels collapse when they roll to
  blank.

## 6. Camera

- One camera transform over the window world (`camera(t)` in `motion.ts`), log zoom (logLerp) so
  zooms feel even.
- Every camera move on C4c (bezier 0.4, 0, 0.3, 1), which starts with zero added speed so the move
  leaves the drift without a kick.
- Drift on every hold (C9 hover on the window, the tape under it), so no frame freezes.
- Shutter motion blur by accumulation only on fast moves (the bolt fly-in, odometer wheels).

## 7. Background

The ground is a flat colour with one quiet layer on it: the tape. It is the launchpad's own ticker
wall (`components/launchpad/shell/ticker-wall.tsx` in zaps-demo): rows of 9-dot LED tape with
coins on it ("$FROG $4.2M ▲412%" and the bolt), drawn tone on tone. A viewer should not notice it
on the first watch. They should feel that the market is moving behind the type.

`src/ground.tsx` draws it on one canvas. Put `<Ground>` first in the film and feed it from
`motion.ts`:

```tsx
<Ground t={t} color={groundAt(t)} beats={BEATS} hits={HITS} flips={FLIPS}
  focus={focusAt(t)} keepOut={typeBoxes(t)} tickers={COINS} />
```

| prop | what it gives the tape |
|---|---|
| `beats` | every beat. Each one ticks the rows 2 dots (12 px) forward on C4 in 0.25 s. |
| `hits` | slams, cuts and the drop. The rows near the focus light up and fall back in 0.45 s. |
| `flips` | ground cuts. The ground still cuts; the wall rolls up one row on C6 in 0.3 s, like a board turning over. |
| `focus` | where the eye is. Hits light the rows at this height. |
| `keepOut` | a box for every line of type on screen. The tape clears 24 px around it and fades in over 56 px. |
| `tickers` | the film's own coins. Use the real ones from the product. |

Rules:

- **Budget.** At rest the tape lifts the ground's luma by 4 % (`GROUND_REST`). A hit takes the rows
  near the focus to 7 % on IND (`GROUND_PEAK`). On INK the hit rises half as far, because the same
  step reads stronger on a dark ground. Measured on the encoded test clip, the margins sat at 3.6 %
  on INK and 4.0 % on IND (99th percentile) and never passed 6.5 %.
- **Tone.** Lilac `#C3C0FF` on INK, white on IND and BLUE, at the alpha that gives the budget
  (`toneOf`). Never YEL, green or red, even though the app's wall uses them.
- **Type wins.** No dot sits behind or inside a letter. Every line on screen goes in `keepOut`.
- **Corners fall to 55 %**, so nothing lights up at the edge of the frame.
- **It always moves, one way.** Rows drift left and right in turn at 54, 63 or 72 px/s (about
  1 px a frame, under the 4 px reading limit) plus the beat ticks. On a still foreground this alone
  passed freezedetect (n=0.002, d=0.25), but only just: speed does not help, because freezedetect
  compares against a frame 0.25 s back and the tape has moved a whole pattern by then. Keep the camera
  drift on every hold too. Never add a float or a wobble to pass it.
- **Deterministic and cheap.** Each tape row is drawn once into a bitmap strip and blitted every
  frame: 0.9 ms a frame. No random numbers, no SVG filters.

Never:

- Blobs, pills, rings or any shape parked in a margin. They were dropped in 2026-11 (lessons 24).
- Grain or noise on the ground.
- A glow or light patch. It reads as a blob.
- Anything above 7 %, or anything that moves faster than the type.

`variant` keeps four other backgrounds from the same test (`pulse`: dot grid with rings from the
focus on each beat; `sweep`: a moving key light; `candles`: a scrolling candle chart; `pixel`: a
field of pixel bolts that tears on hits). Use them only when a film needs that idea. None of them
passed freezedetect on its own: the slow, sparse or soft ones change too few pixels in 0.25 s.

## 8. Motion feel (curves, exact numbers in `src/curves.ts`)

| id | numbers | feeling | use |
|---|---|---|---|
| C1 confident land | spring 220 / 26 / 1 | calm arrival | lines rising, window unfold, cards rising |
| C2 impact slam | spring 600 / 30 / 0.6 | hit | slams, rows landing, the logo |
| C3 letter pop | spring 300 / 20 / 1 | playful overshoot | letters, `wdth` changes |
| C4 calm glide | bezier 0.4, 0.14, 0.3, 1 | smooth | scrolls, hand-offs |
| C4c camera | bezier 0.4, 0, 0.3, 1 | smooth from rest | every camera move |
| C5 tense pull | bezier 0.7, 0, 0.84, 0 | leaving fast | exits only |
| C6 whip | bezier 0.85, 0, 0.15, 1 | snap | slot rolls, page changes |
| C8 ring | A sin(2πft) e^(−dt) | wobble | lock 4° at 4 Hz, decay 7; glow ring |
| C9 hover | A sin(2πft + φ) | alive | window, live dot |
| C11 chirp | 1.5 → 6 Hz | tension | a wind-up before the drop |

Springs use the closed-form damped oscillator in seconds, never Remotion's default spring. Settled
values return exactly 1 (CSS cannot read "1e-7"). 60 fps.

## 9. Sound

- Music: "Tech House" by JonasBlakewood, Pixabay (free for commercial use), 160 bpm. One straight
  piece, never spliced in the middle: pick the source offset so the track's drop lands on the film's
  drop and its final chord on the logo. For the Race film: film t = source t − 3.211, drop on 9.0 s,
  break on 32.25 s, final chord on 33.0 s. Get it from
  https://pixabay.com/music/future-bass-tech-house-tech-house-music-557624/
- Grid: beat 0.375 s, bar 1.5 s. Every cut, slam and UI event sits on a beat.
- SFX from Mixkit (free licence), each placed by its own peak on the picture frame:

| Mixkit id | sound | job |
|---|---|---|
| 2568 | interface click | ground flips, UI taps |
| 1492 | cinematic whoosh | window rise, riser into the drop |
| 1491 | arrow whoosh | camera pushes, the light flying to the logo |
| 3005 | light pop | cards in and out |
| 2182 | wood hard hit | slams on the drop |
| 2183 | glass on metal | small snaps, the lock shackle |
| 1485 | metal hit whoosh | glow on the logo |
| 1993 | clinking coins | number ticks, pitched up as a count climbs |
| 2150 | impact blow | logo landing on the final chord |
| 2655 | fast impact | low body under the logo hit, pitched to 0.8 |

- Mix: big hits 6 to 8 dB over the bed with a short music duck under each. Master to −14 LUFS,
  true peak −1.5 dBTP (`finish.sh`, two-pass loudnorm), AAC 320 kb/s, 48 kHz.
- `audio/build.py` builds the mix from `motion.ts` event times, so moving a picture event moves its
  sound.

## 10. How to start a new film in this style

1. Copy `templates/launch-kinetic/` into the film folder. Copy `public/fonts/` and the music and SFX
   files from the reference film folder (they are not in this repo for licence reasons).
2. Keep `curves.ts`, `kit.tsx`, `ground.tsx`, the odometer, `BehindLine` and the end card. Replace
   `ui/` with the new product's UI rebuilt from its code, and `EV` in `motion.ts` with the new beats.
3. Write the beat list in the flow of section 1, one text move per line from section 4.
4. Pick the music offset so the drop and the final chord land on your beats, then build the mix.
5. Check: `freezedetect` finds nothing, every line holds max(10, 6 × words) frames after landing,
   −14 LUFS.

## References

- Race film `final/zaps-race-36s.mp4`: the whole style; take the flow, the text moves and the mix.
- Discover film: tab clicks with slot-rolled words; take the cursor and page swaps (not its slabs).
- Base v2 film: the phone rig and the 10 s pace for very short launches.
