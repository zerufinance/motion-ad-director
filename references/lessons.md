# Lessons

From one 60-second ad, made twice. Version 1 was rejected; version 2 was
rebuilt with the process in `SKILL.md`. Each lesson names what went wrong and
the rule that came out of it.

## 1. Correct is not good

V1 was built by a pipeline that measured everything: a modular type scale,
contrast ratios above 7:1, speed caps in px per frame, legibility at phone
size. It passed every check. The client called it "extremely bad, a
slideshow": text cards fading in over flat charts on a dark background.

No step in the pipeline owned creativity. Every agent was told what not to
break and nobody was told what to make.

**Rule:** give one role the creative bar (the creative director and the motion
director), write the client's taste into the MINDSET brief in their words, and
make every reviewer ask "is this a slideshow?" before anything else. Keep the
correctness checks, but as a floor.

## 2. Show a picture before you build

V1 built all 17 shots before the client saw one frame. The rejection threw away
the whole build.

**Rule:** gates. Research, then an SVG storyboard with options, then element
prompts, then keyed elements, then style frames at final quality, then one
animated test shot, then the full build. The user approves each gate. The
expensive step comes last.

## 3. Motion design means motion

What the client meant, once they said it out loud:
- Type is the hero and it changes: it morphs, changes colour, copies itself,
  trails, splits, stretches.
- The background colour flips as a cut.
- Pacing: fast cuts next to long holds, zooms onto a detail and out again.
- Designed transitions at section breaks, plain cuts on purpose.
- Objects enter, hover and levitate on curves.
- Every curve is chosen for the feeling: tense is sharp and compressed, calm is
  rounded, damping per moment.
- Figures are rigged with anchor points.

**Rule:** the technique library (`motion-language.md`) names each of these with
numbers, and the motion plan names a technique and a curve for every move.

## 4. Blur needs a reason

Style frames put near and far elements behind a static depth blur (14px near,
5px far). The client: "in some places the blur is really looking unnecessary."

**Rule:** blur only on something moving fast (motion blur from its speed), or a
depth of field that changes during a camera move or a rack focus the viewer can
see. A near layer that must stay soft has to be moving. The starter `El`
component in `templates/remotion/src/lib.tsx` has no default blur for this
reason.

## 5. Empty frames read as cheap

Type alone on a flat ground, with nothing else, looked unfinished. The fix was
not more type. Each problem screen got type, one hero object, one or two objects
in front or behind, and one or two soft shapes, all on hover curves out of step.
The quiet sections stayed bare on purpose, so the calm reads.

**Rule:** full but calm. One hero motion per shot; everything else at rest or
on a slow hover.

## 6. Objects are generated, not drawn

Code-drawn placeholder objects (a circle for a coin, rectangles for a phone)
look cheap next to real type and get rejected. The user generates the objects
from a prompt sheet with exact native sizes and one style block, all in one
chat, and the images are keyed to transparent PNGs.

**Rule:** see `element-prompts.md`. Code draws type, shapes, dots, tiles, lines.

## 7. Never fade text, never cross-dissolve

Every v1 card faded in and out, and cards cross-dissolved. That is the slideshow
look. A cross-dissolve puts two half-readable lines on screen at once.

**Rule:** type enters with a technique (A1 to A20). Opacity is a fallback, not
an entrance.

## 8. Remotion's default spring looks like a template

`spring()` with no config (100 / 10 / 1) overshoots 16.2% and settles on frame
22. When everything moves on it, the film looks like every other Remotion demo.

**Rule:** every spring names one of the measured curves (C1, C2, C3, C7) with
its stiffness, damping and mass.

## 9. Judge the story apart from the look

Visual reviewers do not catch a story that does not land. The client asked for
a separate story critique.

**Rule:** three story critics before the motion plan (structure, audience
truth, claims), a creative director who decides with reasons, and a story lens
in the review panel that watches the cut muted.

## 10. RAM decides the schedule

The build box had about 4 GB free. Two renders at once killed both. Timeouts
did not help; the processes were out of memory, not slow.

**Rule:** `free -g` before every render, never two full-film renders at once,
single shots at `--concurrency=1`, builders in batches of 3, stills before
video.

## 11. Ask before launching

A large agent was once launched after the user only answered a side question,
and had to be stopped.

**Rule:** before any big agent or workflow, show the prompt, model, effort and
the outputs the user will see. Wait for a clear "go".

## 12. Generated voice-over invents words

On an earlier film, a TTS model padded 2 of 8 short lines with fluent nonsense
("It isn't." came back with three invented words after it). Duration and
waveform checks did not catch it. Two-word lines fail most.

**Rule:** if the film has generated VO, transcribe every line (faster-whisper,
`base.en` is enough) and diff it against the script before muxing. Regenerate
short lines rather than trimming them.

## 13. Cutting someone's footage

When the film uses a person on camera:
- Never half-cut a word. Only cut a word if 65% or more of it can go; snap each
  cut to the quietest point within about 120ms.
- A repeat is a fumble only when it is local (an immediate re-say, or a restart
  within about 14s).
- Cut exactly what the person named and nothing next to it. If the join is
  rough, say so; do not widen the cut.
- List every cut with timestamps so they can veto.

## 14. Facts get screenshotted

Viewers check numbers. The example brief caught two different wallet groups
from one article that a draft had merged into one line ("4 wallets, $6k in,
$121k out" mixed a 4-wallet group with a 5-wallet group).

**Rule:** one facts file is the only source of numbers on screen, with caveats
next to each fact. A fact error is a blocker in review.
