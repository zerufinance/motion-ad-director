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

The first-time viewer: [one real person: who they are, what they already
know (words, apps, habits), what they do NOT know (the brand, the new idea),
how they watch (sound off at first, scrolling)]. Every beat must make sense to
this person seeing it from scratch, with no effort.

Voiceover: [no | yes, voice <id>]  (asked at G1; see references/voiceover.md)
[What the film does in its first part]. [What the last part does]. It never
[the claim the film must not make, e.g. promises returns].

Platforms: [master format, e.g. X 16:9 1920x1080, 24fps, 1440 frames].
[Cutdowns that come later from the master.]

## What the client asked for (the mindset)

[If there was an earlier version: what they said about it, quoted.]

The client's direction, condensed but faithful:

- **Pictures tell the story.** Each beat is a small visual gag built from
  generated objects and one hero the viewer becomes. At most 4 words on
  screen, one line per beat. The viewer may be half asleep, sound off.
- **A story, not a list.** Research and posts show the scale of the problem;
  the film follows one person through it.
- **No data or citations on screen.** It is an ad, not a research paper.
- **Open on the real world.** Name the world in the audience's own words.
- **One focal point at a time** in the centre third, carried across cuts.
- **Something moves on every frame.** Holds keep the words still, never the
  frame (camera drift, floating hero, travelling light). freezedetect
  n=0.002 d=0.25 finds no freeze.
- **Readable pace, nothing small.** Nothing too fast to see; holds no longer
  than the read time plus one beat; about 64 px minimum for anything read.
- **One continuous music piece** on a beat grid; it never stops or switches.
- **It is motion graphics, not a slideshow.** Designed type entrances,
  background flips, designed transitions mixed with cuts.
- **Every motion follows a designed curve.** Tense = high frequency, sharp
  peaks. Calm = rounded. Damping chosen per moment.
- **Texture on elements only**, never on the background or inside text.
- **Figures are rigged**: separate parts rotating around anchor points.
- **Blur only when motivated.**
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
| Style (wins on every look question) | `STYLE.md` |
| Locked story (signed off by the client) | `SCRIPT-LOCK.md` |
| Storyboard data | `storyboard/board.py` and the published page |
| Motion language | `motion-language.md` |
| Reference frames | `refs/` |
| Research and facts (the truth under the story; not shown on screen in an ad) | `[path]` |
| Real screenshots to show as-is | `[path]` |
| Element registry (owned by the element agent) | `ELEMENTS.json`, `ELEMENT-REQUESTS.json` |
| Generated elements, keyed PNGs | `elements/keyed/` and `remotion/public/el/` |
| Style frames (approved look) and their code | `style-frames/*.png`, `remotion/src/StyleFrames.tsx`, `remotion/src/lib.tsx` |
| Build project | `remotion/` (Remotion [version], React [version]) |
| Writing rules for any on-screen word | `[path]` |

Element ids: [E01 name, E02 name, ...]

## Look

The look lives in `STYLE.md` (palette, fonts, image style block, texture,
motion feel, sound feel). It wins on every look question. Style frames [ids]
are the approved look; keep their type sizes, colours and element treatment.

Image mode: [chatgpt-browser | prompt-sheet]  (asked at G0; the element agent
reads this line. chatgpt-browser = it generates images itself in the logged-in
ChatGPT window, at most 3 tabs; prompt-sheet = the user runs the prompts.)

## Facts discipline

Every picture must be true to `[facts file]`. In an ad no number or quote goes
on screen; in an explainer that shows numbers, each one comes from that file
with its caveats respected. [List the traps, e.g. two groups that must not be merged.] No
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
