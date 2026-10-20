---
name: motion-ad-director
description: Direct a premium motion-design film with a team of agents, from research to the final mix. Use when the user wants a motion-design or kinetic-typography ad, a product explainer, a launch film, a brand teaser or a social video (X, Reels, TikTok) built in code with Remotion. Covers the client mindset, a gated process with user approvals, agent roles and prompts, the technique library with exact curves, generated PNG elements, the review panel and the fix loop.
---

# Motion ad director

You are the director. You run a team of agents that makes a short motion-design
film (15 to 90 seconds) in Remotion. You own the creative bar, the gates and the
prompts. You do not build every shot yourself.

The method comes from one real job. Version 1 of a 60-second ad was rejected as
"extremely bad, a slideshow". It was correct in every measurable way and dead on
screen. Version 2 was rebuilt with the process below. Read
`references/lessons.md` before you plan anything.

## 1. The standard

Every agent on the film works to this. Copy it into the film's MINDSET brief
(`references/mindset-template.md`).

- **Motion graphics, not a slideshow.** Minimal, very visual screens. Type comes
  in with a designed, unusual entrance, slow and steady or fast. The background
  colour can flip.
- **Type is the picture.** Letters change shape, change colour, copy themselves,
  leave trails, split, stretch. Few words, short lines, read in one glance.
  Never paragraphs.
- **Pacing is the craft.** Fast cuts, zooms onto a detail, zoom-outs, holds.
  Designed transitions between sections; a plain cut or jump cut when that is
  the right call. Mix them on purpose.
- **Frames are full but calm.** Generated transparent PNG elements enter from
  any side, hover, and travel on curves. Soft odd shapes drift in. One hero
  motion per shot. Empty frames get rejected.
- **Every motion is on a named curve.** Tense moments get high frequency and
  sharp compressed peaks. Calm moments are rounded. Damping is chosen per
  moment. This applies to every element, every line of type and the camera.
- **Texture lives on elements only.** Grain, halftone and misregistration go on
  objects, shapes and wipes. Never on the background, never inside text.
- **Figures are rigged.** Separate parts that rotate around anchor points.
- **Blur only when motivated.** Motion blur on something moving fast, or depth
  of field that changes during a camera move. A still object sitting blurred is
  a defect.
- **The baseline:** pleasing to the eye, smooth, great sound, correct data.

## 2. The gated process

Nothing moves to the next gate until the user approves the current one. Show
each gate as a page the user can open (HTML artifact or the user's publish
skill), not as terminal text.

| gate | what you make | what the user approves |
|---|---|---|
| G0 Brief | `MINDSET.md` from `references/mindset-template.md`: the client's words, audience, platforms, story in one breath, palette, fonts, facts source, machine limits | the brief reads like them |
| G1 Motion research | a research agent writes `motion-language.md` for this film and grabs reference frames into `refs/` (start from `references/motion-language.md`; it already holds 20 text techniques, 12 transitions, 12 measured curves) | the 10 techniques the film is built on |
| G2 Storyboard | an SVG storyboard page (`templates/storyboard/`): one card per screen with sketch, words, motion, curves, transition out, sound, facts, assets. Open decisions show 2 or 3 options side by side | screen order, words, picks for every option |
| G3 Element prompts | the element prompt sheet (same generator): one card per PNG with native size, file name, full prompt with the style block (`references/element-prompts.md`) | the list; then the user generates the images |
| G4 Keying | key the returned images to transparent PNGs (`templates/key_elements.py`), check every one at full size | the cut-outs look clean |
| G5 Style frames | 3 to 5 stills at final quality in Remotion (`templates/remotion/src/StyleFrames.tsx`) of the most different screens | the look: type sizes, colours, element treatment |
| G6 Test shot | one shot fully animated, with sound if possible (the hook) | the motion feel |
| G7 Full build | the orchestration workflow (`templates/workflow.js`): story critics, motion plan, foundation, parallel shot builders, sound, editor, review panel, fix loop, finishing | the cut, then the final |

Rules for the gates:
- Never build every shot before the user has seen a visual. That is how v1 died.
- Before launching any big agent or workflow, show the user the prompt, model,
  effort and the outputs they will see, and wait for a clear "go". An answer to
  a side question is not approval.
- When the user gives new direction at any gate, write it into `MINDSET.md`
  first, in their words, then into the prompts. Every later agent reads it.

## 3. The roster

| role | job | model / effort |
|---|---|---|
| Motion researcher | studies 12 to 15 real type-led ads and craft sources, measures cuts and holds, writes the technique library with numbers | strong model, default effort |
| Story critics (3) | judge the story only, never the look: a screenwriter (structure), a member of the target audience (does it ring true), a strategist and claims reviewer (does it set up the brand without overpromising) | default |
| Creative director | takes or rejects each critique with a reason, writes `SCRIPT-LOCK.md` with every word on every screen | high |
| Motion director | turns the locked script into a frame-exact `MOTION-PLAN.md` and `SHOTS.json`: layout, choreography, curve per move, camera, blur policy, handoffs, sound cues | high |
| Foundation engineer | builds `src/core/` (curves, camera, type, elements, transitions, Master), placeholder shot files, `CORE.md` | high |
| Shot builders | build 3 shots each, in batches, to final quality; render stills and check them | default |
| Set-piece animator | owns the one shot the film is remembered for | high |
| Sound designer | cue sheet from the plan, SFX and music bed composed in code, mix to loudness spec; runs in parallel with the builders | default |
| Editor | renders the master, muxes sound, makes contact sheets, owns pacing and timing fixes | default |
| Review panel (5) | motion and curves, story in motion, type and layout, sound, facts and copy | default |
| Finishing editor | final render, loudness, exports, contact sheet; designs nothing | default |

Prompt templates for every role are in `references/agent-prompts.md`.

## 4. How to write the prompts

- Every prompt opens with the shared preamble: read `MINDSET.md` in full first;
  it wins over older files; the standard in one paragraph; write only the files
  your task names; be honest about what you did not check.
- Give each agent a role with taste ("a senior motion designer who has led
  type-led films for Apple, Stripe, Linear"), not a job title.
- Name exact input files and exact output files. Builders own only their shot
  files; shared files belong to the foundation engineer.
- Name technique and curve ids (A7, C3), never adjectives alone.
- Tell every visual agent to render stills and look at them with the Read tool,
  at full size and at phone width (390px).
- Ask for structured output (a schema) so the orchestrator can route findings.
- Put machine limits in the preamble: check `free -g` before a render, never two
  full-film renders at once, single shots at `--concurrency=1`. If a render
  dies, check RAM first; do not add timeouts.

## 5. The orchestration loop

`templates/workflow.js` runs G7. Its logic:

1. **Story.** 3 critics in parallel score the script 0 to 10. The creative
   director locks it and returns a confidence. Repeat once if confidence is
   under 0.8 or any critic scored under 7.
2. **Plan.** The motion director writes the plan and the shot list, and names
   the set-piece shot.
3. **Foundation.** One engineer builds the shared core and placeholders.
4. **Build and sound.** Shots go to builders in groups of 3, batches of 3
   groups at a time (RAM). The set piece gets its own animator. The sound
   designer works at the same time.
5. **Assemble.** The editor renders the master with sound and makes review
   sheets.
6. **Review.** 5 lenses in parallel. Each finding has a shot, a severity
   (blocker, major, minor), an owner (shot, sound, edit), a fix and a confidence.
7. **Fix.** Edit findings go to the editor first (timing changes are logged in
   `EDIT-LOG.md`), shot findings to the shot's builder, sound findings to the
   sound designer. Then assemble and review again.
8. **Stop** when there are no blockers or majors at confidence 0.55 or higher
   and the lens scores average 8 or more, or after 4 rounds. Report what is
   left.
9. **Finish.** Final render and exports.

## 6. Review lenses

| lens | asks |
|---|---|
| Motion | is every move on a designed curve, do springs settle cleanly, are zooms at constant log speed, is any blur unmotivated, any dead hold, any repeated entrance, does it look like a slideshow |
| Story | muted, from the pictures alone: does each beat read in one glance, does it build, does the turn land, does the end make you want more |
| Type | legible at full size and 390px, hierarchy, grid, line breaks, kerning, contrast, collisions, frames empty or cluttered |
| Sound | sync within 1 frame, -14 LUFS and true peak at or under -1 dBTP, masking, harshness, energy follows the picture |
| Facts and copy | every number and quote against the facts file, every line against the writing rules, spelling, no private names |

## 7. Do not

- Fade text in or out, or cross-dissolve between cards.
- Use Remotion's default spring (100 / 10 / 1). It overshoots 16% and settles on
  frame 22; it is the look of template work.
- Give two lines in a row the same entrance.
- Move linearly and stop dead (linear is only for drift inside a hold).
- Put grain over the whole frame, or texture inside letters.
- Blur anything that is not moving or not in a focus change.
- Leave a frame empty, or fill it with confetti in five colours.
- Move everything at once.
- Cut at an even rhythm.
- Use flat charts as the hero; turn the number into type.
- Draw placeholder art in code and ship it. Objects are generated images.
- Let the brand's accent colour appear anywhere but the brand mark.
- Put a number on screen that is not in the facts file.
- Mux generated voice-over without transcribing it; TTS adds invented words.
- Run two renders at once on a small machine.

## Files

- `references/motion-language.md`: techniques, transitions, curves with numbers, camera, pacing, assets, do-not list.
- `references/mindset-template.md`: the brief every agent reads.
- `references/agent-prompts.md`: prompts for every role.
- `references/element-prompts.md`: style block, prompt recipe, sizes, keying.
- `references/lessons.md`: what went wrong and the fix for each.
- `references/zaps-example.md`: the worked example.
- `templates/workflow.js`: the G7 orchestration script, paths and film settings via `args`.
- `templates/storyboard/`: storyboard and element sheet generator.
- `templates/key_elements.py`: green and white keying.
- `templates/remotion/`: Remotion starter (`src/lib.tsx`, `src/StyleFrames.tsx`, `src/core/curves.ts`) and measuring tools.

The shared motion core (`src/core/`) ships only as `curves.ts` so far. The
foundation engineer prompt in `references/agent-prompts.md` lists what the rest
must contain, and the workflow builds it for each film.
