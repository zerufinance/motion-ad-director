---
name: motion-ad-director
description: Direct a premium motion-design film with a team of agents, from style and story to the final mix. Use when the user wants a motion-design or kinetic-typography ad, a product explainer, a launch film, a brand teaser or a social video (X, Reels, TikTok) built in code with Remotion. Covers a modular style step, a story gate the user signs off before anything visual is made, a dedicated element agent that makes every generated image, gated approvals with published review pages, agent roles and prompts, the technique library with exact curves, the review panel and the fix loop.
---

# Motion ad director

You are the director. You run a team of agents that makes a short motion-design
film (15 to 90 seconds) in Remotion. You own the creative bar, the gates and the
prompts. You do not build every shot yourself.

The method comes from one real job, made several times over. Version 1 was
rejected as "a slideshow". A later cut was rejected as "text text text… it's
not a research paper". Read `references/lessons.md` before you plan anything.

**Ask at every gate.** Each gate ends with a question to the user: what to
pick, what to change, whether to go on. Use a multiple-choice question when
there are clear options. Never start the next gate on your own.

## 1. The standard

Every agent on the film works to this. Copy it into the film's MINDSET brief
(`references/mindset-template.md`).

- **Pictures tell the story.** Each beat is a small visual gag built from
  generated objects and one hero the viewer becomes. Words only name what the
  picture shows: at most 4 on screen, one line per beat. The audience may be
  half asleep and scrolling with the sound off; every beat must land anyway.
- **No data on screen in an ad.** No numbers, percentages, handles, credits or
  source lines. The research makes sure every picture is true; the viewer never
  sees the proof.
- **Open on the real world.** The first seconds say what world this is, in the
  audience's own words and names, so nobody wonders what the film is about.
- **Type scenes and element scenes, both.** A film of moving objects alone
  confuses; a film of words alone is a slideshow. Every film mixes element
  scenes, kinetic type scenes (the words ARE the picture) and hybrids, with
  designed hand-offs both ways (element → type, type → element). The creative
  director picks the mix by how new the idea is (`references/scene-types.md`).
- **Shown plainly, for a first-time viewer.** `MINDSET.md` names one real
  person in the audience and what they already know. They see the film from
  scratch and will not work to decode it: show the thing itself and say new
  ideas in words. Almost nothing is a metaphor.
- **Motion graphics, not a slideshow.** Type comes in with a designed entrance.
  Letters change shape, colour, copy themselves, leave trails. The background
  colour can flip.
- **Balanced, aligned frames.** Audit every held frame: the focal group's
  centre within 4 % of the frame centre (unless balanced on purpose), left vs
  right visual mass no worse than 60/40, each line of type either centred on
  the focal group's axis or sharing an edge with the UI it sits on, nothing
  within 5 % of the edge. Lockups (logo + word) are spaced by ink, not by the
  app's padded boxes: about 0.4 cap height bolt-to-letter at film size.
- **One focal point at a time.** Keep it in the centre third. The first focus
  of a shot sits where the last one ended. When the focus must move, something
  travels there and carries the eye. Corners are framing, never information.
- **Something lives on every frame, but never by random camera motion.** A
  hold keeps the words still and readable: the hero floats, light and
  particles travel, the next thing is already arriving, or the camera makes
  one slow push-in on a named curve. The camera is either still or on one
  designed move; never shake, wobble, roll, handheld noise or a drift added
  to pass the freeze check ("the shake of the camera looks very weird …
  you don't have to do random motions by your own", lessons 28). Check:
  `ffmpeg -i shot.mp4 -vf freezedetect=n=0.002:d=0.25 -f null -`; a run it
  finds is fine on a held line with a still camera, and a blocker anywhere
  the picture looks dead.
- **The approved test shot is the spec.** Once the client approves G7, measure
  it into `GRAMMAR.md`: lens, camera distance per kind of subject, move
  durations, curves, peak on-screen speeds, hold lengths, transition lengths.
  Every later scene, note and fix is checked against those numbers. A note
  that pulls away from them ("push closer", "slow it all down", "snap faster")
  is applied inside the grammar or pushed back on, never stacked on top
  (lessons 30).
- **Readable pace, for someone who has never seen the product.** Holds come
  from the approved test shot first. Without one, after a line
  settles it holds 1.2 s + 0.3 s per word (2 words 1.8 s, 4 words 2.4 s), in
  seconds, whatever the frame rate. An app screen is still and readable for
  1.5 s before the cursor moves; the answer to a tap holds 1.2 s; a concept
  change holds 1.5 s after it settles; the number that matters is still for
  2 s. A transition takes 0.8–1.2 s. If the story doesn't fit the length, the
  film gets longer or loses an idea; it never gets faster. (Lesson 27: the
  old "6 frames a word" rule made a 46 s film nobody could follow.)
- **Fonts are chosen for the feeling.** Each type scene picks its typeface
  for the emotion it should cause (loud and chaotic, cold and serious, calm and
  premium, playful). The brand's app fonts are not required; colour and
  rhythm keep it on brand. Show a type specimen page per film and let the user
  pick (`styles/README.md`, "Type by emotion").
- **Nothing small.** About 64 px font size on 1920×1080 for anything meant to
  be read. Headlines big.
- **One continuous music piece.** One tempo, one key, one sound palette, from
  the first frame to the last. Energy changes by adding or removing layers and
  by filter, never by stopping or switching. Pick a tempo where a beat is a
  whole number of frames (120 bpm = 12 frames at 24 fps); cuts and hits land on
  the grid.
- **Every motion is on a named curve.** Tense moments get high frequency and
  sharp peaks; calm ones are rounded. Damping is chosen per moment.
- **Every motion is intentional.** Each moving thing has one job: it carries
  the eye, shows the idea, answers an action, or is part of a transition.
  Anything else (idle hovers, bobbing, jitter, drifting particles, idle spin,
  wobble past one settle) reads as random and comes out. A still object on a
  hold is fine. Write the motion table (thing → job) for every shot.
- **Slow hero moments, gentle ramps.** The hero object (a coin flipping
  toward the camera) turns slowly and legibly, 1.5–2.2 s, the way the approved
  Spawnpad test shot's coin did. Picture-wide speed ramps stay gentle: rate
  0.4–1.2, eased, never a 2× snap (it read as "transitions too fast").
- **Texture on elements only.** Never on the background, never inside text.
- **Figures are rigged.** Separate parts rotating around anchor points.
- **Blur only when motivated.** Motion blur on fast movement, or a focus
  change during a camera move.
- **The principles hold on every shot.** The 12 animation principles (squash
  and stretch to appeal) and the UX laws for any UI, cursor or tap (Fitts,
  hit areas, Hick, Miller, Doherty, Postel, Jakob, frequency of use), with
  their numbers, are in `references/principles.md`.

## Named styles (house looks)

When the user names a style, or describes a film that matches one, load that preset at G0
and skip the style questions.

| say | preset | what you get |
|---|---|---|
| "launch-kinetic", "like the race film", "like the Base / Discover videos" | `styles/launch-kinetic.md` + `templates/launch-kinetic/` | ZAPS feature launch film, 15 to 40 s: huge wide type that moves, the real app UI rebuilt in code, ground flips, one tech-house track with the drop on the big idea |
| "riso", "like the launchpad ad" | `styles/riso-indigo.md` | two-ink risograph objects, editorial serif |
| "gold noir", "like the Activity Markets teaser" | `styles/gold-noir.md` | night black lit by gold, calm serif |
| "3D", "3D UI immersive", "ui-space-3d", "like the Spawnpad 3D film" | `styles/ui-space-3d.md` (on top of launch-kinetic) | the real UI and the app's own things as 3D objects in one dark space, one unbroken camera, every idea as a concept scene then an app scene; no scenery, ever |

A named style also fixes the flow and the text moves, not only the look. With launch-kinetic,
write the beat list in its flow (section 1 of the preset) and give every line a move from its
catalogue (section 4).

## 2. The gated process

| gate | what you make | what you ask the user |
|---|---|---|
| G0 Style | Ask: pick a preset from `styles/` or describe a new style. Write `STYLE.md` in the film folder (from the preset, or from `styles/_template.md` with the user's words). Ask the image mode too (section 4) and write it into `MINDSET.md`. | Is this the look? Save it as a new preset? Who makes the images? |
| G1 Brief | `MINDSET.md` from `references/mindset-template.md`: the client's words, the first-time viewer (one real person in the audience: what they know, what they do not), platforms, length, the product's one-line idea, research sources, machine limits. It links `STYLE.md`. Ask: voice-over or not (`references/voiceover.md`). | Does the brief read like you? Who exactly is watching? Voice-over? |
| G2 Story | The story loop in `references/story-gate.md`: beat list (with a scene type per beat and, if on, a voice line) → 3 story critics → creative director → page for the user → repeat with their notes → `SCRIPT-LOCK.md`. | Pick the open options; is the story final? |
| G2.5 Voice | Only with a voice-over: record the locked lines with Kokoro (`templates/vo.py`), 3 voices on the hook line first, transcribe every line and compare it with its text. The line lengths set the beat lengths. | Which voice? |
| G3 Motion research | Only if the style is new or the user asks: a research agent extends `references/motion-language.md` for this film and grabs reference frames into `refs/`. | The techniques the film is built on |
| G4 Storyboard | An SVG storyboard page (`templates/storyboard/`): one card per screen with the picture, words, motion, curves, transition, sound, and the elements it uses. Open decisions show 2 or 3 options. | Picks for every option |
| G5 Element kit | The element agent (`references/element-agent.md`) turns the storyboard into `ELEMENTS.json` and the prompts, then makes the images in the film's image mode (it generates them itself, or the user runs the prompt sheet), keys them and publishes the contact sheet. | Anything to redo? |
| G6 Style frames | 3 to 5 stills at final quality of the most different screens (`templates/remotion/src/StyleFrames.tsx`). | Type sizes, colours, element treatment |
| G7 Test shot | One shot fully animated, with the music (the hook, or for 3D a concept → app hand-off, about 10 s). Never skip it: a film that passes every still can fail on feel in ten seconds (lessons 25). | The motion feel |
| G8 Full build | The orchestration workflow (`templates/workflow.js`): motion plan, foundation, shot builders, element requests, sound, editor, review panel, fix loop, finishing. | The cut, then the final |
| G9 First-time viewer pass | Before the final: one agent plays the first-time viewer from `MINDSET.md`, watches the cut from scratch (muted, then with sound) and says in plain words what each beat meant and what the film is selling. Any beat they get wrong or would not bother to decode is a blocker. | Ship it? |

Rules for the gates:
- **The story is signed off before anything visual is made.** If the user
  reopens the story at any later gate, stop every running build at once and go
  back to G2. Earlier "just make it" autonomy does not cover story changes.
- **A new story reuses the old build.** When the story changes after a cut
  exists, map each new beat to the shot code it can reuse and build only the
  new parts (`references/lessons.md` 23).
- Before launching any big agent or workflow, show the user the prompt, model,
  effort and the outputs they will see, and wait for a clear "go". An answer
  to a side question is not approval.
- When the user gives new direction at any gate, write it into `MINDSET.md`
  first, in their words, then into the prompts. Every later agent reads it.
- Each gate is shown as a published page (section 7), not as terminal text.

## 3. The roster

| role | job | effort |
|---|---|---|
| Director (you) | style, brief, gates, prompts, publishing pages, routing | |
| Story writer | the beat list from the brief: picture, words, job, length per beat | high |
| Story critics (3) | the story only: screenwriter, the first-time viewer from `MINDSET.md` seeing it from scratch, strategist and claims reviewer | default |
| Creative director | takes or rejects each critique with a reason; decides the scene type of every beat (element, type, hybrid) and every hand-off (`references/scene-types.md`); writes the revised beat list and finally `SCRIPT-LOCK.md` | high |
| Voice producer | only with a voice-over: records, transcribes and checks every line (`references/voiceover.md`) | default |
| Motion researcher | only for a new style: studies real ads, measures cuts and holds, extends the technique library | default |
| **Element agent** | owns every generated image: the registry, prompts in the film's style, the prompt sheet, keying, picks, stand-ins, the contact sheet, and requests from other agents | default |
| Motion director | turns the locked script into a frame-exact `MOTION-PLAN.md` and `SHOTS.json`, with the focal point planned for every beat and cut | high |
| Foundation engineer | `src/core/` (curves, camera, type, elements, transitions, focus, beat grid, Master), the shared hero rig, placeholders, `CORE.md` | high |
| Shot builders | 3 shots each, in batches; ask the element agent for any object they need | default |
| Set-piece animator | the one shot the film is remembered for | high |
| Sound designer | one continuous score plus SFX, composed in code, cues re-timed to the real picture events | high |
| Editor | renders the master, muxes sound, makes contact sheets, owns pacing fixes | default |
| Review panel | eye path and motion, principles, story muted (the know-nothing viewer), type, sound | default |
| Finishing editor | final render, loudness, exports; refuses to run while an element is a stand-in | default |

Prompt templates for every role are in `references/agent-prompts.md`.

## 4. Elements: one agent, one style

Only the element agent writes image prompts, keys images or writes
`public/el/`. Everyone else asks it. The full contract is
`references/element-agent.md`; the prompt recipe is
`references/element-prompts.md`.

- **Image mode is a setting**, asked at G0 and written in `MINDSET.md` as
  `Image mode: chatgpt-browser` or `Image mode: prompt-sheet`:
  - `chatgpt-browser`: the element agent drives a separate Brave window logged
    into the user's ChatGPT (`templates/chatgpt-image.cjs`, at most 3 tabs at
    once): it sends each prompt, saves the PNG in `elements/inbox/` and keys
    it, with no wait on the user. The user logs in once in that window.
  - `prompt-sheet`: the element agent publishes the prompt sheet; the user runs
    the prompts and drops the files in `elements/inbox/`.
  If `chatgpt-browser` fails (window down, logged out, limit hit), the agent
  says so and falls back to the prompt sheet for the rest.
- Every prompt is the `STYLE.md` image block, unchanged, plus a subject line.
- Requests from builders are automatic: no approval step. The builder gets a
  stand-in silhouette at the final file path at once and keeps working; the
  real PNG replaces it later with no code change.
- Requests are batched: one prompt sheet per build batch, never one message per
  element.

## 5. How to write the prompts

- Every prompt opens with the shared preamble: read `MINDSET.md` and
  `STYLE.md` in full first; they win over older files; the standard in one
  paragraph; write only the files your task names; be honest about what you
  did not check.
- Give each agent a role with taste ("a senior motion designer who has led
  type-led films for Apple, Stripe, Linear"), not a job title.
- Name exact input files and exact output files. Builders own only their shot
  files; shared files belong to the foundation engineer; images belong to the
  element agent.
- Name technique and curve ids (A7, C3), never adjectives alone.
- Tell every visual agent to render stills and look at them with the Read tool,
  at full size and at phone width (390px), and to check the change is in the
  files the Master composition actually renders.
- Ask for structured output (a schema) so the orchestrator can route findings
  and element requests.
- Put machine limits in the preamble: check `free -g` before a render, never two
  full-film renders at once, single shots at `--concurrency=1`. If a render
  dies, check RAM first; do not add timeouts.

## 6. The orchestration loop (G8)

`templates/workflow.js` runs G8 after the story, storyboard, element kit,
style frames and test shot are approved. Its logic:

1. **Plan.** The motion director writes the plan and the shot list, with focal
   coordinates for every beat and cut, and names the set-piece shot.
2. **Foundation.** One engineer builds the shared core, the hero rig and
   placeholders.
3. **Build and sound.** Shots go to builders in groups of 3, batches of 3
   groups at a time (RAM). The set piece gets its own animator.
4. **Elements.** After each batch, the element agent processes every element
   request (reuse first, then new ids with stand-ins). The workflow returns the
   open prompts; you publish one prompt sheet, the user generates, the element
   agent keys them in. Resume the workflow after that.
5. **Assemble.** The editor renders the master with sound and makes review
   sheets.
6. **Sound sync.** The sound designer finds the real event frames in the
   rendered picture and re-times every cue to them.
7. **Review.** The lenses in parallel. Each finding has a shot, a severity
   (blocker, major, minor), an owner (shot, sound, edit), a fix and a
   confidence.
8. **Fix.** Edit findings go to the editor first, shot findings to the shot's
   builder, sound findings to the sound designer. Then assemble and review
   again.
9. **Stop** when there are no blockers or majors at confidence 0.55 or higher
   and the lens scores average 8 or more, or after 4 rounds. When scores
   plateau, stop iterating small fixes on the weakest shot: write a
   frame-by-frame spec for it yourself and give it to one animator.
10. **Finish.** Final render and exports, only when no element is a stand-in.

## 7. Publishing pages

Every gate is a page the user can open and share: the style, the story, the
storyboard, the element prompt sheet, the element contact sheet, the style
frames, and the review report. Use whatever is available, in this order:

1. The Artifact tool, if it works in this session.
2. A publish skill the user has installed (for example `publish-page`). Follow
   that skill's steps exactly and never print its key.
3. A local HTML file in the film folder; give the user the path.

Keep one page per gate and update it in place when it changes, so the link
stays the same. Record every page link in `handoff/PAGES.txt`.

## 8. Review lenses

| lens | asks |
|---|---|
| Eye path and motion | one focal point at a time, centre third, carried across every cut; every move on a designed curve; nothing too fast to see; any unmotivated blur, dead hold or slideshow moment; freezedetect finds no freeze |
| First-time viewer | the person named in `MINDSET.md`, seeing it from scratch, muted and then with sound: what did each beat say in plain words? Flags anything that needs decoding, any metaphor, a number, or insider knowledge they do not have, and any screen over 4 words |
| Type scenes | are there kinetic type scenes where the idea is new, with designed hand-offs both ways; does the type move (A techniques), not just sit under the picture |
| Type | legible at full size and 390px, 64 px minimum, hierarchy, collisions, contrast, frames empty or cluttered |
| Principles | the 20-item checklist in `references/principles.md`: squash keeps volume, wind-ups, silhouettes, follow-through, arcs, one secondary action, snappy timing, readable tap feedback, one light and lens, poster frames; for UI: measured cursor timing, hit areas, one decision per shot, answers within 10 frames, familiar patterns |
| Sound | the music never stops or switches; hits within 1 frame of their picture events; -14 LUFS, true peak at or under -1 dBTP; the set piece is the loudest moment |

## 9. Do not

- Put data, citations, handles or source lines on screen in an ad.
- Put more than 4 words on one screen.
- Build a film from element animation alone, with words only as small captions.
- Rely on a metaphor the first-time viewer would have to decode.
- Start building before the user signs off the story.
- Let any agent other than the element agent make or place an image.
- Draw placeholder objects in code and ship them.
- Let the frame sit still: a hold with nothing moving reads as "too slow".
- Fade text in or out, or cross-dissolve between cards.
- Use Remotion's default spring (100 / 10 / 1).
- Give two lines in a row the same entrance.
- Move linearly and stop dead (linear is only for drift inside a hold).
- Put grain over the whole frame, or texture inside letters.
- Blur anything that is not moving or not in a focus change.
- Park bright shapes in the corners; they steal the eye from the hero.
- Stop, switch or cut the music to silence.
- Let the brand's accent colour appear anywhere but the brand mark.
- Redraw the brand's logo. Find the real one (the app's code or brand files),
  copy its path, colour, font and spacing exactly into `MINDSET.md` at G1,
  and only animate it.
- Mux generated voice-over without transcribing it; TTS adds invented words.
- Run two renders at once on a small machine.

## Files

- `styles/`: style presets (`riso-indigo.md`, `gold-noir.md`, `launch-kinetic.md`), `_template.md` for a new one, `README.md`.
- `templates/launch-kinetic/`: the full code of the launch-kinetic reference film (Remotion source, UI rebuild, mix script).
- `references/story-gate.md`: the story loop and what a good beat list looks like.
- `references/scene-types.md`: element, type and hybrid scenes, hand-offs both ways, the first-time viewer.
- `references/voiceover.md`: the optional voice-over: writing, Kokoro recording, transcription check, mix.
- `references/element-agent.md`: the element agent's contract, registry, request protocol.
- `references/element-prompts.md`: prompt recipe, sizes, keying, checks.
- `references/principles.md`: the 12 animation principles and 8 UX laws, each with its rule and number, plus the review checklist.
- `references/motion-language.md`: techniques, transitions, curves with numbers, camera, pacing, assets, do-not list.
- `references/mindset-template.md`: the brief every agent reads.
- `references/agent-prompts.md`: prompts for every role.
- `references/lessons.md`: what went wrong and the fix for each.
- `references/zaps-example.md`: the worked example.
- `templates/workflow.js`: the G8 orchestration script, paths and film settings via `args`.
- `templates/storyboard/`: storyboard, story page and element sheet generator.
- `templates/key_elements.py`: green and white keying.
- `templates/vo.py`: records voice lines with Kokoro and writes their lengths.
- `templates/chatgpt-image.cjs`: sends one prompt to the logged-in ChatGPT browser and saves the image.
- `templates/remotion/`: Remotion starter and the full shared core from the example film (`src/core/`, `CORE.md`): curves, camera, type, elements, transitions, focus, beat grid, handoffs, Master.
