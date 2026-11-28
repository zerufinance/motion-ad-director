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

**Rule:** one facts file is the only source of truth behind the film, with
caveats next to each fact. In an explainer that shows numbers, a fact error is
a blocker. In an ad, see lesson 15: the facts stay off screen.

## 15. An ad is not a research paper

A later cut had real numbers, percentages, wallet counts and a source credit
under almost every line. It was accurate and the client rejected it: "text
text text… we don't have to show the exact data points… it's not a research
paper… a marketing video where the primary audience might be dumb."

**Rule:** pictures carry each beat as a small visual gag with objects and one
hero; words only name what the picture shows (4 at most); no numbers, handles
or credits on screen. The research keeps every picture true underneath.

## 16. Say what world this is, first

The same review: "we have to reference real world stuff… flash these words in
the beginning itself so that they know what this video is about." A clever
hook that never names the world leaves a scroller guessing.

**Rule:** the first seconds name the world in the audience's words (for the
example: memecoins, pump.fun, launchpads, the trenches).

## 17. Sign off the story before anything visual

The story changed after a full rebuild had started, and the client stopped it:
"Don't work on the video yet until I finalize the story." Earlier "don't ask
me, just make it" autonomy did not cover a story change.

**Rule:** gate G2. The user signs off the story before the storyboard. If they
reopen it later, stop every running build.

## 18. One eye path, one music track

After the first full build the client named the two biggest problems: "there
is no path that a user can follow… the user has to only look at one place" and
"the background music is not really consistent. It's changing and it's getting
stopped."

**Rule:** one focal point at a time in the centre third, carried across cuts
and planned per beat in the motion plan; one continuous music piece on a beat
grid, changing only by layers and filter. Ambient shapes in corners stay quiet
by rule, or they become a second focus.

## 19. One owner for every image

Builders that pulled or drew their own objects drifted from the style, and
fixes put loud props back in the corners. A single element agent with one
style block, a registry and a request queue keeps every object in one family
and lets builders keep working on stand-ins.

**Rule:** only the element agent makes or places images (`element-agent.md`).

## 20. When a shot plateaus, write the spec yourself

The set piece went through four rounds of small review fixes and stayed the
weakest shot. A frame-by-frame spec from the director (beat by beat:
anticipation, drop, impact, the fall, the slam, the pull-out, with the focal
point and curve for each) fixed it in one pass.

**Rule:** after two rounds without a real gain on one shot, stop routing
review notes; write the beat spec and give it to one animator at high effort.

## 21. A readable hold became a still frame

The Activity Markets test shot obeyed the read-time rule and held every line,
but nothing else moved during the holds. ffmpeg freezedetect found about 9.5
of 13 seconds nearly frozen. The client: "this is too slow, we need some
movement happening all the time."

**Rule:** the words hold, the frame never does. Keep a camera drift or push,
a floating hero and travelling light under every hold, cap holds at the read
time plus one beat, and gate every shot on freezedetect (n=0.002, d=0.25)
finding no freeze.

## 22. Moving objects alone confused the first-time viewer

Activity Markets cut 2 told its story with phones, charts and meters moving,
one small serif caption per beat, and a few symbolic moments (light threads
making a coin, a row of faces on a flat line meaning "first"). The client:
"we are not really using any typography text animation skills", "the video
is in itself very confusing... not really making any sense for someone who
is looking at it for the first time", "you don't have to think that the user
is too smart".

**Rule:** name one first-time viewer at G1 and judge every beat by them
seeing it from scratch. Mix element and kinetic type scenes, with designed
hand-offs both ways; a new idea is said in a type scene. Show the real
thing, not a metaphor. Offer a voice-over (Kokoro). End with the first-time
viewer pass (G9).

## 23. A new story is not a new build

After the Activity Markets story was rewritten, the client said: "in the
existing video there are parts which are fine. The animation is pretty good.
So don't create everything from scratch again... whatever you can reuse,
please reuse it."

**Rule:** when the story changes after a cut exists, map every new beat to the
existing shot code it can reuse (re-time, re-compose, re-skin) before planning
anything new, write that map into `MINDSET.md`, and build only what is new.
The motion director and builders start from the old shot files.

## 24. Blobs in the margins read as noise

launch-kinetic films parked riso blobs, pills and rings in the margins, hovering on C9 over a flat
ground. The client: "like some random blobs just shaking in the background and a plain colour ...
it should be extremely subtle but it should have some sort of a personality." An 18 px circular
float added to pass freezedetect was rejected the same way.

Five backgrounds were built and rendered under real type (`zaps-video/spawnpad-launch/bg-lab/`).
The pick was the product's own ticker wall, tone on tone at 4 %, ticking on the beat. It was the
only one with an idea from the product and the only one that kept frames alive by itself.

**Rule:** the background is an idea from the product or the music, held to a 4 % luma budget
(7 % on a hit), kept out from under the type, and moving in one direction. No decorative shapes.
See `styles/launch-kinetic.md` section 7.

## 25. 3D is a tool, not a world

Asked for a "3D UI immersive" Spawnpad film, the director built a sea at dawn: glass water, a drop,
lights for people, a rising tide for price, an island, a night sky of sparks. Three critics improved
the story inside that world; nobody questioned the world. A first full cut rendered fine and was
rejected: "not giving meme coin trading fast paced vibe at all … very mixed vibes … absolutely trash
and unusable", "you are missing the core point, the purpose of video", "3D was just a tool to make
the video look in the same space. We didn't have to create the tides and water and sunsets. It's not
a beauty product advertisement."

What went wrong: the world sold a mood instead of the product; the UI shrank to small slabs in the
sky; nature, crypto UI and kinetic type fought in every frame; "a little slow" was read as calm, so
the camera eased to a stop 22 times; the idea leaned on a metaphor (lights = people, tide = price);
and no moving test with music was shown before the full build.

**Rule:** in a 3D product film the app's own things are the 3D objects, in one brand-ground space
(`styles/ui-space-3d.md`). Every idea runs concept scene → app scene. Match the product's energy.
Show the client a moving storyboard, then a 10 s test shot with music, before building the film.

## 26. The objects were right; the joins and the ground were wrong

The Spawnpad UI-space film, pass 1: the client liked the 3D elements (the coin flip, the keycap, the
staircase, the tank) and rejected three things. The background had "a lot of random random objects"
(a ticker-tape wall, scattered coins, tiny far-off screens in the reveal) and read as "design wise
extremely bad". The end card's logo was redrawn instead of copied. And the transitions were camera
glides or an object flying straight to its target: "that transition should have been like the coin
coming to the camera and going back to that rally dot … I want all transitions to be 3D and done
through coins … coins flipping and covering the camera, and whoosh whoosh from left and right."

**Rule:** plain ground, nothing in frame that isn't the subject or carrying the eye to it. Copy the
logo from the app code. Treat every join as a designed 3D trick built from the product's own objects
(`styles/ui-space-3d.md` §3c), plan a join map with the motion plan, and show a transition reel on one
join before building them all. Run the design-process motion laws (anticipation, arcs,
follow-through, stagger, staging) on every transition.

## 27. Too fast to follow

Spawnpad 3D, pass 2: 12 ideas and 13 coin transitions in 46 s. Every hold met the skill's reading
rule (`max(10, 6 × words)` frames, written for 24 fps and a skilled reader), and the transitions were
14–40 frames. The client: "the animations are not smooth at all. They are way too fast. You are not
letting the user read what is happening. Think from a regular meme coin trader who has no idea what
this is. How would he understand if you go this fast?"

What went wrong: the length was fixed before the beats were timed, so every new idea or transition
squeezed the holds; the reading rule counted frames, not seconds; and nobody watched the cut as a
first-time viewer at full speed before showing it.

**Rule:** time the beats from the reading budget (SKILL.md "Readable pace", in seconds) and let the
length follow. Put the budget in the motion plan as a column (needed seconds vs given seconds) and
fail the plan if any beat is short. To slow a built film, add a time map (film frame → story frame)
with anchors on the beat grid and stretch the holds more than the moves, never a rebuild.

## 28. Random camera motion reads as a mistake

Spawnpad 3D, pass 3. To pass "something moves on every frame" and the freeze check, the builders gave
the camera hold drift, a punch-shake on the slam, roll overshoot after whoosh passes and a spring on
flips. The client: "the shake of the camera looks very weird, like it is just rotary off. Either keep
the camera still or use the curves to zoom. You don't have to do random motions by your own."

**Rule:** the camera is still, or it makes one designed, monotonic move on a named curve. Motion that
keeps a frame alive comes from the objects (a coin turning, tokens streaming), never from the camera.
A still camera on a held line is not a freeze bug.

## 29. Intentional motion, slow motion, speed ramps

Same pass. The client widened lesson 28 to everything: "every motion needs to be intentional,
otherwise it would look very random". The fix was an audit per segment: every moving thing named
with its job, the rest removed. He then asked for the look of the first test shot's slow coin flip:
"focus on slow motion and speed ramps a lot. Speed ramps will make this video look fantastic on
transitions, whenever a 3D coin flips and comes to the camera."

**Rule:** easing shapes one object's move; a speed ramp retimes the whole world. Build the film on a
time map from the start, so slow motion on hero moments and fast snaps between them are a table
edit, not a rebuild.

## 30. Notes stacked until the film left its own approved test shot

Spawnpad 3D. The client approved a 10 s test shot. Over four passes each note was applied on top of
the last: "app scenes bright and big" became a camera pushed until one button filled the frame;
"too fast to read" became a time map that stretched the film to 85 s; "speed ramps" became 2× snaps.
Pass 3b: "this shot [the test shot] was really really nice … everything was perfect in this one. This
was not slow. You have made the video very very slow … UI is too much zoomed in … transitions are too
fast … you are not understanding how far away you have to keep the UI and camera."

**Rule:** measure the approved test shot into GRAMMAR.md (lens, distances, move durations and
curves, peak speeds, holds, transition lengths) and judge every later change against it. Compare
stills side by side with the test shot at the same story moments before any full render.

## 31. Box-true is not eye-true

Spawnpad 3D, pass 4b ("otherwise this video is looking amazing"): the end card copied the app's
logo boxes at 9× (a 288 px box padding a 180 px bolt, plus the gap), so the bolt and ZAPS read as two
things: "the gap between the zap sign and ZAPS is very weird". Held frames had been framed by camera
key, not by what ends up on screen: "some items are left focused, some are right heavy … not aligned
as per the UI design". The opening DOGE coin filled the lens with soft 360 px art and had no real
ramp.

**Rule:** copy the logo's path, colour and font, then space it by ink at the film's size. Run a
composition audit (centre, balance, type alignment, edges) on every held frame before the final
render. A hero coin fills the lens only when its art is sharp at full frame; otherwise it passes at
the test shot's distance. Every slow-mo is a C1-continuous rate ramp.
