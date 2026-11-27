# Styles

A style is the look of one film, written once and used by every agent: the
palette, the fonts, the image style block that every generated element
shares, the texture rules, how the motion feels and how the sound feels.

The director asks for the style at the very start (gate G0). The user either
picks a preset from this folder or describes a new one. A new style is
written to the film folder as `STYLE.md` from `_template.md`. If the user
likes it, save a copy here as a new preset.

| preset | look | first used |
|---|---|---|
| `riso-indigo.md` | two-ink risograph objects (indigo + ultramarine) on flat ink-black and off-white grounds, editorial serif + variable sans, acid yellow kept for the brand mark | the ZAPS launchpad ad, 2026-10 |
| `gold-noir.md` | night-black field lit by warm gold light (rims, thin chart lines, slow particles), calm cream serif, yellow kept for the brand mark | the ZAPS Activity Markets teaser, 2026-10 |
| `launch-kinetic.md` | huge wide kinetic type on INK / indigo / blue ground flips, the real app UI rebuilt in code inside a browser window, tech-house drop, no label slabs; code in `templates/launch-kinetic/` | the ZAPS Base, Discover and zETH Race launch films, 2026-10/11 |
| `ui-space-3d.md` | launch-kinetic moved into one dark 3D space: the real UI as glass slabs, the app's own things (coins, keycap, split-flap clock, face tokens, Level, $ACTIVITY tokens, candles, pixel card) as 3D objects, concept scene then app scene for every idea; no scenery | the ZAPS Spawnpad 3D film, 2026-11 |

## How a style is used

- `MINDSET.md` links to `STYLE.md` and says it wins on every look question.
- The **element agent** pastes the style's image block above every element
  prompt. This is what keeps every object in one family.
- The **style frames** (G5) prove the style on real screens before anything
  moves.
- Builders take colours, fonts and type sizes only from `STYLE.md` (via
  `src/lib.tsx`), never invent new ones.
- Reviewers judge "on style" against `STYLE.md` and the approved style frames.

## What a good style file has

1. A name and a one-line feel ("printed, tactile, calm, a little dry").
2. Palette as hex with a job for each colour, and which colour is reserved
   for the brand mark.
3. Fonts with files or Google Fonts names, axes, and the type scale (display,
   line, minimum readable size).
4. The image style block: medium, inks as hex, texture, silhouette, banned
   things, framing, background. One block, pasted unchanged above every
   subject.
5. Texture rules: where texture may live and where it may not.
6. Motion feel: the default curves for calm, tense and impact moments, and
   how fast the camera may move.
7. Sound feel: the palette of the music and SFX.
8. Two or three reference images or films, with what to take from each.

## Reusing elements across styles

Elements made in one style can move to another by a luminance recolour: map
each pixel's brightness onto the new style's dark-to-light ramp after
stretching the contrast (2nd to 98th percentile, gamma 0.75). The ZAPS
Activity Markets teaser moved its indigo riso avatars, hand and coin to
gold-noir this way; they read as gold print, flatter than freshly generated
gold-lit objects. Offer both: recolour (instant) or regenerate (closer).

## Type by emotion

A style's fonts are a starting point, not a rule. Type scenes choose their
typeface for the feeling the beat should cause, the way a film title designer
would, and may use fonts the brand's app never uses:

| feeling | reach for | examples (Google Fonts, OFL) |
|---|---|---|
| loud, chaotic, hype, meme | fat display, rounded or blocky, tight | Dela Gothic One, Bowlby One, Rubik Mono One, Bagel Fat One |
| cold, serious, the bad news | condensed grotesk, all caps, tight | Anton, Bebas Neue, Archivo Black |
| deadpan, sarcastic, a receipt | mono | Space Mono, JetBrains Mono, IBM Plex Mono |
| calm, premium, a new place | high-contrast or italic serif | Instrument Serif, Fraunces, Playfair Display |
| confident, forward, product | wide geometric | Unbounded, Syne, Clash-like wides |

Keep it to two or three faces per film so it still reads as one voice, and let
the change of face carry the story (for example: loud meme type for the
problem, a calm serif once the new idea arrives). Make a specimen page with
the film's real lines set in two or three candidates per beat, and ask.
