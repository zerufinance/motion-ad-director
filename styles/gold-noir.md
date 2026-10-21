# Style · gold-noir

Feel in one line: night-black, lit by warm gold light; calm, expensive, a
little cinematic. Matches the ZAPS X banner ("Meme launchpads made token
creation easy. What happens next?"): a black field, fine gold light trails and
particles, thin gold chart lines, a cream serif headline.

First used on the ZAPS Activity Markets teaser (2026-10).

## Palette

| token | hex | job |
|---|---|---|
| NIGHT | `#0A0A0B` | the ground, always |
| CHAR | `#17161A` | panels, phone body, cards |
| GOLD | `#C9A35C` | lines, rims, highlights, the hero accent |
| GOLD_HOT | `#E8CC78` | glints, the brightest light, active states |
| GOLD_DEEP | `#6B5530` | shadows of gold objects, inactive meters |
| CREAM | `#F2EADB` | headline type |
| GREY | `#A3A3A6` | small lines |
| YEL | `#F4FF1E` | the ZAPS bolt ONLY |

The ground never flips to a light colour. Energy changes come from light:
more trails, brighter glints, a gold flare.

## Type

| use | font | weight / axes | size on 1920x1080 |
|---|---|---|---|
| display | Zodiak (variable) | 400, tracking -0.01em, cream | 120-220 px |
| line | Mona Sans VF | 400-500, grey or cream | 64-96 px |
| small line | Mona Sans VF | 500 | 64 px minimum for anything read |

Headlines are calm and light (regular serif), never heavy or shouty. Kinetic
type moves in light: a gold glint sweeps across a word, letters rise out of a
line of light, a word resolves from particles.

## Image style block (paste above every element prompt, unchanged)

```
Cinematic dark luxury illustration of a single object, rendered as matte
black and charcoal surfaces lit only by warm gold rim light (#C9A35C, brightest
glints #E8CC78). Fine gold edge highlights, a few tiny gold light particles
near the edges, soft subtle reflections, deep blacks. Clean, premium, a
little 3D, like a product shot at night. No other colours, no blue, no
purple, no yellow. No text, letters, numbers or logos anywhere. One object
only, centred, about 10% empty margin on every side, nothing touching the
edges, no ground shadow. Transparent background.
```

People and hands are faceless, lit from behind by the gold rim light.

## Texture and light

- Lives on: elements (rim light, glints), light trails, particles.
- Never on: the background (flat NIGHT), inside text.
- Glow is light, not blur: a glint or a trail may bloom, but objects stay
  sharp unless they move fast or the focus changes.
- Particles stay quiet and slow (drift 1-2 px per frame), never in the
  reading line.

## Motion feel

- Calm by default: C4 bezier(.4,.14,.3,1) moves, C1 (220/26/1) settles, C9
  hover at 0.2 Hz. Slow camera drifts and pushes.
- Tense: C10 jitter, a light trail that shakes, glints that flicker.
- Impact: C2 snap with a gold flare (C8 ring of light), shake under 6 Hz.
- Light sweeps (a glint across a word or an edge) on C6 bezier(.85,0,.15,1).

## Sound feel

One continuous track, 120 bpm, darker and smoother than riso-indigo: a deep
sub, warm analog pad, soft mallet or bell on the gold glints. SFX are glassy
shimmers, low whooshes and soft clicks.

## References

- The ZAPS X banner (2026-10): the black field, gold trails, the black coin
  with a gold rim and the yellow bolt, the cream serif headline.
