# MINDSET.md template

Copy this to the film folder as `MINDSET.md` and fill every bracket. Every agent
reads it first, and it wins over every older file. Update it the moment the
client says something new, in their words, with the date.

Keep it under 200 lines. Agents skim long briefs.

---

```markdown
# What we are building · read this before anything else

Every agent on this film reads this whole file first. It holds the client's
direction, in their words where it matters, and every decision made so far.
When something here conflicts with an older file, this file wins.

## The film

A [length]-second motion-design [ad / explainer / launch film / teaser] for
**[Brand]** ([what it is, in six words]). [Voice-over: none / yes]. Text,
motion and sound carry everything; it must work muted.

Story, in one breath: *[three or four short sentences, the whole film]*

Audience: [who, where they watch, what they already feel about the problem].
[What the film does in its first part]. [What the last part does]. It never
[the claim the film must not make, e.g. promises returns].

Platforms: [master format, e.g. X 16:9 1920x1080, 24fps, 1440 frames].
[Cutdowns that come later from the master.]

## What the client asked for (the mindset)

[If there was an earlier version: what they said about it, quoted.]

The client's direction, condensed but faithful:

- **It is a motion-graphics ad, not a slideshow.** Minimal, very visual
  screens. Type comes in with a designed entrance, slow and steady or fast.
  The background colour can flip.
- **Typography is creative art, not captions.** Letters change shape, colour,
  copy themselves, trail, split, stretch. Few words, short lines.
- **Pacing matters most.** Fast cuts, zooms on details, holds. Designed
  transitions between sections; a plain cut when it is the choice.
- **Generated transparent PNG elements fill the frames.** They enter from any
  side, hover, travel on curves. Soft odd shapes drift in. Frames never look
  empty.
- **Every motion follows a designed curve.** Tense = high frequency, sharp
  compressed peaks. Calm = rounded. Damping chosen per moment. Every element,
  every line of type, every camera move.
- **Texture on elements only**, never on the background or inside text.
- **Figures are rigged**: separate parts rotating around anchor points.
- **Blur only when motivated**: motion blur on fast movement, depth of field
  that changes during a camera move. Never a still object sitting blurred.
- **Subtle and premium.** Pleasing to the eye, smooth, great sound, correct
  data.
- [Anything else they said, quoted, dated.]

Latest notes ([date]):
- [new direction, in their words]

## Locked decisions

- Hook: [exact words]
- Turn: [exact words]
- Ending: [mark, wordmark, line]. [Accent colour] appears only there.
- [Naming rules, e.g. "our voice never names a competitor"]
- [Voice-over decision]

## Source files

| what | path |
|---|---|
| Storyboard data | `storyboard/board.py` and the published page |
| Motion language | `motion-language.md` |
| Reference frames | `refs/` |
| Facts (the ONLY allowed source of numbers) | `[path]` |
| Real screenshots to show as-is | `[path]` |
| Generated elements, keyed PNGs | `elements/keyed/` and `remotion/public/el/` |
| Element names and intended motion | `storyboard/board.py` (ELEMENTS) |
| Style frames (approved look) and their code | `style-frames/*.png`, `remotion/src/StyleFrames.tsx`, `remotion/src/lib.tsx` |
| Build project | `remotion/` (Remotion [version], React [version]) |
| Writing rules for any on-screen word | `[path]` |

Element ids: [E01 name, E02 name, ...]

## Look

- Palette: [ink hex], [paper hex], [ink A hex], [ink B hex], [accent hex]
  (brand mark only), muted text [hex] on light / [hex] on dark.
- Type: [display face and axes], [sans and axes], [mono for numbers]. Files in
  `remotion/public/fonts/`, loaded by `lib.tsx`.
- Style frames [ids] are the approved look. Keep their type sizes, colours and
  element treatment.

## Facts discipline

Every number and quote on screen comes from `[facts file]` with its caveats
respected. [List the traps, e.g. two groups that must not be merged.] No
private person's name, handle or face.

## Machine and repo rules

- [RAM] free at best, [cores] cores. Run `free -g` before any render. Never run
  a full-film render while another render is running. Single-shot renders use
  `--concurrency=1`. Prefer `npx remotion still` for checking frames. If a
  render dies, check RAM; do not add timeouts.
- Node [version]. Run Remotion from `remotion/`.
- [Repos or folders that are read-only.]
- Each agent writes only the files its prompt names. Shared files
  (`Root.tsx`, `src/core/*`, `SHOTS.json`) belong to the foundation engineer
  and the editor.

## How to judge your own work

Look at your frames (extract PNGs, view them with the Read tool) at full size
and at 390px wide. Ask: is it a motion-design ad or a slideshow? Is every move
on a named curve? Is any blur unmotivated? Is the frame full but calm? Does the
eye know where to go? Is every word readable in one glance? Be honest in your
report; say what you could not verify.
```
