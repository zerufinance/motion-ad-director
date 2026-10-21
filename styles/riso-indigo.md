# Style · riso-indigo

Feel in one line: printed, tactile, calm, a little dry. Objects look like
two-ink risograph prints cut out and moved on flat grounds.

First used on the ZAPS launchpad ad (2026-10). The approved style frames from
that film are described in `references/zaps-example.md`.

## Palette

| token | hex | job |
|---|---|---|
| INK | `#0E1116` | main dark ground |
| OFF | `#EEF0F4` | light ground for flips |
| IND | `#6961FF` | first ink: elements, highlighted words |
| BLUE | `#352EFF` | second ink: misregistration sliver, flip ground |
| MUTED | `#5B6474` on OFF, `#9AA3B2` on INK | quiet lines |
| YEL | `#F4FF1E` | the brand mark ONLY, and only in the last shot |

Grounds are flat colour. Background flips (INK ↔ OFF ↔ IND/BLUE) are designed
beats on the music grid.

## Type

| use | font | weight / axes | size on 1920x1080 |
|---|---|---|---|
| display | Zodiak (variable) | 700, tracking -0.02em | 200-400 px |
| line | Mona Sans VF (family 'Mona VF') | wdth 75-125, wght 200-900 | 96-140 px |
| small line | Mona Sans VF | 600-700 | 64 px minimum for anything read |
| numbers | Monaspace Neon | 500 | only if the film shows numbers |

The variable axes are the type tricks: inflate on wdth, weight swaps on wght.
On-screen apostrophes are curly (’).

## Image style block (paste above every element prompt, unchanged)

```
Risograph print illustration of a single object, printed in two inks: electric
indigo #6961FF and deep ultramarine #352EFF, with ink-black #0E1116 for the few
line details. White paper shows through as the highlight colour. Visible riso
grain, coarse halftone dots in the shaded areas, and a slight misregistration:
the ultramarine pass sits 3 pixels up and to the right of the indigo, showing as
a thin sliver on one side of each shape. Flat cut-paper shapes, bold simple
silhouette that reads at thumbnail size, slightly chunky toy-like proportions.
No gradients, no glow, no soft shadows, no 3D render, no photo realism, no extra
colours, no yellow. No text, letters, numbers or logos anywhere. One object
only, centred, with about 10% empty margin on every side, nothing touching the
edges, no ground shadow. Transparent background.
```

People and hands are faceless. A figure that will be rigged is asked for in
parts (see `references/element-prompts.md`).

## Texture

- Lives on: generated elements (already in the image), soft riso blobs, wipes.
- Never on: the background, inside text.
- Ambient blobs stay quiet: opacity 0.25 or less on light grounds, 0.35 on
  dark, about 120 px at most, drift 2 px per frame at most, 2 or 3 per frame.
  Louder blobs in the corners pull the eye off the hero.

## Motion feel

- Calm: C1 (220/26/1) settles, C4 bezier(.4,.14,.3,1) moves, C9 hover at
  0.25 Hz.
- Tense: C10 jitter under 6 Hz, C11 chirp, sharp compressed C3 bounces.
- Impact: C2 (600/30/0.6) snap, C8 ring, camera shake under 6 Hz, damped.
- Camera: log zooms only; punch-ins on hits; blur only on fast motion or a
  changing focus.

## Sound feel

One continuous track, 120 bpm (12 frames per beat at 24 fps), dark and
pulsing, with a sub and a filtered pad that never stop. Energy moves by adding
and removing layers and by filter. SFX are paper, ink, mechanical clicks and
soft whooshes, sitting under the music.

## References

- Risograph zines and posters: the two-ink sliver and the grain.
- Editorial motion (Linear, Stripe launch films): calm camera, big type, few
  elements.
